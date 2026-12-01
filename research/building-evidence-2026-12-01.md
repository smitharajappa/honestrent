# Building evidence, read on 1 December 2026

Every figure was read on the building's own public website on 1 Dec 2026.
"Not stated" means the page does not say; it does not mean no. Nothing was read from listing sites.
Four sites refused automated reading (Vantage, The James, Jada, Opal) or did not load (Jefferson
Galatyn, The Beverly). They were left alone: phone them.

## Required monthly fees above base rent

| Community                          | Operator       | Base rent used         | Required fees a month | What they are                             |
| ---------------------------------- | -------------- | ---------------------- | --------------------- | ----------------------------------------- |
| Camden Buckingham, Richardson      | Camden         | $1,269 (A, 1 bed)      | $154                  | Listed total $1,423 minus rent            |
| Camden Legacy Park, Plano          | Camden         | $1,909 (B3, 2 bed)     | $155                  | Listed total $2,064 minus rent            |
| Camden Legacy Creek, Plano         | Camden         | $1,479 (A1, 1 bed)     | $155                  | Listed total $1,634 minus rent            |
| MAA Los Rios, Plano                | MAA            | $1,183 (1 bed)         | $103                  | Community fee $18 + MAA Connect $85       |
| Cutters Point, Richardson          | BH             | $867 ("from")          | $91                   | Listed total $958 minus rent              |
| The Flats at Palisades, Richardson | UDR            | $1,286 (1 bed, "from") | $58 to $63            | Valet trash $43, packages $10-15, pest $5 |
| Maya at White Rock, Dallas         | BH             | $1,014 ("from")        | $35                   | Listed total $1,049 minus rent            |
| Northside, Richardson              | Balfour Beatty | $1,544 (1 bed)         | $25.36                | Listed total $1,569.36 minus rent         |
| AMLI West Plano                    | AMLI           | $1,289 (studio)        | $2.50                 | Listed total $1,291.50 minus rent         |

**Average: $87 a month across 9 communities** (lowest end of each range), or **$68 when each of the
6 operators counts once**. 7 of 9 are at or above $30; two are below. Kill criterion 1 is under $25 on
average across 10 buildings in Richardson and Plano. Maya is in Dallas, so this is **8 of 10** ($93 a
month on average for those 8), not done yet. It is a convenience sample: the buildings whose sites could be read. It leaves out
utilities that vary and move-in deals.

## Approval rules that buildings publish

| Community          | No SSN                | No US credit             | Income         | Guarantor                                                                      | Other                                                                                                                      |
| ------------------ | --------------------- | ------------------------ | -------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Northside          | Not required          | Not required             | 2x rent        | Not required; The Guarantors, or 2-month deposit if standard rules are not met | Passport copy; US bank account, cashier's check, personal check or money order for rent; fees $50 application + $200 admin |
| Flats at Palisades | Not stated (photo ID) | Not based on score alone | 2.5x rent      | Accepted, earning 4x rent; Greenlight cover                                    | I-20 housing expenses count as income; $85 application, $125 admin, $250-500 deposit                                       |
| The Pradera        | Not stated            | No minimum score         | 2.5x base rent | Co-signers case by case                                                        | Says "U.S. government issued photo ID (... or valid passport)": ask if a foreign passport counts                           |
| Camden Buckingham  | Not stated            | Not stated               | Not stated     | Accepted; $65 guarantor fee + their application fee                            | Screened by Vero                                                                                                           |
| MAA Los Rios       | Not stated            | Extra deposit may apply  | Not stated     | Not stated                                                                     | $60 application, $200 processing, $200 refundable deposit                                                                  |

Sources: liveatnorthside.com/international-students and /floor-plans; udr.com (The Flats at
Palisades) FAQ: qualification requirements, deposits and fees; thepradera.com/faqs and /floorplans;
camdenliving.com FAQs and floor plans; maac.com (Los Rios); amli.com (West Plano); livebh.com.

## Prices already out of date on our live site

Camden Buckingham plan A is live at $1,149 and is now $1,269; plan C is live at $1,539 and is now
$1,429. Cutters Point is live with $90 of fees and one month free; its site now says $91 and six weeks free.

## How it is loaded

`supabase/seed-live.sql` (also run once by the 1 Dec migration). Cents are rounded. Where the site gives
no lease length, 12 months is assumed; "from" prices have assumed move-in dates. Deals limited to
selected apartments (Palisades) or with unclear terms (AMLI) are not subtracted. Each building's note says so.

## Seen, not used for "real cost"

Marquis at Waterview, The Mallory Eastside and The Pradera publish rents but not a full list of
required fees. Windsor CityLine and Windsor at Legacy publish only a total. UT Dallas housing
(University Village, Canyon Creek Heights) charges per semester, utilities included. The app shows
missing fees as "$0", so adding these now would mislead renters.

## What students and universities say (not our interviews)

- UT Dallas Intercultural Programs (May 2023): international students "should be prepared to make an
  extra deposit in some apartment complexes" without an SSN. icp.utdallas.edu/resources/housing/apartment-resource
- University of Tennessee, Knoxville survey of 334 international graduate students, reported by NLIHC
  (search summary only, open before quoting): barriers from no SSN or US credit; 80% reported prejudice in
  their search. One university, not Texas.
- City Limits (New York, search summary only): a student asked for two months' deposit without a guarantor.
