-- Honest Rent: local rules, building self-reports, reported badge, price history, lead counts.

-- 1. Local rules. A new city is a new row, not new code. city null = the whole state (or country).
create table if not exists public.jurisdictions (
  id uuid primary key default gen_random_uuid(),
  state text not null check (state in ('US', 'TX')),
  city text,
  title text not null,
  body text not null,
  effective_date date,
  source_name text not null,
  source_url text not null check (source_url like 'https://%'),
  last_checked date not null,
  sort int not null default 0,
  unique (state, city, title)
);
alter table public.jurisdictions enable row level security;
drop policy if exists "Public can read rules" on public.jurisdictions;
create policy "Public can read rules" on public.jurisdictions
  for select to anon, authenticated using (true);
revoke insert, update, delete, truncate on public.jurisdictions from anon, authenticated;

insert into public.jurisdictions (state, city, title, body, effective_date, source_name, source_url, last_checked, sort)
select v.state, v.city, v.title, v.body, v.effective_date::date, v.source_name, v.source_url, '2026-12-01'::date, v.sort
from (values
  ('TX', null, 'See the selection criteria with the application',
   'When a landlord gives you an application, it must make its tenant selection criteria available in print. If it rejects you and had not done that, it must return your application fee and any application deposit.',
   null, 'Texas Property Code 92.3515', 'https://statutes.capitol.texas.gov/Docs/PR/htm/PR.92.htm#92.3515', 1),
  ('TX', null, 'Water and sewer figures in the lease',
   'If the building bills water by meter or by formula, the lease must state last year''s average, highest and lowest monthly bill for all apartments.',
   '2018-10-17', 'Texas PUC rule 24.279', 'https://ftp.puc.texas.gov/public/puct-info/agency/rulesnlaws/subrules/water/subchI/24.279/24.279.pdf', 2),
  ('TX', null, 'Limit on the metered water service charge',
   'With your own water meter, the building''s service charge can be at most 9% of your water and wastewater charge. Some tax-credit properties follow a different rule.',
   null, 'Texas PUC rule 24.281', 'https://ftp.puc.texas.gov/public/puct-info/agency/rulesnlaws/subrules/water/subchI/24.281/24.281.pdf', 3),
  ('TX', null, 'Getting your deposit back',
   'A landlord must refund a security deposit on or before the 30th day after you move out, with some exceptions in the law.',
   null, 'Texas Property Code 92.103', 'https://statutes.capitol.texas.gov/Docs/PR/htm/PR.92.htm#92.103', 4),
  ('US', null, 'Fair housing',
   'Housing discrimination because of race, color, national origin, religion, sex, familial status or disability is illegal in nearly all housing.',
   null, 'HUD, Fair Housing Act', 'https://www.hud.gov/helping-americans/fair-housing-act-overview', 5),
  ('TX', 'Austin', 'Written list of every fee',
   'Landlords with 50 or more homes must give a written, itemized list of fees before quoting rent or accepting an application, and adverts must include recurring fixed fees. It covers 5 to 49 homes from January 1, 2027.',
   '2026-10-01', 'City of Austin ordinance 20260528-045', 'https://www.austintexas.gov/equity-inclusion/rental-fee-transparency-ordinance', 6)
) as v(state, city, title, body, effective_date, source_name, source_url, sort)
where not exists (
  select 1 from public.jurisdictions j
  where j.state = v.state and j.city is not distinct from v.city and j.title = v.title
);

