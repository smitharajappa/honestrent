-- Honest Rent: mark made-up test buildings so the site can label them "Sample".
-- The 6 buildings in seed.sql do not exist. Before this, nothing on the site said so.
-- Real buildings (seed-live.sql) and map-only buildings (seed-osm.sql) stay false.

alter table public.buildings
  add column if not exists sample boolean not null default false;

update public.buildings
set sample = true
where name in ('Maple Creek Flats', 'Cottonwood Commons', 'Bluebonnet Lofts',
               'Legacy Row Residences', 'Prairie Oak Apartments', 'Willow Park Place');
