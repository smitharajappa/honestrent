// The monthly bill, line by line, for any building: base rent, each required fee, utilities the
// building bills, and deals. A charge with no published amount is listed and never counted as $0.

import type { CostBreakdown } from "./cost";
import type { Building } from "./types";
import type { UtilityView } from "./utilities";

export type SplitLine = {
  label: string;
  /** Null when the building doesn't publish an amount we can add up. */
  usd: number | null;
  /** Shown instead of "Not published", for example "9% of your water and sewer charge". */
  text?: string;
  kind: "base" | "add" | "deal";
};

export type BillSplit = {
  lines: SplitLine[];
  total: number;
  /** True when the total includes an average that changes month to month. */
  estimate: boolean;
  /** True when every line has an amount. */
  complete: boolean;
  /** Paid on top, to a provider. Not in the total. */
  outside: { label: string; amount: string }[];
};

const OUTSIDE = /electric|gas\b/i;
// Insurance and parking depend on the renter: they are in "Every charge", not on this bill.
const NOT_A_UTILITY = /insurance|parking|technology/i;
// Listed by the building without saying whether every renter pays it.
const MAYBE_REQUIRED = /does not say if it is required|only$/i;
const unpublished = (amount: string) => /not published/i.test(amount);

export function billSplit(
  building: Building,
  cost: CostBreakdown,
  utilities: UtilityView,
): BillSplit {
  const usage = (building.charges ?? []).filter(
    (c) => c.when === "usage" && !NOT_A_UTILITY.test(c.name),
  );
  const lines: SplitLine[] = [
    { label: "Base rent", usd: cost.advertisedRent, kind: "base" },
  ];

  if (building.building_fees.length === 0)
    lines.push({ label: "Required fees", usd: null, kind: "add" });
  for (const fee of building.building_fees)
    lines.push({ label: fee.name, usd: fee.monthly_usd, kind: "add" });

  const billed = usage.filter((c) => !OUTSIDE.test(c.name));
  if (utilities.source === "included") {
    lines.push({ label: "Utilities, included in rent", usd: 0, kind: "add" });
  } else if (utilities.known) {
    lines.push({
      label:
        utilities.source === "renters"
          ? "Utilities, average renters reported"
          : billed.some((c) => /water and sewer/i.test(c.name))
            ? "Water and sewer, building average"
            : "Utilities, average",
      usd: utilities.avg,
      kind: "add",
    });
  } else if (billed.length > 0) {
    for (const c of billed)
      lines.push({
        label: c.name,
        usd: null,
        text: unpublished(c.amount) ? undefined : c.amount,
        kind: "add",
      });
  } else {
    lines.push({ label: "Water, sewer and other utilities", usd: null, kind: "add" });
  }

  for (const c of building.charges ?? [])
    if (c.when === "usage" && MAYBE_REQUIRED.test(c.name))
      lines.push({
        label: c.name.replace(/\s*\(.*\)$/, ""),
        usd: null,
        text: `${c.amount}, if required`,
        kind: "add",
      });

  if (cost.monthlyDealSavings > 0)
    lines.push({
      label: "Deal, spread over the lease",
      usd: -cost.monthlyDealSavings,
      kind: "deal",
    });

  return {
    lines,
    total: cost.realMonthlyCost + (utilities.known ? utilities.avg : 0),
    estimate: utilities.known && utilities.avg > 0,
    complete: lines.every((l) => l.usd !== null),
    outside: usage
      .filter((c) => OUTSIDE.test(c.name))
      .map((c) => ({
        label: c.name.split(",")[0],
        amount: unpublished(c.amount)
          ? "not published"
          : c.amount.replace(/\s*\(.*\)$/, ""),
      })),
  };
}