-- 2. What a leasing office tells us. Private until the team checks it: no read policy.
create table if not exists public.building_reports (
  id uuid primary key default gen_random_uuid(),
  building_id uuid not null references public.buildings (id) on delete cascade,
  contact_email text not null check (char_length(contact_email) between 3 and 254 and contact_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  fees jsonb not null default '[]'::jsonb check (jsonb_typeof(fees) = 'array' and jsonb_array_length(fees) <= 12),
  application_fee_usd numeric(8, 2) check (application_fee_usd between 0 and 5000),
  admin_fee_usd numeric(8, 2) check (admin_fee_usd between 0 and 5000),
  deposit_usd numeric(8, 2) check (deposit_usd between 0 and 20000),
  income_multiple numeric(4, 2) check (income_multiple between 1 and 10),
  accepts_no_ssn text not null check (accepts_no_ssn in ('yes', 'no', 'ask')),
  accepts_itin text not null check (accepts_itin in ('yes', 'no', 'ask')),
  accepts_guarantor text not null check (accepts_guarantor in ('yes', 'no', 'ask')),
  accepts_international_credit text not null check (accepts_international_credit in ('yes', 'no', 'ask')),
  water_avg_usd numeric(7, 2) check (water_avg_usd between 0 and 1000),
  water_high_usd numeric(7, 2) check (water_high_usd between 0 and 1000),
  water_low_usd numeric(7, 2) check (water_low_usd between 0 and 1000),
  documents text not null default '' check (char_length(documents) <= 500),
  confirmed boolean not null check (confirmed),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  created_at timestamptz not null default now()
);
alter table public.building_reports enable row level security;
drop policy if exists "Buildings can submit a report" on public.building_reports;
create policy "Buildings can submit a report" on public.building_reports
  for insert to anon, authenticated with check (status = 'pending' and confirmed);
revoke select, update, delete, truncate on public.building_reports from anon, authenticated;

-- 3. The badge. Only the team sets this, after checking a report.
alter table public.buildings add column if not exists self_reported_on date;

-- 4. Price history. A row is added by itself whenever a plan's rent is entered or changed.
create table if not exists public.price_history (
  id uuid primary key default gen_random_uuid(),
  building_id uuid not null references public.buildings (id) on delete cascade,
  plan_name text not null,
  bedrooms int not null,
  rent_usd int not null check (rent_usd > 0),
  recorded_on date not null default current_date,
  unique (building_id, plan_name, recorded_on)
);
create index if not exists price_history_building_idx on public.price_history (building_id, recorded_on);
alter table public.price_history enable row level security;
drop policy if exists "Public can read price history" on public.price_history;
create policy "Public can read price history" on public.price_history
  for select to anon, authenticated using (true);
revoke insert, update, delete, truncate on public.price_history from anon, authenticated;

create or replace function public.record_price() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.price_history (building_id, plan_name, bedrooms, rent_usd, recorded_on)
  values (new.building_id, new.name, new.bedrooms, new.rent_usd, (now() at time zone 'America/Chicago')::date)
  on conflict (building_id, plan_name, recorded_on)
  do update set rent_usd = excluded.rent_usd, bedrooms = excluded.bedrooms;
  return new;
end;
$$;
revoke all on function public.record_price() from public, anon, authenticated;
drop trigger if exists floor_plans_record_price on public.floor_plans;
drop trigger if exists floor_plans_record_price_change on public.floor_plans;
create trigger floor_plans_record_price after insert on public.floor_plans
  for each row execute function public.record_price();
create trigger floor_plans_record_price_change after update of rent_usd on public.floor_plans
  for each row when (old.rent_usd is distinct from new.rent_usd) execute function public.record_price();

-- Today's prices, with the day each building was read.
insert into public.price_history (building_id, plan_name, bedrooms, rent_usd, recorded_on)
select b.id, f.name, f.bedrooms, f.rent_usd, b.last_verified
from public.floor_plans f join public.buildings b on b.id = f.building_id
where not b.sample
on conflict (building_id, plan_name, recorded_on) do nothing;

-- Earlier real prices, read on the same websites (supabase/seed-live.sql before 1 Dec 2026).
insert into public.price_history (building_id, plan_name, bedrooms, rent_usd, recorded_on)
select b.id, v.plan, v.beds, v.rent, v.day::date
from public.buildings b join (values
  ('Cutters Point Apartment Homes', '1 Bed, 700 sq ft', 1, 963, '2026-10-31'),
  ('Cutters Point Apartment Homes', '2 Bed, 1,067 sq ft', 2, 1360, '2026-10-31'),
  ('Cutters Point Apartment Homes', '3 Bed, 1,392 sq ft', 3, 1626, '2026-10-31'),
  ('Maya at White Rock', '1 Bed, 465 sq ft', 1, 1055, '2026-10-31'),
  ('Maya at White Rock', '1 Bed, 569 sq ft', 1, 1144, '2026-10-31'),
  ('Maya at White Rock', '2 Bed 1 Bath, 839 sq ft', 2, 1430, '2026-10-31'),
  ('Maya at White Rock', '2 Bed 2 Bath, 931 sq ft', 2, 1485, '2026-10-31'),
  ('Camden Buckingham', 'A, 1 Bed, 719 sq ft', 1, 1149, '2026-11-01'),
  ('Camden Buckingham', 'B, 1 Bed, 799 sq ft', 1, 1319, '2026-11-01'),
  ('Camden Buckingham', 'C, 2 Bed, 1,095 sq ft', 2, 1539, '2026-11-01'),
  ('Camden Buckingham', 'D, 2 Bed, 1,116 sq ft', 2, 1539, '2026-11-01'),
  ('Camden Buckingham', 'E, 2 Bed, 1,087 sq ft', 2, 1619, '2026-11-01'),
  ('Camden Legacy Park', 'B1, 2 Bed, 985 sq ft', 2, 1919, '2026-11-01'),
  ('Camden Legacy Park', 'B3, 2 Bed, 1,070 sq ft', 2, 1989, '2026-11-01'),
  ('Camden Legacy Creek', 'A2B.2, 1 Bed, 689 sq ft', 1, 1519, '2026-11-01'),
  ('Camden Legacy Creek', 'A2CR.2, 1 Bed, 732 sq ft', 1, 1539, '2026-11-01'),
  ('Camden Legacy Creek', 'B1.2, 2 Bed, 935 sq ft', 2, 1789, '2026-11-01')
) as v(building, plan, beds, rent, day) on v.building = b.name
where not b.sample
on conflict (building_id, plan_name, recorded_on) do nothing;

-- 5. Counts for the team's report to a building. Counts only, and never readable with the public key.
create or replace view public.building_lead_counts with (security_invoker = true) as
  select b.name as building, b.city,
         count(l.id)::int as interested_total,
         (count(l.id) filter (where l.created_at > now() - interval '30 days'))::int as interested_last_30_days
  from public.buildings b left join public.leads l on l.building_id = b.id
  where not b.sample
  group by b.id, b.name, b.city;
revoke all on public.building_lead_counts from public, anon, authenticated;
