import { describe, expect, it } from "vitest";
import { MAX_REPORT, questionsFor, reportIds } from "./report";
import type { ShortlistItem } from "./shortlist";

const item = (over: object, known: boolean) =>
  ({
    building: {
      approval_known: true,
      documents_required: ["Passport"],
      building_fees: [{ id: "1", name: "Trash", monthly_usd: 10 }],
      ...over,
    },
    utilities: { known },
  }) as unknown as ShortlistItem;
const cash = (missing: string[]) => ({ lines: [], total: 0, missing });

describe("reportIds", () => {
  it("puts compare picks first, without repeats, up to the limit", () => {
    expect(reportIds(["b", "c"], ["a", "b"])).toEqual(["b", "c", "a"]);
    expect(reportIds([], "abcdefgh".split(""))).toHaveLength(MAX_REPORT);
  });
});

describe("questionsFor", () => {
  it("asks only to confirm when everything is published", () => {
    expect(questionsFor(item({}, true), cash([]))).toHaveLength(1);
  });
  it("asks about each thing that is missing", () => {
    const q = questionsFor(
      item({ approval_known: false, documents_required: [], building_fees: [] }, false),
      cash(["deposit", "admin fee"]),
    ).join(" ");
    expect(q).toContain("SSN");
    expect(q).toContain("documents");
    expect(q).toContain("deposit, the admin fee");
    expect(q).toContain("water and sewer");
  });
});
