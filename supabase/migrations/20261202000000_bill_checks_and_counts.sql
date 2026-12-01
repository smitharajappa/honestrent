-- Honest Rent: checks on shared bills, and how many people want a roommate per city.
--
-- 1. One bill per person, building and month. Sharing now needs sign-in. Who shared is kept in its
--    own table with no amounts, no date and no link to the report.
-- 2. What the renter's phone noticed on the bill photo (the photo itself is never sent). These are
--    hints for the team's review, not proof: every report still waits for the team.
-- 3. Reports far from the building's own figures or from other renters are marked for the team.
-- 4. The public summary says how many reports were read from a photo.
-- 5. roommate_city_counts(): real profiles per city, only where there are at least 3.

alter table public.renter_bill_reports
  add column if not exists source text not null default 'typed' check (source in ('typed', 'photo')),
  add column if not exists building_seen boolean,
  add column if not exists month_seen boolean,
  add column if not exists lines_add_up boolean,
  add column if not exists flags text[] not null default '{}';

create table if not exists public.bill_submitters (
  user_id uuid not null references auth.users (id) on delete cascade,
  building_id uuid not null references public.buildings (id) on delete cascade,
  bill_month date not null,
  primary key (user_id, building_id, bill_month)
);
alter table public.bill_submitters enable row level security; -- no policies: nobody can read it
revoke all on public.bill_submitters from anon, authenticated;

-- The old open door: anyone could add a report without signing in.
drop policy if exists "Public can submit a bill" on public.renter_bill_reports;
revoke insert on public.renter_bill_reports from anon, authenticated;

create or replace function public.submit_bill(
  p_building uuid, p_month date, p_bedrooms int,
  p_water numeric, p_sewer numeric, p_trash numeric, p_drainage numeric, p_admin numeric, p_other numeric,
  p_lease_avg numeric, p_lease_high numeric, p_lease_low numeric,
  p_source text, p_building_seen boolean, p_month_seen boolean, p_lines_add_up boolean
) returns void
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  total numeric := p_water + p_sewer + p_trash + p_drainage + p_admin + p_other;
  usual numeric;
  marks text[] := '{}';
begin
  if me is null then raise exception 'Sign in first'; end if;
  -- One of one person's requests at a time, so the limit below can't be raced.
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0));
  if p_month <> date_trunc('month', p_month)::date
     or p_month > current_date
     or p_month < (date_trunc('month', current_date) - interval '12 months')::date then
    raise exception 'Month out of range';
  end if;
  if (select count(*) from public.bill_submitters where user_id = me) >= 24 then
    raise exception 'Too many bills';
  end if;

  begin
    insert into public.bill_submitters (user_id, building_id, bill_month)
    values (me, p_building, p_month);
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
revoke all on function public.submit_bill(uuid, date, int, numeric, numeric, numeric, numeric, numeric,
  numeric, numeric, numeric, numeric, text, boolean, boolean, boolean) from public, anon;
grant execute on function public.submit_bill(uuid, date, int, numeric, numeric, numeric, numeric, numeric,
  numeric, numeric, numeric, numeric, text, boolean, boolean, boolean) to authenticated;

-- Same as before, plus how many were read from a photo (new columns go last).
create or replace view public.renter_bill_summary as
  select
    building_id,
    bedrooms,
    count(*)::int as report_count,
    round(avg(total_usd))::int as avg_usd,
    round(min(total_usd))::int as low_usd,
    round(max(total_usd))::int as high_usd,
    (count(*) filter (where source = 'photo'))::int as photo_count
  from public.renter_bill_reports
  where status = 'accepted' and total_usd >= 1
  group by building_id, bedrooms
  having count(*) >= 3;

create or replace function public.roommate_city_counts()
returns table (city text, people int)
language sql stable security definer set search_path = public as $$
  select p.city, count(*)::int
  from public.roommate_profiles p
  where p.visible and not p.demo
  group by p.city
  having count(*) >= 3
  order by 2 desc, 1;
$$;
revoke all on function public.roommate_city_counts() from public;
grant execute on function public.roommate_city_counts() to anon, authenticated;
