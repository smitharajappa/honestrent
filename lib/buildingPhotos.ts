// One aerial photo per building, kept in public/images/buildings. They are government photos
// (USDA NAIP), centred on the map pin. Where each came from: docs/image-log.md.

export type BuildingPhoto = {
  name: string;
  city: string;
  file: string;
  /** The day the photo was taken. */
  taken: string;
  /** Something a renter must know to read the photo correctly. */
  note?: string;
};

export const BUILDING_PHOTOS: BuildingPhoto[] = [
  { name: "Northside", city: "Richardson", file: "northside.webp", taken: "2024-11-09" },
  { name: "MAA Los Rios", city: "Plano", file: "maa-los-rios.webp", taken: "2024-11-06" },
  {
    name: "AMLI West Plano",
    city: "Plano",
    file: "amli-west-plano.webp",
    taken: "2024-11-09",
  },
  {
    name: "The Flats at Palisades",
    city: "Richardson",
    file: "the-flats-at-palisades.webp",
    taken: "2024-11-06",
  },
  {
    name: "Cutters Point Apartment Homes",
    city: "Richardson",
    file: "cutters-point-apartment-homes.webp",
    taken: "2024-11-06",
  },
  {
    name: "Maya at White Rock",
    city: "Dallas",
    file: "maya-at-white-rock.webp",
    taken: "2024-11-06",
  },
  {
    name: "Camden Buckingham",
    city: "Richardson",
    file: "camden-buckingham.webp",
    taken: "2024-11-06",
  },
  {
    name: "Camden Legacy Park",
    city: "Plano",
    file: "camden-legacy-park.webp",
    taken: "2024-11-09",
  },
  {
    name: "Camden Legacy Creek",
    city: "Plano",
    file: "camden-legacy-creek.webp",
    taken: "2024-11-09",
  },
  {
    name: "Windsor CityLine",
    city: "Richardson",
    file: "windsor-cityline.webp",
    taken: "2024-11-06",
  },
  {
    name: "Windsor at Legacy",
    city: "Plano",
    file: "windsor-at-legacy.webp",
    taken: "2024-11-09",
  },
  {
    name: "Legacy Village",
    city: "Plano",
    file: "legacy-village.webp",
    taken: "2024-11-09",
  },
  { name: "Savoye", city: "Addison", file: "savoye.webp", taken: "2024-11-09" },
  {
    name: "Fiori on Vitruvian Park",
    city: "Addison",
    file: "fiori-on-vitruvian-park.webp",
    taken: "2024-11-09",
  },
  {
    name: "Vitruvian West",
    city: "Addison",
    file: "vitruvian-west.webp",
    taken: "2024-11-09",
  },
  {
    name: "Addison Apartments at the Park",
    city: "Addison",
    file: "addison-apartments-at-the-park.webp",
    taken: "2024-11-09",
  },
  {
    name: "The Canal",
    city: "Farmers Branch",
    file: "the-canal.webp",
    taken: "2024-10-27",
  },
  {
    name: "Central Square at Frisco",
    city: "Frisco",
    file: "central-square-at-frisco.webp",
    taken: "2024-08-18",
  },
  {
    name: "Cool Springs at Frisco Bridges",
    city: "Frisco",
    file: "cool-springs-at-frisco-bridges.webp",
    taken: "2024-11-09",
  },
  {
    name: "MAA Eastside",
    city: "Richardson",
    file: "maa-eastside.webp",
    taken: "2024-11-06",
  },
  { name: "MAA Legacy", city: "Plano", file: "maa-legacy.webp", taken: "2024-11-09" },
  { name: "MAA Highwood", city: "Plano", file: "maa-highwood.webp", taken: "2024-11-09" },
  {
    name: "MAA Addison Circle",
    city: "Addison",
    file: "maa-addison-circle.webp",
    taken: "2024-11-09",
  },
  {
    name: "AMLI Addison",
    city: "Addison",
    file: "amli-addison.webp",
    taken: "2024-11-09",
  },
  {
    name: "AMLI Treehouse",
    city: "Addison",
    file: "amli-treehouse.webp",
    taken: "2024-11-09",
    note: "being built when this was taken",
  },
  {
    name: "AMLI Frisco Crossing",
    city: "Frisco",
    file: "amli-frisco-crossing.webp",
    taken: "2024-11-09",
  },
];

const key = (name: string, city: string) => `${name}|${city}`.toLowerCase();
const BY_KEY = new Map(BUILDING_PHOTOS.map((p) => [key(p.name, p.city), p]));

/** The photo of this building, or null (then we show the map picture). */
export function photoOf(name: string, city: string): BuildingPhoto | null {
  return BY_KEY.get(key(name, city)) ?? null;
}

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

/** "Nov 2024" */
export function takenLabel(photo: BuildingPhoto): string {
  const [year, month] = photo.taken.split("-");
  return `${MONTHS[Number(month) - 1]} ${year}`;
}
