import { describe, expect, it } from "vitest";
import { lastAmount, readBill, readChecks, seesBuilding } from "./billRead";

// A made-up bill in the shape of a real one.
const BILL = `Camden Legacy Park
Statement date 08/01/2026    Account 000000
Previous balance            1,512.40
Payment received           -1,512.40
Base rent                   1,450.00
Water                          68.43
Sewer / Wastewater             65.45
Trash                          25.00
Valet trash                    32.12
Drainage                        3.65
Utility billing fee            11.43
Total due                  $1,656.08`;

describe("lastAmount", () => {
  it("takes the last dollar amount, and knows credits", () => {
    expect(lastAmount("Water 3,200 gal 68.43")).toBe(68.43);
    expect(lastAmount("Rent $1,450.00")).toBe(1450);
    expect(lastAmount("Deal (50.00)")).toBe(-50);
    expect(lastAmount("Account 12345")).toBeNull();
  });
});

describe("real-looking lines", () => {
  it("keeps charges that mention gallons or usage, and skips prices per unit", () => {
    const read = readBill(
      [
        "Water 3,200 gallons 68.43",
        "Sewer usage 65.45",
        "Water rate $4.50 per 1,000 gallons",
        "Trash $12.00 per unit 24.00",
        "Total due 157.88",
      ].join("\n"),
      "Northside",
    );
    expect(read.amounts).toEqual({ water: 68.43, sewer: 65.45, trash: 24 });
    expect(read.linesAddUp).toBe(true);
  });
  it("reads dates with a year, and ignores a bare day and month", () => {
    expect(readBill("Due 11/25", "x").months).toEqual([]);
    expect(readBill("11/01/26 and 10/2026", "x").months).toEqual([
      "2026-11-01",
      "2026-10-01",
    ]);
  });
});

describe("readBill", () => {
  const read = readBill(BILL, "Camden Legacy Park");
  it("finds each charge and adds the two trash lines", () => {
    expect(read.amounts).toEqual({
      water: 68.43,
      sewer: 65.45,
      trash: 57.12,
      drainage: 3.65,
      admin: 11.43,
    });
  });
  it("checks the total, the building and the month", () => {
    expect(read.printedTotal).toBe(1656.08);
    expect(read.linesAddUp).toBe(true);
    expect(read.buildingSeen).toBe(true);
    expect(read.months).toEqual(["2026-08-01"]);
    expect(readChecks(read, "2026-08-01").map((c) => c.ok)).toEqual([true, true, true]);
  });
  it("notices a changed amount, another building and another month", () => {
    const fake = readBill(BILL.replace("68.43", "168.43"), "Northside");
    expect(fake.linesAddUp).toBe(false);
    expect(fake.buildingSeen).toBe(false);
    expect(readChecks(fake, "2026-07-01")[1].ok).toBe(false);
  });
  it("says it can't tell when there is nothing to compare", () => {
    const empty = readBill("hello", "Northside");
    expect(empty.amounts).toEqual({});
    expect(empty.linesAddUp).toBeNull();
    expect(readChecks(empty, "")[1].ok).toBeNull();
  });
});

describe("seesBuilding", () => {
  it("ignores capitals, punctuation and words like Apartments", () => {
    expect(seesBuilding("THE FLATS @ PALISADES", "The Flats at Palisades")).toBe(true);
    expect(seesBuilding("Cutters Point", "Cutters Point Apartment Homes")).toBe(true);
    expect(seesBuilding("Legacy Village", "Camden Legacy Park")).toBe(false);
  });
});
