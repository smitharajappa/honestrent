import { describe, expect, it } from "vitest";
import { billsByUsage, chargeGroups, NOT_PUBLISHED } from "./charges";
import type { Building } from "./types";

const building = (over: Partial<Building> = {}) =>
  ({ building_fees: [], charges: [], ...over }) as unknown as Building;
const group = (b: Building, id: string) => chargeGroups(b).find((g) => g.id === id)!;

describe("chargeGroups", () => {
  it("never shows an unknown one-time charge as $0", () => {
    const once = group(building({ application_fee_usd: 50 }), "once").lines;
    expect(once[0]).toMatchObject({ amount: "$50", known: true });
    expect(once[1]).toMatchObject({ amount: NOT_PUBLISHED, known: false });
    expect(once[2]).toMatchObject({ amount: NOT_PUBLISHED, known: false });
  });

  it("shows a confirmed $0 as $0", () => {
    expect(group(building({ deposit_usd: 0 }), "once").lines[2].amount).toBe("$0");
  });

  it("puts each charge in its own group", () => {
    const b = building({
      building_fees: [{ id: "f", name: "Pest", monthly_usd: 3 }],
      charges: [
        { when: "usage", name: "Water", amount: "Amount not published" },
        { when: "optional", name: "Parking", amount: "$25/mo" },
      ],
    });
    expect(group(b, "required").lines[0].amount).toBe("$3/mo");
    expect(group(b, "usage").lines[0]).toMatchObject({ name: "Water", known: false });
    expect(group(b, "optional").lines[0].name).toBe("Parking");
  });

  it("works before the database update (no charges column)", () => {
    expect(group(building({ charges: undefined }), "usage").lines).toEqual([]);
  });
});

describe("billsByUsage", () => {
  it("needs a utility, not just insurance", () => {
    const insurance = {
      when: "usage" as const,
      name: "Liability insurance",
      amount: "$19/mo",
    };
    expect(billsByUsage(building({ charges: [insurance] }))).toBe(false);
    expect(
      billsByUsage(
        building({ charges: [insurance, { when: "usage", name: "Water", amount: "x" }] }),
      ),
    ).toBe(true);
  });
});
