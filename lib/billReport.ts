// Checks the anonymous "Share your monthly charges" form on the server.
// Only building, month, bedrooms and amounts are accepted. No names, unit
// numbers or photos: a bill photo is read on the renter's own device.

import { isUuid } from "./lead";

export const BILL_ITEMS = [
  { key: "water", label: "Water" },
  { key: "sewer", label: "Sewer / wastewater" },
  { key: "trash", label: "Trash (billed by the building)" },
  { key: "drainage", label: "Drainage" },
  { key: "admin", label: "Utility admin or billing fees" },
  { key: "other", label: "Other utility charges" },
] as const;

export type BillItemKey = (typeof BILL_ITEMS)[number]["key"];
const MAX_ITEM = 1000;
const MAX_TOTAL = 2000;

export type BillReport = {
  buildingId: string;
  billMonth: string; // YYYY-MM-01
  bedrooms: number;
  amounts: Record<BillItemKey, number>;
  /** Last year's monthly water and sewer figures stated in the lease (16 TAC 24.279). */
  lease: { avg: number; high: number | null; low: number | null } | null;
  /** What the renter's own device noticed on the bill photo. Hints for review, not proof. */
  photo: {
    buildingSeen: boolean;
    monthSeen: boolean;
    linesAddUp: boolean | null;
  } | null;
};

export type BillErrors = Partial<
  Record<
    "building" | "month" | "bedrooms" | "amounts" | "lease" | "consent" | "form",
    string
  >
>;

export type BillValidation =
  | { ok: true; value: BillReport }
  | { ok: false; spam: true }
  | { ok: false; spam: false; errors: BillErrors };

const text = (raw: Record<string, unknown>, key: string) =>
  typeof raw[key] === "string" ? (raw[key] as string).trim() : "";

/** "$1,234.50" -> 1234.5; empty -> 0; anything else -> NaN. */
export function parseAmount(value: string): number {
  const cleaned = value.replace(/[$,\s]/g, "");
  if (cleaned === "") return 0;
  return /^\d+(\.\d{1,2})?$/.test(cleaned) ? Number(cleaned) : NaN;
}

/** The last 12 months as YYYY-MM-01, newest first (bills for the current month count). */
export function recentMonths(today: string, count = 12): string[] {
  const [y, m] = today.split("-").map(Number);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(Date.UTC(y, m - 1 - i, 1));
    return d.toISOString().slice(0, 10);
  });
}

export function validateBillReport(
  raw: Record<string, unknown>,
  today: string,
): BillValidation {
  if (text(raw, "hr_trap") !== "") return { ok: false, spam: true };
  const errors: BillErrors = {};

  const buildingId = text(raw, "buildingId");
  if (!isUuid(buildingId)) errors.building = "Choose the building.";

  const billMonth = text(raw, "billMonth");
  if (!recentMonths(today).includes(billMonth))
    errors.month = "Choose a month from the last year.";

  const bedrooms = Number(text(raw, "bedrooms"));
  if (!Number.isInteger(bedrooms) || bedrooms < 0 || bedrooms > 5) {
    errors.bedrooms = "Choose the number of bedrooms.";
  }

  const amounts = {} as Record<BillItemKey, number>;
  let bad = false;
  for (const item of BILL_ITEMS) {
    const amount = parseAmount(text(raw, item.key));
    if (Number.isNaN(amount) || amount < 0 || amount > MAX_ITEM) bad = true;
    amounts[item.key] = Number.isNaN(amount) ? 0 : amount;
  }
  const total = Object.values(amounts).reduce((sum, a) => sum + a, 0);
  if (bad) errors.amounts = `Enter amounts in dollars, up to $${MAX_ITEM} each.`;
  else if (total > MAX_TOTAL) {
    errors.amounts = `The amounts add up to more than $${MAX_TOTAL}. Please check them.`;
  }

  const [avg, high, low] = ["leaseAvg", "leaseHigh", "leaseLow"].map((key) =>
    parseAmount(text(raw, key)),
  );
  const anyLease = [avg, high, low].some((n) => Number.isNaN(n) || n > 0);
  let lease: BillReport["lease"] = null;
  if (anyLease) {
    const inRange = [avg, high, low].every((n) => n >= 0 && n <= MAX_ITEM);
    const ordered = (high === 0 || high >= avg) && (low === 0 || low <= avg);
    if (!inRange || avg < 1)
      errors.lease = `Enter the average, in dollars up to $${MAX_ITEM}. Highest and lowest are optional.`;
    else if (!ordered) errors.lease = "The lowest, average and highest don't line up.";
    else lease = { avg, high: high || null, low: low || null };
  }
  if (!bad && total < 1 && !anyLease) {
    errors.amounts = "Enter at least one amount from your bill, or your lease figures.";
  }

  if (raw.consent !== "on") {
    errors.consent = "Please confirm you're sharing amounts only.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, spam: false, errors };
  // Only counts as a photo when there are bill amounts to go with it.
  const photo =
    raw.source === "photo" && total >= 1
      ? {
          buildingSeen: raw.buildingSeen === "yes",
          monthSeen: raw.monthSeen === "yes",
          linesAddUp:
            raw.linesAddUp === "yes" ? true : raw.linesAddUp === "no" ? false : null,
        }
      : null;
  return {
    ok: true,
    value: { buildingId, billMonth, bedrooms, amounts, lease, photo },
  };
}
