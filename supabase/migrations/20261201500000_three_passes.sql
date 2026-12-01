-- Honest Rent: three passes (Week 7 days, Month 30, Season 90), all with the same features.
--
-- The old passes (browse, tour, apply, move_in) stay allowed in the tables, so passes people
-- already have keep working until they end, and old waitlist answers are kept. Only the three
-- new ones can be bought.

alter table public.plus_waitlist drop constraint if exists plus_waitlist_pass_check;
alter table public.plus_waitlist add constraint plus_waitlist_pass_check
  check (pass in ('week', 'month', 'season', 'browse', 'tour', 'apply', 'move_in'));

alter table public.plus_passes drop constraint if exists plus_passes_pass_check;
alter table public.plus_passes add constraint plus_passes_pass_check
  check (pass in ('week', 'month', 'season', 'browse', 'tour', 'apply', 'move_in'));

-- Same as before, with the new lengths. Keep them in step with PASSES in lib/plus.ts.
create or replace function public.buy_demo_pass(p_pass text)
returns table (starts_at timestamptz, ends_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  days int;
  run_to timestamptz;
  s timestamptz;
begin
  if me is null then raise exception 'Sign in first'; end if;
  if coalesce((select value from public.app_settings where key = 'demo_payments'), 'off') <> 'on' then
    raise exception 'Demo payments are switched off';
  end if;
  days := case p_pass when 'week' then 7 when 'month' then 30 when 'season' then 90 end;
  if days is null then raise exception 'Unknown pass'; end if;
  if (select count(*) from public.plus_passes pp
      where pp.user_id = me and pp.source = 'demo' and pp.created_at > now() - interval '1 day') >= 5 then
    raise exception 'Too many demo purchases today';
  end if;
  -- A new pass starts when the running one ends, so buying early never wastes days.
  select max(pp.ends_at) into run_to from public.plus_passes pp
    where pp.user_id = me and pp.ends_at > now();
  s := greatest(now(), coalesce(run_to, now()));
  return query
    insert into public.plus_passes as np (user_id, pass, starts_at, ends_at, source)
    values (me, p_pass, s, s + make_interval(days => days), 'demo')
    returning np.starts_at, np.ends_at;
end;
$$;
revoke all on function public.buy_demo_pass(text) from public, anon;
grant execute on function public.buy_demo_pass(text) to authenticated;
