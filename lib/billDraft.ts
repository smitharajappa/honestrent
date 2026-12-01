// A bill someone filled in before signing in. Kept in this browser for a day so nothing has to be
// typed twice: numbers and check results only, never the photo or its words.

import type { BillRead } from "./billRead";
import { BILL_ITEMS, type BillItemKey } from "./billReport";

export type BillDraft = {
  buildingId: string;
  month: string;
  bedrooms: string;
  amounts: Partial<Record<BillItemKey, string>>;
  lease: Record<string, string>;
  /** What the photo showed, for this building only. */
  read: BillRead | null;
};

export const DRAFT_KEY = "honestrent.billdraft.v1";
const DAY = 86_400_000;

export function packDraft(draft: BillDraft, now = Date.now()): string {
  return JSON.stringify({ ...draft, savedAt: now });
}

const short = (v: unknown) => (typeof v === "string" ? v.slice(0, 40) : "");

/** Null when there is none, it is over a day old, or it isn't ours. */
export function unpackDraft(raw: string | null, now = Date.now()): BillDraft | null {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw);
    if (typeof d?.savedAt !== "number" || now - d.savedAt > DAY || d.savedAt > now)
      return null;
    const amounts: BillDraft["amounts"] = {};
    for (const i of BILL_ITEMS) {
      const v = short(d.amounts?.[i.key]);
      if (v) amounts[i.key] = v;
    }
    const lease: Record<string, string> = {};
    for (const k of ["leaseAvg", "leaseHigh", "leaseLow"]) {
      const v = short(d.lease?.[k]);
      if (v) lease[k] = v;
    }
    const r = d.read;
    const read: BillRead | null =
      r && typeof r === "object" && Array.isArray(r.months)
        ? {
            amounts: Object.fromEntries(
              BILL_ITEMS.flatMap((i) =>
                Number.isFinite(r.amounts?.[i.key]) ? [[i.key, r.amounts[i.key]]] : [],
              ),
            ),
            printedTotal: Number.isFinite(r.printedTotal) ? r.printedTotal : null,
            linesAddUp: typeof r.linesAddUp === "boolean" ? r.linesAddUp : null,
            buildingSeen: r.buildingSeen === true,
            months: r.months.filter((m: unknown) => typeof m === "string").slice(0, 12),
          }
        : null;
    return {
      buildingId: short(d.buildingId),
      month: short(d.month),
      bedrooms: short(d.bedrooms),
      amounts,
      lease,
      read,
    };
  } catch {
    return null;
  }
}
