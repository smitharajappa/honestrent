-- Honest Rent: every charge a building publishes, and the figures a lease must state.

-- 1. Charges that change with use, one-time charges and optional ones. Required monthly fees stay
--    in building_fees because they are added up. Each item: {when: usage|once|optional, name, amount}.
alter table public.buildings
  add column if not exists charges jsonb not null default '[]'::jsonb
  check (jsonb_typeof(charges) = 'array');

-- 2. Texas 16 TAC 24.279(a)(4): a lease that bills water by meter or formula states last year's
--    average, highest and lowest monthly bill for all apartments. Renters can share those numbers.
--    Reports stay private (no read policy) and pending until the team checks them.
alter table public.renter_bill_reports
  add column if not exists lease_avg_usd numeric(7, 2) check (lease_avg_usd between 1 and 1000),
  add column if not exists lease_high_usd numeric(7, 2) check (lease_high_usd between 1 and 1000),
  add column if not exists lease_low_usd numeric(7, 2) check (lease_low_usd between 0 and 1000);

-- A report needs one bill amount OR the lease figures.
alter table public.renter_bill_reports drop constraint if exists renter_bill_reports_check;
alter table public.renter_bill_reports add constraint renter_bill_reports_check check (
  water_usd + sewer_usd + trash_usd + drainage_usd + admin_usd + other_usd <= 2000
  and (water_usd + sewer_usd + trash_usd + drainage_usd + admin_usd + other_usd >= 1
       or lease_avg_usd is not null)
);
alter table public.renter_bill_reports add constraint renter_bill_reports_lease_order check (
  (lease_low_usd is null or lease_avg_usd is null or lease_low_usd <= lease_avg_usd)
  and (lease_high_usd is null or lease_avg_usd is null or lease_avg_usd <= lease_high_usd)
);

-- Lease-only reports have no bill total, so they must not pull the averages down.
create or replace view public.renter_bill_summary as
  select
    building_id,
    bedrooms,
    count(*)::int as report_count,
    round(avg(total_usd))::int as avg_usd,
    round(min(total_usd))::int as low_usd,
    round(max(total_usd))::int as high_usd
  from public.renter_bill_reports
  where status = 'accepted' and total_usd >= 1
  group by building_id, bedrooms
  having count(*) >= 3;

