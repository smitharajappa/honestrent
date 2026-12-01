import { describe, expect, it } from "vitest";
import { billSplit } from "./billSplit";
import type { Building } from "./types";
import type { UtilityView } from "./utilities";

const cost = {
  advertisedRent: 1000,
  monthlyFees: 68,
  monthlyDealSavings: 0,
  realMonthlyCost: 1068,
};
const unknown: UtilityView = {
  avg: 0,
  low: 0,
  high: 0,
  source: "unknown",
  asOf: null,
  reportCount: null,
  known: false,
};
const average: UtilityView = {
  ...unknown,
  avg: 40,
  low: 40,
  high: 40,
  source: "building",
  known: true,
};
const building = (over: Partial<Building> = {}) =>
  ({
    building_fees: [
      { id: "1", name: "Trash", monthly_usd: 43 },
      { id: "2", name: "Pest", monthly_usd: 25 },
    ],
    charges: [],
    ...over,
  }) as unknown as Building;

describe("billSplit", () => {
  it("lists every fee on its own line and adds up to the total", () => {
    const s = billSplit(building(), cost, average);
    expect(s.lines.map((l) => l.label)).toEqual([
      "Base rent",
      "Trash",
      "Pest",
      "Utilities, average",
    ]);
    expect(s.lines.reduce((sum, l) => sum + (l.usd ?? 0), 0)).toBe(s.total);
    expect(s.complete).toBe(true);
    expect(s.estimate).toBe(true);
  });

  it("lists utilities with no published amount, and doesn't count them", () => {
    const s = billSplit(
      building({
        charges: [
          { when: "usage", name: "Water", amount: "Amount not published" },
          { when: "usage", name: "Water admin fee", amount: "9% of water" },
          { when: "usage", name: "Liability insurance", amount: "$19/mo" },
        ],
      }),
      cost,
      unknown,
    );
    const water = s.lines.find((l) => l.label === "Water");
    expect(water).toMatchObject({ usd: null, text: undefined });
    expect(s.lines.find((l) => l.label === "Water admin fee")?.text).toBe("9% of water");
    expect(s.lines.some((l) => /insurance/i.test(l.label))).toBe(false);
    expect(s.total).toBe(1068);
    expect(s.complete).toBe(false);
  });

  it("keeps electricity and gas outside the total", () => {
    const s = billSplit(
      building({
        charges: [
          {
            when: "usage",
            name: "Electricity, billed separately",
            amount: "about $89/mo (building average, not in our total)",
          },
        ],
      }),
      cost,
      average,
    );
    expect(s.outside).toEqual([{ label: "Electricity", amount: "about $89/mo" }]);
    expect(s.total).toBe(1108);
  });

  it("says fees are not published instead of leaving them out", () => {
    const s = billSplit(
      building({ building_fees: [] }),
      { ...cost, monthlyFees: 0, realMonthlyCost: 1000 },
      average,
    );
    expect(s.lines.find((l) => l.label === "Required fees")?.usd).toBeNull();
    expect(s.complete).toBe(false);
  });

  it("subtracts deals", () => {
    const s = billSplit(
      building(),
      { ...cost, monthlyDealSavings: 50, realMonthlyCost: 1018 },
      unknown,
    );
    expect(s.lines.at(-1)).toMatchObject({ usd: -50, kind: "deal" });
    expect(s.total).toBe(1018);
  });

  it("doesn't call the bill complete when a charge may be required", () => {
    const s = billSplit(
      building({
        charges: [
          {
            when: "usage",
            name: "Parking (the page does not say if it is required)",
            amount: "$25/mo",
          },
          {
            when: "usage",
            name: "Technology rent, listed for Vitruvian West I only",
            amount: "$70/mo",
          },
        ],
      }),
      cost,
      average,
    );
    expect(s.lines.find((l) => l.label === "Parking")?.text).toBe("$25/mo, if required");
    expect(s.lines.some((l) => /Technology/.test(l.label))).toBe(true);
    expect(s.complete).toBe(false);
    expect(s.total).toBe(1108);
  });
});
