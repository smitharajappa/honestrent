import { describe, expect, it } from "vitest";
import { normalize, withoutSamples } from "./buildings";

const row = {
  id: "b1",
  name: "Test Place",
  min_income_multiple: "3.0",
  latitude: null,
  longitude: null,
  building_deals: [],
  floor_plans: [],
};

describe("sample label", () => {
  it("marks a made-up building as sample", () => {
    expect(normalize({ ...row, sample: true }).sample).toBe(true);
  });

  it("treats a real building as not sample", () => {
    expect(normalize({ ...row, sample: false }).sample).toBe(false);
  });

  it("treats a database without the update as not sample", () => {
    expect(normalize(row).sample).toBe(false);
  });
});

describe("withoutSamples", () => {
  it("hides made-up buildings and keeps real ones", () => {
    const real = normalize({ ...row, id: "real", sample: false });
    const madeUp = normalize({ ...row, id: "madeup", sample: true });
    expect(withoutSamples([madeUp, real]).map((b) => b.id)).toEqual(["real"]);
  });
});