-- 3. The block below is the same as supabase/seed-live.sql on 1 Dec 2026.
do $load$
declare
  v_data jsonb := $data$[
    {"names": ["Northside"], "name": "Northside", "city": "Richardson", "address": "3000 Northside Boulevard, Richardson, TX 75080", "lat": 32.99389, "lon": -96.750201, "zip": "75080", "website": "https://www.liveatnorthside.com/floor-plans/", "known": true, "mult": 2.0, "nossn": true, "guar": true, "passport": true, "app": 50, "admin": 200, "deposit": null, "guarantors": ["The Guarantors"], "docs": ["Copy of your passport", "Proof of income of at least 2x the monthly rent"], "notes": "The prices were read on the community's own website on 1 Dec 2026 and can change daily. Phase 1 studios and one-bedrooms only. Listed total prices include cable, internet and valet trash; usage-based utilities are extra and billed by the building. The community's international students page says no SSN, US credit history or guarantor is required. Screening still reviews credit, criminal record and income. If you don't meet the standard rules, it offers an additional two-month deposit or The Guarantors. Rent must be paid with a US bank account, US card, cashier's check, personal check or money order. Deposits are not confirmed: ask the leasing office (972-428-3024).", "plans": [{"name": "Supernova Deluxe studio, unfurnished, 895 sq ft", "bedrooms": 0, "bathrooms": 1, "rent": 1696, "lease": 12, "available": "2026-12-01"}, {"name": "Doppler 1 bed, unfurnished, 664 sq ft", "bedrooms": 1, "bathrooms": 1, "rent": 1544, "lease": 12, "available": "2026-12-01"}, {"name": "Kepler studio, furnished, 675 sq ft", "bedrooms": 0, "bathrooms": 1, "rent": 1446, "lease": 12, "available": "2027-08-19"}, {"name": "Nova studio, unfurnished, 594 sq ft", "bedrooms": 0, "bathrooms": 1, "rent": 1496, "lease": 12, "available": "2027-08-19"}, {"name": "Apex 1 bed, unfurnished, 562 sq ft", "bedrooms": 1, "bathrooms": 1, "rent": 1380, "lease": 12, "available": "2027-08-19"}], "fees": [{"name": "Cable, internet and valet trash ($25.36, rounded)", "usd": 25}], "deals": [], "charges": [{"when": "usage", "name": "Usage billed to your resident account (types not listed)", "amount": "Amount not published"}, {"when": "once", "name": "Activity fee at move-in", "amount": "$30 to $60"}, {"when": "optional", "name": "Parking", "amount": "$20 to $40/mo"}, {"when": "optional", "name": "Pet", "amount": "$300 once + $20/mo"}, {"when": "optional", "name": "Short-term lease", "amount": "$20 to $482/mo"}]},
    {"names": ["MAA Los Rios", "Los Rios Park Apartments"], "name": "MAA Los Rios", "city": "Plano", "address": "4701 14th Street, Plano, TX 75074", "lat": 33.012744, "lon": -96.646449, "zip": "75074", "website": "https://www.maac.com/texas/dallas/maa-los-rios/", "known": false, "mult": 3.0, "nossn": false, "guar": false, "passport": null, "app": 60, "admin": 200, "deposit": 200, "guarantors": [], "docs": [], "notes": "The prices were read on the community's own website on 1 Dec 2026 and can change daily. Lease length is assumed to be 12 months. The $200 deposit is the application deposit, which becomes a refundable security deposit; an additional deposit may be required after credit screening. The admin fee is MAA's processing fee. Approval rules are not stated: ask the leasing office (940-464-5528).", "plans": [{"name": "1 bed, 650 sq ft", "bedrooms": 1, "bathrooms": 1, "rent": 1183, "lease": 12, "available": "2026-12-01"}, {"name": "1 bed, 724 sq ft", "bedrooms": 1, "bathrooms": 1, "rent": 1233, "lease": 12, "available": "2026-12-18"}, {"name": "2 bed 1 bath, 885 sq ft", "bedrooms": 2, "bathrooms": 1, "rent": 1523, "lease": 12, "available": "2026-12-01"}, {"name": "2 bed 2 bath, 1,084 sq ft", "bedrooms": 2, "bathrooms": 2, "rent": 1643, "lease": 12, "available": "2026-12-02"}, {"name": "3 bed, 1,256 sq ft", "bedrooms": 3, "bathrooms": 2, "rent": 1723, "lease": 12, "available": "2026-12-01"}, {"name": "3 bed, 1,377 sq ft", "bedrooms": 3, "bathrooms": 2, "rent": 1848, "lease": 12, "available": "2026-12-01"}], "fees": [{"name": "Community fee", "usd": 18}, {"name": "MAA Connect", "usd": 85}], "deals": [], "charges": [{"when": "usage", "name": "Electricity", "amount": "Amount not published"}, {"when": "usage", "name": "Natural gas", "amount": "Amount not published"}, {"when": "usage", "name": "Water", "amount": "Amount not published"}, {"when": "usage", "name": "Sewer", "amount": "Amount not published"}, {"when": "usage", "name": "Liability insurance, $100,000 cover (required)", "amount": "Amount not published"}, {"when": "optional", "name": "Garage", "amount": "from $85/mo"}, {"when": "optional", "name": "Parking", "amount": "from $25/mo"}, {"when": "optional", "name": "Pet", "amount": "$300 to $600 once + $15 to $30/mo"}]},
    {"names": ["AMLI West Plano"], "name": "AMLI West Plano", "city": "Plano", "address": "5961 West Parker Road, Plano, TX 75093", "lat": 33.047023, "lon": -96.827561, "zip": "75093", "website": "https://www.amli.com/apartments/dallas/north-dallas-apartments/amli-west-plano/floorplans", "known": false, "mult": 3.0, "nossn": false, "guar": false, "passport": null, "app": 75, "admin": 150, "deposit": 500, "guarantors": [], "docs": [], "notes": "The prices were read on the community's own website on 1 Dec 2026 and can change daily. Lease length is assumed to be 12 months. The site lists total prices $2.50 above base rent, rounded here to $3. It advertises one month free on future base rent; terms apply, so confirm before counting on it. Approval rules are not confirmed: ask the leasing office (844-583-4227).", "plans": [{"name": "E1 studio, 632 sq ft", "bedrooms": 0, "bathrooms": 1, "rent": 1289, "lease": 12, "available": "2026-12-01"}, {"name": "A3, 1 bed, 715 sq ft", "bedrooms": 1, "bathrooms": 1, "rent": 1570, "lease": 12, "available": "2026-12-01"}, {"name": "A4, 1 bed, 858 sq ft", "bedrooms": 1, "bathrooms": 1, "rent": 1771, "lease": 12, "available": "2026-12-01"}, {"name": "C4, 2 bed, 1,083 sq ft", "bedrooms": 2, "bathrooms": 2, "rent": 2136, "lease": 12, "available": "2026-12-11"}, {"name": "C6, 2 bed, 1,207 sq ft", "bedrooms": 2, "bathrooms": 2, "rent": 2416, "lease": 12, "available": "2026-12-01"}], "fees": [{"name": "Trash admin fee ($2.50, rounded)", "usd": 3}], "deals": [], "charges": [{"when": "usage", "name": "Electricity", "amount": "Amount not published"}, {"when": "usage", "name": "Water", "amount": "Amount not published"}, {"when": "usage", "name": "Sewer", "amount": "Amount not published"}, {"when": "usage", "name": "Trash", "amount": "Amount not published"}, {"when": "usage", "name": "Renter's insurance, $300,000 cover (required)", "amount": "Amount not published"}, {"when": "optional", "name": "Reserved parking", "amount": "$60/mo"}, {"when": "optional", "name": "Storage", "amount": "$55/mo, varies"}, {"when": "optional", "name": "Pet", "amount": "$300 once + $25/mo"}]},
    {"names": ["The Flats at Palisades"], "name": "The Flats at Palisades", "city": "Richardson", "address": "2525 Empire Drive, Richardson, TX 75080", "lat": 32.987549, "lon": -96.715246, "zip": "75080", "website": "https://www.udr.com/dallas-apartments/richardson/the-flats-at-palisades/", "known": false, "mult": 3.0, "nossn": false, "guar": false, "passport": null, "app": 85, "admin": 125, "deposit": 500, "guarantors": ["Greenlight"], "docs": ["Government-issued photo ID", "Proof of income after you apply (checked by Snappt)"], "notes": "The prices were read on the community's own website on 1 Dec 2026 and can change daily. Lease length is assumed to be 12 months. Rents are the 'starting at' price for each size; the move-in dates are assumed. Package lockers are $10 (studio, 1 bed) or $15 (2 and 3 bed), so the lower figure is used. Water and sewer is the building's own $40 average over 12 months, for all sizes; yours will differ. The deposit is listed as $250 to $500, or $0 with Greenlight cover, so the highest is used. The published rules say household income of 2.5x rent, or a guarantor earning 4x rent, and count savings and the housing expenses shown on a student's I-20. Credit is judged on several factors, not the score alone. They don't say whether an SSN is needed: ask the leasing office (469-988-6505). A special on selected apartments is not included.", "plans": [{"name": "Studio", "bedrooms": 0, "bathrooms": 1, "rent": 1198, "lease": 12, "available": "2026-12-01"}, {"name": "1 bed", "bedrooms": 1, "bathrooms": 1, "rent": 1286, "lease": 12, "available": "2026-12-01"}, {"name": "2 bed", "bedrooms": 2, "bathrooms": 2, "rent": 1924, "lease": 12, "available": "2026-12-01"}], "fees": [{"name": "Valet trash", "usd": 43}, {"name": "Package lockers (from)", "usd": 10}, {"name": "Pest control", "usd": 5}], "deals": [], "charges": [{"when": "usage", "name": "Water and sewer", "amount": "about $40/mo (building average, in our total)"}, {"when": "usage", "name": "Electricity, paid to the provider", "amount": "about $106/mo (building average, not in our total)"}, {"when": "usage", "name": "Liability insurance", "amount": "$19/mo unless you bring your own"}, {"when": "usage", "name": "Parking lot (the page does not say if it is required)", "amount": "$25/mo"}, {"when": "once", "name": "Deposit range listed (highest shown above)", "amount": "$250 to $500, or $0 with Greenlight"}, {"when": "optional", "name": "Carport", "amount": "$35/mo"}, {"when": "optional", "name": "Reserved garage", "amount": "$65 to $130/mo"}, {"when": "optional", "name": "Storage", "amount": "$20 to $50/mo"}, {"when": "optional", "name": "Pet", "amount": "$500 once + $40/mo"}], "utilities": {"avg": 40, "bedrooms": [0, 1, 2]}, "electricity": "About $106 a month on average, paid to the provider (Public Grid). Not in our total."},
    {"names": ["Cutters Point Apartment Homes"], "name": "Cutters Point Apartment Homes", "city": "Richardson", "address": "1111 Abrams Rd, Richardson, TX 75081", "lat": 32.9289465, "lon": -96.7345862, "zip": "75081", "website": "https://livebh.com/apartments/cutters-point-apartment-homes/", "known": false, "mult": 3.0, "nossn": false, "guar": false, "passport": null, "app": null, "admin": null, "deposit": null, "guarantors": [], "docs": [], "notes": "The prices were read on the community's own website on 1 Dec 2026 and can change daily. Lease length is assumed to be 12 months. Move-in dates are assumed. The site gives the lowest total price per plan and one base rent, so the same fee is applied to every plan. Application fee, deposits and approval rules are not confirmed: ask the leasing office (945-203-5392).", "plans": [{"name": "1 Bed, 700 sq ft", "bedrooms": 1, "bathrooms": 1, "rent": 867, "lease": 12, "available": "2026-12-01"}, {"name": "2 Bed, 1,067 sq ft", "bedrooms": 2, "bathrooms": 2, "rent": 1356, "lease": 12, "available": "2026-12-01"}, {"name": "3 Bed, 1,392 sq ft", "bedrooms": 3, "bathrooms": 2, "rent": 1509, "lease": 12, "available": "2026-12-01"}], "fees": [{"name": "Monthly fees in the listed total price", "usd": 91}], "deals": [{"description": "Six weeks free on new leases (restrictions apply)", "kind": "free_weeks", "amount": 6, "until": null}], "charges": [{"when": "usage", "name": "Variable fees apply (types not listed)", "amount": "Amount not published"}, {"when": "once", "name": "One-time fees apply (types not listed)", "amount": "Amount not published"}]},
    {"names": ["Maya at White Rock"], "name": "Maya at White Rock", "city": "Dallas", "address": "7414 East Grand Avenue, Dallas, TX 75214", "lat": 32.8074747, "lon": -96.7298556, "zip": "75214", "website": "https://livebh.com/apartments/maya-at-white-rock-apartment/", "known": false, "mult": 3.0, "nossn": false, "guar": false, "passport": null, "app": null, "admin": null, "deposit": null, "guarantors": [], "docs": [], "notes": "The prices were read on the community's own website on 1 Dec 2026 and can change daily. Lease length is assumed to be 12 months. Move-in dates are assumed. The site gives the lowest total price per plan and one base rent, so the same fee is applied to every plan. Application fee, deposits and approval rules are not confirmed: ask the leasing office (254-282-5811).", "plans": [{"name": "1 Bed, 465 sq ft", "bedrooms": 1, "bathrooms": 1, "rent": 1014, "lease": 12, "available": "2026-12-01"}, {"name": "1 Bed, 569 sq ft", "bedrooms": 1, "bathrooms": 1, "rent": 1191, "lease": 12, "available": "2026-12-01"}, {"name": "2 Bed 1 Bath, 839 sq ft", "bedrooms": 2, "bathrooms": 1, "rent": 1431, "lease": 12, "available": "2026-12-01"}, {"name": "2 Bed 2 Bath, 931 sq ft", "bedrooms": 2, "bathrooms": 2, "rent": 1543, "lease": 12, "available": "2026-12-01"}], "fees": [{"name": "Monthly fees in the listed total price", "usd": 35}], "deals": [], "charges": [{"when": "usage", "name": "Variable fees apply (types not listed)", "amount": "Amount not published"}, {"when": "once", "name": "One-time fees apply (types not listed)", "amount": "Amount not published"}]},
    {"names": ["Camden Buckingham"], "name": "Camden Buckingham", "city": "Richardson", "address": "430 East Buckingham Rd, Richardson, TX 75081", "lat": 32.9339335, "lon": -96.7279465, "zip": "75081", "website": "https://www.camdenliving.com/apartments/richardson-tx/camden-buckingham", "known": false, "mult": 3.0, "nossn": false, "guar": false, "passport": null, "app": null, "admin": null, "deposit": null, "guarantors": [], "docs": [], "notes": "The prices were read on the community's own website on 1 Dec 2026 and can change daily. The required package includes Spectrum internet up to 500 Mbps, TV and doorstep trash, so compare it with buildings where you buy internet yourself. Its FAQ says guarantors are accepted for a $65 fee plus the guarantor's application fee, and Vero screens applicants. Other approval rules, deposits and the application fee are not confirmed: ask the leasing office (469-772-8909).", "plans": [{"name": "A, 1 Bed, 719 sq ft", "bedrooms": 1, "bathrooms": 1, "rent": 1269, "lease": 15, "available": "2026-12-05"}, {"name": "B, 1 Bed, 799 sq ft", "bedrooms": 1, "bathrooms": 1, "rent": 1409, "lease": 15, "available": "2026-12-02"}, {"name": "C, 2 Bed, 1,095 sq ft", "bedrooms": 2, "bathrooms": 2, "rent": 1429, "lease": 15, "available": "2026-12-02"}, {"name": "D, 2 Bed, 1,116 sq ft", "bedrooms": 2, "bathrooms": 2, "rent": 1429, "lease": 15, "available": "2026-12-02"}, {"name": "E, 2 Bed, 1,087 sq ft", "bedrooms": 2, "bathrooms": 2, "rent": 1569, "lease": 15, "available": "2026-12-02"}], "fees": [{"name": "Technology package and trash pickup", "usd": 154}], "deals": [], "charges": [{"when": "once", "name": "Guarantor, if you need one", "amount": "$65 + the guarantor's application fee"}]},
    {"names": ["Camden Legacy Park"], "name": "Camden Legacy Park", "city": "Plano", "address": "6600 Preston Rd, Plano, TX 75024", "lat": 33.063024, "lon": -96.794973, "zip": "75024", "website": "https://www.camdenliving.com/apartments/plano-tx/camden-legacy-park", "known": false, "mult": 3.0, "nossn": false, "guar": false, "passport": null, "app": null, "admin": null, "deposit": null, "guarantors": [], "docs": [], "notes": "The prices were read on the community's own website on 1 Dec 2026 and can change daily. Deposits, application fee and approval rules are not confirmed: ask the leasing office (469-649-7776).", "plans": [{"name": "B3, 2 Bed, 1,070 sq ft", "bedrooms": 2, "bathrooms": 2, "rent": 1909, "lease": 15, "available": "2026-12-02"}, {"name": "B1, 2 Bed, 985 sq ft", "bedrooms": 2, "bathrooms": 2, "rent": 1919, "lease": 15, "available": "2026-12-08"}], "fees": [{"name": "Technology package and trash pickup", "usd": 155}], "deals": [], "charges": []},
    {"names": ["Camden Legacy Creek"], "name": "Camden Legacy Creek", "city": "Plano", "address": "6400 Ohio Dr, Plano, TX 75024", "lat": 33.0597617, "lon": -96.7911589, "zip": "75024", "website": "https://www.camdenliving.com/apartments/plano-tx/camden-legacy-creek", "known": false, "mult": 3.0, "nossn": false, "guar": false, "passport": null, "app": null, "admin": null, "deposit": null, "guarantors": [], "docs": [], "notes": "The prices were read on the community's own website on 1 Dec 2026 and can change daily. Deposits, application fee and approval rules are not confirmed: ask the leasing office (469-717-4407).", "plans": [{"name": "A1, 1 Bed, 695 sq ft", "bedrooms": 1, "bathrooms": 1, "rent": 1479, "lease": 15, "available": "2027-02-12"}, {"name": "A2B.2, 1 Bed, 689 sq ft", "bedrooms": 1, "bathrooms": 1, "rent": 1529, "lease": 15, "available": "2027-01-08"}, {"name": "A2CR.2, 1 Bed, 732 sq ft", "bedrooms": 1, "bathrooms": 1, "rent": 1549, "lease": 15, "available": "2027-01-15"}, {"name": "B1.2, 2 Bed, 935 sq ft", "bedrooms": 2, "bathrooms": 2, "rent": 1759, "lease": 15, "available": "2026-12-02"}], "fees": [{"name": "Technology package and trash pickup", "usd": 155}], "deals": [], "charges": []},
    {"names": ["Windsor CityLine", "Windsor CityLine Apartments"], "name": "Windsor CityLine", "city": "Richardson", "address": "1250 Hunt Street, Richardson, TX 75082", "lat": 32.99976, "lon": -96.700813, "zip": "75082", "website": "https://www.windsorcommunities.com/properties/windsor-cityline/", "known": false, "mult": 3.0, "nossn": false, "guar": false, "passport": null, "app": 50, "admin": 300, "deposit": null, "guarantors": [], "docs": [], "notes": "The prices were read on the community's own website on 1 Dec 2026 and can change daily. Only the lowest listed total for a one-bedroom is loaded: the rent is that total minus the required fees the site lists. One bath, a 12-month lease and the move-in date are assumed. A $300 application deposit goes toward the first month's rent. Renters without full credit may pay an extra monthly charge. Security deposit and approval rules are not confirmed: ask the leasing office (972-945-8971).", "plans": [{"name": "1 bed (lowest listed)", "bedrooms": 1, "bathrooms": 1, "rent": 1462, "lease": 12, "available": "2026-12-01"}], "fees": [{"name": "Amenity fee", "usd": 25}, {"name": "Pest control", "usd": 3}, {"name": "Trash and recycling, with valet pickup", "usd": 35}, {"name": "Utility admin fee", "usd": 5}], "deals": [], "charges": [{"when": "usage", "name": "Water", "amount": "Amount not published"}, {"when": "usage", "name": "Sewer", "amount": "Amount not published"}, {"when": "usage", "name": "Stormwater", "amount": "Amount not published"}, {"when": "usage", "name": "Electricity, paid to the provider", "amount": "Amount not published"}, {"when": "usage", "name": "Liability insurance, $100,000 cover (required)", "amount": "Varies; $15.75/mo through Windsor"}, {"when": "usage", "name": "Water and sewer admin fee", "amount": "9% of your water and sewer charge"}, {"when": "once", "name": "Package services", "amount": "$25"}, {"when": "once", "name": "Utility activation", "amount": "$15"}, {"when": "optional", "name": "Credit risk premium, if credit is approved with conditions", "amount": "$50 to $100/mo"}, {"when": "optional", "name": "Pet", "amount": "$500 once + $40/mo"}]},
    {"names": ["Windsor at Legacy"], "name": "Windsor at Legacy", "city": "Plano", "address": "6400 Windcrest Drive, Plano, TX 75024", "lat": 33.062903, "lon": -96.80298, "zip": "75024", "website": "https://www.windsorcommunities.com/properties/legacy-at-windsor/", "known": false, "mult": 3.0, "nossn": false, "guar": false, "passport": null, "app": 50, "admin": 300, "deposit": null, "guarantors": [], "docs": [], "notes": "The prices were read on the community's own website on 1 Dec 2026 and can change daily. Only the lowest listed total for a one-bedroom is loaded: the rent is that total minus the required fees the site lists. One bath, a 12-month lease and the move-in date are assumed. A $300 application deposit goes toward the first month's rent. Renters without full credit may pay an extra monthly charge. Security deposit and approval rules are not confirmed: ask the leasing office (972-914-7505).", "plans": [{"name": "1 bed (lowest listed)", "bedrooms": 1, "bathrooms": 1, "rent": 1599, "lease": 12, "available": "2026-12-01"}], "fees": [{"name": "Amenity fee", "usd": 25}, {"name": "Pest control", "usd": 3}, {"name": "Trash and recycling, with valet pickup", "usd": 40}, {"name": "Utility admin fee", "usd": 7}], "deals": [], "charges": [{"when": "usage", "name": "Water", "amount": "Amount not published"}, {"when": "usage", "name": "Sewer", "amount": "Amount not published"}, {"when": "usage", "name": "Stormwater", "amount": "Amount not published"}, {"when": "usage", "name": "Electricity, paid to the provider", "amount": "Amount not published"}, {"when": "usage", "name": "Liability insurance, $100,000 cover (required)", "amount": "Varies; $15.75/mo through Windsor"}, {"when": "once", "name": "Package services", "amount": "$20"}, {"when": "once", "name": "Utility activation", "amount": "$15"}, {"when": "optional", "name": "Credit risk premium, if credit is approved with conditions", "amount": "$50 to $100/mo"}, {"when": "optional", "name": "Pet", "amount": "$500 once + $40/mo"}]}
  ]$data$;
  b jsonb;
  v_id uuid;
  v_was_new boolean;
