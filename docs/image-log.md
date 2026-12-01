# Image log

Every photo on the site is listed here with where it came from, so we can prove we may use it
and react if a license changes. Add a row when you add a file. Remove the row when you remove it.

## Rules

- **Never use stock photos for a building.** A stock picture labelled as a real apartment is
  what scammers do, and our scam tips tell renters to watch for it. Building photos must be of
  that property, dated, and come from the leasing office, our own shoot, or a moderated
  resident. Until then the card shows a dated government aerial photo (below), or the map.
- Stock photos are for mood only: the home hero, "How Honest Rent works", the scam-safety page,
  empty and error states. Label them "Illustrative photo".
- Free sources and their rules (check the license page on the day you download):
  Unsplash, Pexels and Pixabay allow commercial use without credit. Do not use pictures that
  show a brand, logo or recognisable face (a model release may be needed). The free Unsplash
  license has no indemnification, so we carry the risk.
- Prefer scenes of Richardson, Plano, Dallas or the UT Dallas area, with no signs or faces.
- Save as WebP, about 1600 px wide and under 200 KB.

## How to add the hero photo

1. Download one wide photo that fits the rules above.
2. Convert it: `npx sharp-cli -i photo.jpg -o public/images/hero.webp resize 1600` (or any
   image tool; WebP, 1600 px wide).
3. The home page picks it up by itself, with a teal tint and an "Illustrative photo" label.
4. Add a row below.

## Aerial photos of the buildings (added 12/1/2026)

- **What:** USDA National Agriculture Imagery Program (NAIP), Texas 2024, 60 cm pixels. One photo
  per building, about 270 by 360 metres, with the map pin in the middle. 800 x 600 WebP.
- **Where from:** Microsoft Planetary Computer, collection `naip`, item ids below
  (https://planetarycomputer.microsoft.com/dataset/naip). Downloaded once; the app never calls it.
- **License:** USGS lists NAIP as Public Domain
  (https://www.usgs.gov/centers/eros/science/usgs-eros-archive-aerial-photography-national-agriculture-imagery-program-naip)
  and AWS as "Public Domain with Attribution" (https://registry.opendata.aws/naip/), both read on
  12/1/2026. Neither names 2024, and Wikipedia says a paid license was discussed in 2018 for photos
  after 2019. **Before a public launch, confirm 2024 with USDA.** Credit shown: "USDA".
- **What it shows:** roofs and grounds. It is not a photo of the front or the rooms, so we always
  label it "Aerial photo" with the month. A building is often one of several: the dot is our pin.
- **AMLI Treehouse** was being built when its photo was taken, and the caption says so.
- **Replace** an aerial with the leasing office's own photo once they say yes in writing
  (`docs/photo-permission-email.md`). Add their permission to the table.

| File                                            | Building                       | NAIP item                         | Taken      |
| ----------------------------------------------- | ------------------------------ | --------------------------------- | ---------- |
| `buildings/northside.webp`                      | Northside                      | `tx_m_3209602_ne_14_060_20241109` | 2024-11-09 |
| `buildings/maa-los-rios.webp`                   | MAA Los Rios                   | `tx_m_3309659_se_14_060_20241106` | 2024-11-06 |
| `buildings/amli-west-plano.webp`                | AMLI West Plano                | `tx_m_3309658_sw_14_060_20241109` | 2024-11-09 |
| `buildings/the-flats-at-palisades.webp`         | The Flats at Palisades         | `tx_m_3209603_nw_14_060_20241106` | 2024-11-06 |
| `buildings/cutters-point-apartment-homes.webp`  | Cutters Point Apartment Homes  | `tx_m_3209603_sw_14_060_20241106` | 2024-11-06 |
| `buildings/maya-at-white-rock.webp`             | Maya at White Rock             | `tx_m_3209611_sw_14_060_20241106` | 2024-11-06 |
| `buildings/camden-buckingham.webp`              | Camden Buckingham              | `tx_m_3209603_sw_14_060_20241106` | 2024-11-06 |
| `buildings/camden-legacy-park.webp`             | Camden Legacy Park             | `tx_m_3309658_se_14_060_20241109` | 2024-11-09 |
| `buildings/camden-legacy-creek.webp`            | Camden Legacy Creek            | `tx_m_3309658_se_14_060_20241109` | 2024-11-09 |
| `buildings/windsor-cityline.webp`               | Windsor CityLine               | `tx_m_3309659_sw_14_060_20241106` | 2024-11-06 |
| `buildings/windsor-at-legacy.webp`              | Windsor at Legacy              | `tx_m_3309658_se_14_060_20241109` | 2024-11-09 |
| `buildings/legacy-village.webp`                 | Legacy Village                 | `tx_m_3309658_nw_14_060_20241109` | 2024-11-09 |
| `buildings/savoye.webp`                         | Savoye                         | `tx_m_3209602_sw_14_060_20241109` | 2024-11-09 |
| `buildings/fiori-on-vitruvian-park.webp`        | Fiori on Vitruvian Park        | `tx_m_3209602_sw_14_060_20241109` | 2024-11-09 |
| `buildings/vitruvian-west.webp`                 | Vitruvian West                 | `tx_m_3209602_sw_14_060_20241109` | 2024-11-09 |
| `buildings/addison-apartments-at-the-park.webp` | Addison Apartments at the Park | `tx_m_3209602_sw_14_060_20241109` | 2024-11-09 |
| `buildings/the-canal.webp`                      | The Canal                      | `tx_m_3209601_se_14_060_20241027` | 2024-10-27 |
| `buildings/central-square-at-frisco.webp`       | Central Square at Frisco       | `tx_m_3309650_sw_14_060_20240818` | 2024-08-18 |
| `buildings/cool-springs-at-frisco-bridges.webp` | Cool Springs at Frisco Bridges | `tx_m_3309658_nw_14_060_20241109` | 2024-11-09 |
| `buildings/maa-eastside.webp`                   | MAA Eastside                   | `tx_m_3209603_nw_14_060_20241106` | 2024-11-06 |
| `buildings/maa-legacy.webp`                     | MAA Legacy                     | `tx_m_3309658_nw_14_060_20241109` | 2024-11-09 |
| `buildings/maa-highwood.webp`                   | MAA Highwood                   | `tx_m_3309658_se_14_060_20241109` | 2024-11-09 |
| `buildings/maa-addison-circle.webp`             | MAA Addison Circle             | `tx_m_3209602_nw_14_060_20241109` | 2024-11-09 |
| `buildings/amli-addison.webp`                   | AMLI Addison                   | `tx_m_3209602_nw_14_060_20241109` | 2024-11-09 |
| `buildings/amli-treehouse.webp`                 | AMLI Treehouse                 | `tx_m_3209602_nw_14_060_20241109` | 2024-11-09 |
| `buildings/amli-frisco-crossing.webp`           | AMLI Frisco Crossing           | `tx_m_3309658_nw_14_060_20241109` | 2024-11-09 |

## Other photos in use

| File     | Where used | Source page | Photographer | License (and version) | Downloaded |
| -------- | ---------- | ----------- | ------------ | --------------------- | ---------- |
| _(none)_ |            |             |              |                       |            |
