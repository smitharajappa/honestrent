import { describe, expect, it } from "vitest";
import { validateBuildingReport } from "./buildingReport";
import { planHistories } from "./priceHistory";
import { rulesFor, type Rule } from "./rights";

const rule = (over: Partial<Rule>): Rule => ({
  id: "1",
  state: "TX",
  city: null,
  title: "t",
  body: "b",
  effective_date: null,
  source_name: "s",
  source_url: "https://x",
  last_checked: "2026-12-01",
  sort: 1,
  ...over,
});

describe("rulesFor", () => {
  const rules = [
    rule({ id: "us", state: "US", sort: 5 }),
    rule({ id: "tx", sort: 1 }),
    rule({ id: "austin", city: "Austin", sort: 2 }),
  ];
  it("never shows another city's rule", () => {
    expect(rulesFor(rules, "Richardson").map((r) => r.id)).toEqual(["tx", "us"]);
  });
  it("adds the city's own rule", () => {
    expect(rulesFor(rules, "austin").map((r) => r.id)).toEqual(["tx", "austin", "us"]);
  });
});

describe("planHistories", () => {
  it("needs two days, and works out the change", () => {
    const h = planHistories([
      { plan_name: "A", rent_usd: 1269, recorded_on: "2026-12-01" },
      { plan_name: "A", rent_usd: 1149, recorded_on: "2026-11-01" },
      { plan_name: "B", rent_usd: 900, recorded_on: "2026-12-01" },
    ]);
    expect(h).toHaveLength(1);
    expect(h[0]).toMatchObject({ plan: "A", change: 120 });
    expect(h[0].points[0].day).toBe("2026-11-01");
  });
});

describe("validateBuildingReport", () => {
  const good = {
    buildingId: "3f2b8c1e-1a2b-4c3d-8e9f-0a1b2c3d4e5f",
    email: "Leasing@Example.com",
    feeName0: "Trash",
    feeUsd0: "$25",
    noSsn: "yes",
    itin: "ask",
    guarantor: "yes",
    intlCredit: "no",
    consent: "on",
  };
  const errors = (over: object) => {
    const r = validateBuildingReport({ ...good, ...over });
    return !r.ok && !r.spam ? r.errors : {};
  };

  it("accepts a report and keeps blanks as not given", () => {
    const r = validateBuildingReport(good);
    expect(r.ok && r.value).toMatchObject({
      email: "leasing@example.com",
      fees: [{ name: "Trash", usd: 25 }],
      deposit: null,
      rules: { noSsn: "yes", itin: "ask" },
    });
  });
  it("keeps a real $0", () => {
    const r = validateBuildingReport({ ...good, deposit: "0" });
    expect(r.ok && r.value.deposit).toBe(0);
  });
  it("rejects half-filled fees, missing answers and figures that don't line up", () => {
    expect(errors({ feeName1: "Pest" }).fees).toBeTruthy();
    expect(errors({ noSsn: "" }).rules).toBeTruthy();
    expect(errors({ waterAvg: "60", waterHigh: "50" }).water).toBeTruthy();
    expect(errors({ incomeMultiple: "30" }).amounts).toBeTruthy();
    expect(errors({ email: "nope" }).email).toBeTruthy();
    expect(errors({ consent: undefined }).consent).toBeTruthy();
  });
  it("tells spam bots nothing", () => {
    expect(validateBuildingReport({ ...good, hr_trap: "x" })).toEqual({
      ok: false,
      spam: true,
    });
  });
});
