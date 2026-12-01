-- Honest Rent: move 9 map pins onto their buildings. They sat on a street, a car park or a
-- neighbour. Checked one by one on 2024 aerial photos. Where each new pin comes from:
--   Cutters Point Apartment Homes: middle of the buildings at 1111 Abrams (Census address point and OSM buildings)
--   Camden Legacy Creek: middle of the buildings behind 6400 Ohio Dr (Census address side and OSM buildings)
--   Fiori on Vitruvian Park: OSM way 1311391378
--   Vitruvian West: OSM way 633770926
--   Central Square at Frisco: OSM relation 10032141 and the Census address point; please confirm
--   Cool Springs at Frisco Bridges: OSM relation 9050585
--   AMLI Addison: OSM relation 17408308
--   AMLI Treehouse: OSM, AMLI Treehouse
--   AMLI Frisco Crossing: OSM relation 9050582
-- The straight-line distance to UT Dallas is worked out again (same point as CAMPUS in lib/map.ts).

update public.buildings b set
  latitude = p.lat,
  longitude = p.lon,
  miles_to_utd = round((2 * 3958.8 * asin(sqrt(
    sin(radians(32.9886 - p.lat) / 2) ^ 2 +
    cos(radians(p.lat)) * cos(radians(32.9886)) *
    sin(radians(-96.748 - p.lon) / 2) ^ 2)))::numeric, 1)
from (
  select name, city, lat::float8 as lat, lon::float8 as lon from (values
    ('Cutters Point Apartment Homes', 'Richardson', 32.9284, -96.734),
    ('Camden Legacy Creek', 'Plano', 33.0597, -96.7888),
    ('Fiori on Vitruvian Park', 'Addison', 32.937154, -96.848692),
    ('Vitruvian West', 'Addison', 32.934818, -96.854037),
    ('Central Square at Frisco', 'Frisco', 33.15194, -96.83132),
    ('Cool Springs at Frisco Bridges', 'Frisco', 33.104095, -96.814714),
    ('AMLI Addison', 'Addison', 32.956897, -96.825423),
    ('AMLI Treehouse', 'Addison', 32.948543, -96.840484),
    ('AMLI Frisco Crossing', 'Frisco', 33.098536, -96.821407)
  ) as v (name, city, lat, lon)
) as p
where b.name = p.name and b.city = p.city and not b.sample;