begin
  for b in select * from jsonb_array_elements(v_data) loop
    -- An existing real or map-only row keeps its id, so renter leads and saved lists survive.
    select id into v_id from public.buildings
    where name in (select jsonb_array_elements_text(b->'names')) and city = b->>'city' and not sample
    order by (source = 'manual') desc, created_at limit 1;

    v_was_new := v_id is null;
    if v_was_new then
      insert into public.buildings (name, address, city, last_verified)
      values (b->>'name', b->>'address', b->>'city', '2026-12-01')
      returning id into v_id;
    end if;

    select source = 'osm' or v_was_new into v_was_new from public.buildings where id = v_id;

    update public.buildings set
      name = b->>'name', address = b->>'address', city = b->>'city', zip = b->>'zip',
      last_verified = greatest(last_verified, '2026-12-01'), latitude = (b->>'lat')::numeric, longitude = (b->>'lon')::numeric,
      -- Straight line to UT Dallas from the map pin (same point as CAMPUS in lib/map.ts).
      miles_to_utd = round((2 * 3958.8 * asin(sqrt(
        sin(radians(32.9886 - (b->>'lat')::float8) / 2) ^ 2 +
        cos(radians((b->>'lat')::float8)) * cos(radians(32.9886)) *
        sin(radians(-96.748 - (b->>'lon')::float8) / 2) ^ 2)))::numeric, 1),
      charges = coalesce(b->'charges', '[]'::jsonb),
      electricity_note = coalesce(b->>'electricity', electricity_note),
      website = b->>'website', source = 'manual', sample = false, notes = b->>'notes',
      -- A figure someone confirmed by phone is kept when the website doesn't give one.
      application_fee_usd = coalesce((b->>'app')::int, application_fee_usd),
      admin_fee_usd = coalesce((b->>'admin')::int, admin_fee_usd),
      deposit_usd = coalesce((b->>'deposit')::int, deposit_usd),
      guarantor_companies = coalesce((select array_agg(x) from jsonb_array_elements_text(b->'guarantors') x), guarantor_companies),
      documents_required = coalesce((select array_agg(x) from jsonb_array_elements_text(b->'docs') x), documents_required)
    where id = v_id;

    -- Rules are written only when the community publishes them, so rules someone confirmed by
    -- phone are never overwritten. A new or map-only row starts as "not confirmed".
    if (b->>'known')::boolean then
      update public.buildings set
        approval_known = true,
        min_income_multiple = (b->>'mult')::numeric, min_credit_score = null,
        accepts_no_ssn = (b->>'nossn')::boolean, accepts_guarantor = (b->>'guar')::boolean,
        accepts_international_credit = null, accepts_itin = null,
        accepts_passport_only = (b->>'passport')::boolean
      where id = v_id;
    elsif v_was_new then
      update public.buildings set approval_known = false where id = v_id;
    end if;

    -- Plans keep their id when the name is the same, so a lead still points at its plan.
    delete from public.floor_plans where building_id = v_id
      and name not in (select p->>'name' from jsonb_array_elements(b->'plans') p);
    update public.floor_plans f set
      bedrooms = (p->>'bedrooms')::int, bathrooms = (p->>'bathrooms')::numeric,
      rent_usd = (p->>'rent')::int, lease_months = (p->>'lease')::int,
      available_from = (p->>'available')::date
    from jsonb_array_elements(b->'plans') p
    where f.building_id = v_id and f.name = p->>'name';
    insert into public.floor_plans (building_id, name, bedrooms, bathrooms, rent_usd, lease_months, available_from)
    select v_id, p->>'name', (p->>'bedrooms')::int, (p->>'bathrooms')::numeric,
           (p->>'rent')::int, (p->>'lease')::int, (p->>'available')::date
    from jsonb_array_elements(b->'plans') p
    where not exists (select 1 from public.floor_plans f where f.building_id = v_id and f.name = p->>'name');

    delete from public.building_fees where building_id = v_id;
    insert into public.building_fees (building_id, name, monthly_usd)
    select v_id, f->>'name', (f->>'usd')::int from jsonb_array_elements(b->'fees') f;

    -- The building's own utility average. A newer figure someone entered is never overwritten.
    insert into public.building_utility_estimates (building_id, bedrooms, avg_usd, low_usd, high_usd, source, as_of)
    select v_id, x::int, (b#>>'{utilities,avg}')::int, (b#>>'{utilities,avg}')::int, (b#>>'{utilities,avg}')::int, 'building', '2026-12-01'
    from jsonb_array_elements_text(coalesce(b#>'{utilities,bedrooms}', '[]'::jsonb)) x
    on conflict (building_id, bedrooms, source) do update set
      avg_usd = excluded.avg_usd, low_usd = excluded.low_usd, high_usd = excluded.high_usd, as_of = excluded.as_of
    where building_utility_estimates.as_of <= excluded.as_of;

    delete from public.building_deals where building_id = v_id;
    insert into public.building_deals (building_id, description, kind, amount, valid_until)
    select v_id, d->>'description', d->>'kind', (d->>'amount')::numeric, (d->>'until')::date
    from jsonb_array_elements(b->'deals') d;
  end loop;
end
$load$;
