import { describe, expect, it } from "vitest";
import { packDraft, unpackDraft, type BillDraft } from "./billDraft";
import { pickBuilding } from "./billRead";

const draft: BillDraft = {
  buildingId: "3f2b8c1e-1a2b-4c3d-8e9f-0a1b2c3d4e5f",
  month: "2026-11-01",
  bedrooms: "1",
  amounts: { water: "68.43" },
  lease: { leaseAvg: "62" },
  read: {
    amounts: { water: 68.43 },
    printedTotal: 100,
    linesAddUp: true,
    buildingSeen: true,
    months: ["2026-11-01"],
  },
};

describe("bill draft", () => {
  it("comes back the same within a day", () => {
    expect(unpackDraft(packDraft(draft, 1000), 2000)).toEqual(draft);
  });
  it("is forgotten after a day, and ignores nonsense", () => {
    expect(unpackDraft(packDraft(draft, 1000), 1000 + 86_400_001)).toBeNull();
    expect(unpackDraft("{", 1)).toBeNull();
    expect(unpackDraft(null)).toBeNull();
    expect(unpackDraft('{"savedAt":"x"}', 1)).toBeNull();
  });
  it("keeps numbers only: anything else in storage is dropped", () => {
    const raw = JSON.stringify({ ...draft, savedAt: 1, text: "Ana, unit 12", read: 7 });
    const back = unpackDraft(raw, 2);
    expect(JSON.stringify(back)).not.toContain("Ana");
    expect(back?.read).toBeNull();
  });
});

describe("pickBuilding", () => {
  const list = [
    { id: "1", name: "MAA Legacy" },
    { id: "2", name: "Camden Legacy Park" },
    { id: "3", name: "Savoye" },
  ];
  it("finds the building named on the bill", () => {
    expect(pickBuilding("CAMDEN LEGACY PARK\nWater 5.00", list)?.id).toBe("2");
    expect(pickBuilding("Water 5.00", list)).toBeNull();
  });
  it("doesn't guess when two are named", () => {
    expect(pickBuilding("MAA Legacy and Savoye", list)).toBeNull();
  });
});
