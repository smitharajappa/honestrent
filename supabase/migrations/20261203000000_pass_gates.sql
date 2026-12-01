-- Honest Rent: passes really unlock things, and the database checks roommates too.
--
-- 1. Week has no roommate matches or introductions. Month, Season and the old passes do. Before,
--    only the app checked; now the directory is empty and introductions are refused without one.
-- 2. A profile, answering an introduction and chatting stay free.
-- 3. How many people are in your city stays free, so nobody buys without knowing.
-- 4. Moving up from Week starts at once and keeps the days that were left. Keep in step with
--    nextPassWindow() in lib/plus.ts.

create or replace function public.has_roommate_pass() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.plus_passes p
    where p.user_id = auth.uid() and p.pass <> 'week' and p.starts_at <= now() and p.ends_at > now());
$$;
revoke all on function public.has_roommate_pass() from public, anon;
grant execute on function public.has_roommate_pass() to authenticated;

-- Same columns and rules as before, plus the pass.
create or replace view public.roommate_directory as
  select p.id, p.nickname, p.city, p.budget_usd, p.move_in, p.languages, p.interests, p.sleep,
         p.cleanliness, p.guests, p.smoking, p.pets, p.study, p.about, p.room_types,
         p.building_ids, (p.verified_at is not null) as verified, p.demo
  from public.roommate_profiles p
  join public.roommate_profiles me on me.user_id = auth.uid()
  where (select public.has_roommate_pass())
    and p.visible
    and (p.user_id is null or p.user_id <> auth.uid())
    and public.roommate_fits(me.room_types, me.gender, me.gender_pref,
                             p.room_types, p.gender, p.gender_pref)
    and not exists (
      select 1 from public.roommate_blocks b
      where (b.blocker = me.id and b.blocked = p.id)
         or (b.blocked = me.id and b.blocker = p.id)
    );
revoke all on public.roommate_directory from anon, authenticated;
grant select on public.roommate_directory to authenticated;

-- A number only, for people without a pass. Same rules as the directory.
create or replace function public.roommate_people_in_my_city() returns int
language sql stable security definer set search_path = public as $$
  select count(*)::int
  from public.roommate_profiles p
  join public.roommate_profiles me on me.user_id = auth.uid() and me.city = p.city
  where p.visible
    and (p.user_id is null or p.user_id <> auth.uid())
    and public.roommate_fits(me.room_types, me.gender, me.gender_pref,
                             p.room_types, p.gender, p.gender_pref)
    and not exists (
      select 1 from public.roommate_blocks b
      where (b.blocker = me.id and b.blocked = p.id)
         or (b.blocked = me.id and b.blocker = p.id)
    );
$$;
revoke all on function public.roommate_people_in_my_city() from public, anon;
grant execute on function public.roommate_people_in_my_city() to authenticated;

create or replace function public.ask_roommate_intro(p_other uuid) returns text
language plpgsql security definer set search_path = public as $$
declare
  me uuid := public.my_profile_id();
  target record;
  new_status text;
begin
  if me is null then raise exception 'Create a roommate profile first'; end if;
  if not public.has_roommate_pass() then raise exception 'Needs a pass'; end if;
  if (select count(*) from public.roommate_intros i
      where i.from_profile = me and i.created_at > now() - interval '1 hour') >= 10 then
    raise exception 'Too many introduction requests. Please wait a little';
  end if;
  select d.id, d.demo into target from public.roommate_directory d where d.id = p_other;
  if not found then raise exception 'That person is not available'; end if;
  new_status := case when target.demo then 'accepted' else 'pending' end;
  insert into public.roommate_intros (from_profile, to_profile, status, responded_at)
    values (me, p_other, new_status, case when target.demo then now() end);
  return new_status;
end;
$$;
revoke all on function public.ask_roommate_intro(uuid) from public, anon;
grant execute on function public.ask_roommate_intro(uuid) to authenticated;

create or replace function public.buy_demo_pass(p_pass text)
returns table (starts_at timestamptz, ends_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  days int;
  run_to timestamptz;
  moving_up boolean;
  s timestamptz;
begin
  if me is null then raise exception 'Sign in first'; end if;
  if coalesce((select value from public.app_settings where key = 'demo_payments'), 'off') <> 'on' then
    raise exception 'Demo payments are switched off';
  end if;
  days := case p_pass when 'week' then 7 when 'month' then 30 when 'season' then 90 end;
  if days is null then raise exception 'Unknown pass'; end if;
  -- One purchase at a time per person, so two clicks can't get the same dates.
  perform pg_advisory_xact_lock(hashtextextended('pass' || me::text, 0));
  if (select count(*) from public.plus_passes pp
      where pp.user_id = me and pp.source = 'demo' and pp.created_at > now() - interval '1 day') >= 5 then
    raise exception 'Too many demo purchases today';
  end if;
  select max(pp.ends_at) into run_to from public.plus_passes pp
    where pp.user_id = me and pp.ends_at > now();
  moving_up := p_pass <> 'week' and not exists (
    select 1 from public.plus_passes pp
    where pp.user_id = me and pp.ends_at > now() and pp.pass <> 'week');
  s := greatest(now(), coalesce(run_to, now()));
  return query
    insert into public.plus_passes as np (user_id, pass, starts_at, ends_at, source)
    values (me, p_pass, case when moving_up then now() else s end, s + make_interval(days => days), 'demo')
    returning np.starts_at, np.ends_at;
end;
$$;
revoke all on function public.buy_demo_pass(text) from public, anon;
grant execute on function public.buy_demo_pass(text) to authenticated;
