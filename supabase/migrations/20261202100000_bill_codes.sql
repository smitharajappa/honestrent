-- Honest Rent: one bill per person, building and month, even after deleting an account.
--
-- 1. Who shared is now a scrambled code of the email (a one-way code with a secret kept in the
--    database) instead of the account id. It stays when an account is deleted, so deleting and
--    signing up again can't share the same bill twice. Amounts are still kept apart.
-- 2. The limit of 24 bills counts the last 12 months only.

-- A secret that makes the codes useless outside this database. Nobody can read it through the API.
insert into public.app_settings (key, value)
values ('bill_code_secret', gen_random_uuid()::text || gen_random_uuid()::text)
on conflict (key) do nothing;

create or replace function public.bill_person_code(p_email text) returns text
language sql stable security definer set search_path = public as $$
  select encode(sha256(convert_to(s.value || lower(p_email), 'UTF8')), 'hex')
  from public.app_settings s where s.key = 'bill_code_secret' and p_email is not null;
$$;
revoke all on function public.bill_person_code(text) from public, anon, authenticated;

-- Move what is already there from account ids to codes.
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'bill_submitters' and column_name = 'user_id') then
    alter table public.bill_submitters add column person text;
    update public.bill_submitters s set person = public.bill_person_code(u.email)
      from auth.users u where u.id = s.user_id;
    delete from public.bill_submitters where person is null;
    alter table public.bill_submitters drop constraint bill_submitters_pkey;
    alter table public.bill_submitters drop column user_id;
    alter table public.bill_submitters alter column person set not null;
    alter table public.bill_submitters add primary key (person, building_id, bill_month);
  end if;
end;
$$;

create or replace function public.submit_bill(
  p_building uuid, p_month date, p_bedrooms int,
  p_water numeric, p_sewer numeric, p_trash numeric, p_drainage numeric, p_admin numeric, p_other numeric,
  p_lease_avg numeric, p_lease_high numeric, p_lease_low numeric,
  p_source text, p_building_seen boolean, p_month_seen boolean, p_lines_add_up boolean
) returns void
language plpgsql security definer set search_path = public, auth as $$
declare
  me uuid := auth.uid();
  person_code text;
  total numeric := p_water + p_sewer + p_trash + p_drainage + p_admin + p_other;
  usual numeric;
  marks text[] := '{}';
begin
  if me is null then raise exception 'Sign in first'; end if;
  select public.bill_person_code(u.email) into person_code from auth.users u where u.id = me;
  if person_code is null then raise exception 'Sign in first'; end if;
  -- One of one person's requests at a time, so the limit below can't be raced.
  perform pg_advisory_xact_lock(hashtextextended(person_code, 0));
  if p_month <> date_trunc('month', p_month)::date
     or p_month > current_date
     or p_month < (date_trunc('month', current_date) - interval '12 months')::date then
    raise exception 'Month out of range';
  end if;
  -- At most 24 bills from the last 12 months of bills, so regular sharers are never shut out.
  if (select count(*) from public.bill_submitters s
      where s.person = person_code
        and s.bill_month >= (date_trunc('month', current_date) - interval '12 months')::date) >= 24 then
    raise exception 'Too many bills';
  end if;

  begin
    insert into public.bill_submitters (person, building_id, bill_month)
    values (person_code, p_building, p_month);
  exception when unique_violation then
    raise exception 'Already shared';
  end;

  if p_source = 'photo' then
    if p_building_seen is not true then marks := marks || 'building_not_seen'::text; end if;
    if p_month_seen is not true then marks := marks || 'month_not_seen'::text; end if;
    if p_lines_add_up is false then marks := marks || 'lines_do_not_add_up'::text; end if;
  end if;
  if total >= 1 then
    select avg(total_usd) into usual from public.renter_bill_reports
      where building_id = p_building and bedrooms = p_bedrooms and status = 'accepted' and total_usd >= 1
      having count(*) >= 3;
    if usual is not null and (total > usual * 2 or total < usual / 2) then
      marks := marks || 'far_from_other_renters'::text;
    end if;
    select avg_usd into usual from public.building_utility_estimates
      where building_id = p_building and bedrooms = p_bedrooms and source = 'building' limit 1;
    if usual is not null and usual > 0 and (total > usual * 2 or total < usual / 2) then
      marks := marks || 'far_from_building_figure'::text;
    end if;
  end if;

  insert into public.renter_bill_reports (
    building_id, bill_month, bedrooms, water_usd, sewer_usd, trash_usd, drainage_usd, admin_usd, other_usd,
    lease_avg_usd, lease_high_usd, lease_low_usd, source, building_seen, month_seen, lines_add_up, flags,
    created_at
  ) values (
    p_building, p_month, p_bedrooms, p_water, p_sewer, p_trash, p_drainage, p_admin, p_other,
    p_lease_avg, p_lease_high, p_lease_low, p_source, p_building_seen, p_month_seen, p_lines_add_up, marks,
    date_trunc('day', now()) -- the day only, so a report can't be matched to a sign-in time
  );
end;
$$;
