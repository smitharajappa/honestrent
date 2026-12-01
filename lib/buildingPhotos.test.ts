import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BUILDING_PHOTOS, photoOf, takenLabel } from "./buildingPhotos";

describe("building photos", () => {
  it("has one photo for each of the 26 real buildings, with a file", () => {
    expect(BUILDING_PHOTOS).toHaveLength(26);
    expect(new Set(BUILDING_PHOTOS.map((p) => p.file)).size).toBe(26);
    for (const p of BUILDING_PHOTOS) {
      expect(existsSync(`public/images/buildings/${p.file}`), p.file).toBe(true);
    }
  });
  it("uses the same names as the real building data", () => {
    const seed = readFileSync("supabase/seed-live.sql", "utf8");
    for (const p of BUILDING_PHOTOS) {
      expect(seed).toContain(`"name": "${p.name}", "city": "${p.city}"`);
    }
  });
  it("lists every photo in the image log", () => {
    const log = readFileSync("docs/image-log.md", "utf8");
    for (const p of BUILDING_PHOTOS) expect(log).toContain(p.file);
  });
  it("finds a photo by name and city, whatever the capitals", () => {
    const photo = photoOf("northside", "RICHARDSON");
    expect(photo?.file).toBe("northside.webp");
    expect(takenLabel(photo!)).toBe("Nov 2024");
    expect(photoOf("Northside", "Plano")).toBeNull();
  });
});
