// Turns the words read from a bill photo into amounts the renter can check. Pure text in, numbers
// out: the photo itself never leaves the renter's device (see components/bill/BillPhoto.tsx).

import { BILL_ITEMS, type BillItemKey } from "./billReport";

export type BillRead = {
  /** Amounts found, added up per kind of charge. Only kinds that were found. */
  amounts: Partial<Record<BillItemKey, number>>;
  /** The total printed on the bill, if we found one. */
  printedTotal: number | null;
  /** Do all the lines we read add up to the printed total? Null when we can't tell. */
  linesAddUp: boolean | null;
  /** Does the building's name appear? */
  buildingSeen: boolean;
  /** YYYY-MM-01 months that appear on the bill, most mentioned first. */
  months: string[];
};

// First match wins, so the more particular words come first.
const KINDS: [BillItemKey, RegExp][] = [
  [
    "admin",
    /\b(admin\w*|billing|service|processing|convergent|conservice|ycs)\b.*\b(fee|charge)s?\b|\b(utility|water|sewer|trash)\s+(admin\w*|billing)\b/i,
  ],
  ["drainage", /\b(drainage|storm ?water)\b/i],
  ["sewer", /\b(sewer|sewage|waste ?water)\b/i],
  ["trash", /\b(trash|garbage|refuse|solid waste|valet)\b/i],
  ["water", /\bwater\b/i],
  ["other", /\b(gas|electric\w*|pest)\b/i],
];

const MONEY = /\(?-?\$?\s?(\d{1,3}(?:,\d{3})+|\d+)\.(\d{2})\)?-?(?!\d|%)/g;
const TOTAL = /\b(total|amount due|balance due|new balance|total due)\b/i;
// Lines that repeat or carry over money, so they are not part of this month's sum.
const NOT_A_CHARGE =
  /\b(previous|prior|past due|last payment|payment received|payments?|credit|balance forward|subtotal|sub-total|average)\b/i;
// A price for one unit ("$4.50 per 1,000 gallons") is not a charge, unless an amount follows it.
const UNIT_PRICE = /\$?\d+\.\d{2}\s*(?:per\b|\/)\s*(?!.*\d\.\d{2}(?!\d))/i;

/** The last dollar amount on a line, or null. Amounts in brackets or with a minus are credits. */
export function lastAmount(line: string): number | null {
  const found = [...line.matchAll(MONEY)];
  const m = found[found.length - 1];
  if (!m) return null;
  const value = Number(`${m[1].replace(/,/g, "")}.${m[2]}`);
  return /^\(|-/.test(m[0]) ? -value : value;
}

const MONTH_NAMES = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");

function monthsIn(text: string): string[] {
  const counts = new Map<string, number>();
  const add = (y: number, m: number) => {
    if (m < 1 || m > 12 || y < 2020 || y > 2100) return;
    const key = `${y}-${String(m).padStart(2, "0")}-01`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  };
  // 08/01/2026, 8-1-26 or 08/2026. A bare 08/25 could be a day, so it doesn't count.
  for (const m of text.matchAll(/\b(\d{1,2})[/-]\d{1,2}[/-](20\d{2}|\d{2})\b/g))
    add(m[2].length === 2 ? 2000 + Number(m[2]) : Number(m[2]), Number(m[1]));
  for (const m of text.matchAll(/(?<![\d/-])(\d{1,2})[/-](20\d{2})\b/g))
    add(Number(m[2]), Number(m[1]));
  for (const m of text.matchAll(/\b(20\d{2})-(\d{2})(?:-\d{2})?\b/g))
    add(Number(m[1]), Number(m[2]));
  for (const m of text.matchAll(
    /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(?:\d{1,2},?\s+)?(20\d{2})\b/gi,
  ))
    add(Number(m[2]), MONTH_NAMES.indexOf(m[1].toLowerCase()) + 1);
  return [...counts]
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? 1 : -1))
    .map((x) => x[0]);
}

const plain = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const FILLER = new Set(["the", "at", "on", "apartments", "apartment", "homes", "of"]);

/** Every real word of the building's name appears on the bill. */
export function seesBuilding(text: string, name: string): boolean {
  const words = new Set(plain(text).split(" "));
  const needed = plain(name)
    .split(" ")
    .filter((w) => w && !FILLER.has(w));
  return needed.length > 0 && needed.every((w) => words.has(w));
}

/** The one building named on the bill, or null when none or several are. */
export function pickBuilding<T extends { name: string }>(
  text: string,
  buildings: T[],
): T | null {
  const named = buildings.filter((b) => seesBuilding(text, b.name));
  return named.length === 1 ? named[0] : null;
}

export function readBill(text: string, buildingName: string): BillRead {
  const amounts: Partial<Record<BillItemKey, number>> = {};
  let sum = 0;
  let lines = 0;
  let printedTotal: number | null = null;

  for (const line of text.split(/\r?\n/)) {
    const value = lastAmount(line);
    if (value === null) continue;
    if (TOTAL.test(line) && !NOT_A_CHARGE.test(line)) {
      // Bills print several totals; the largest is the one to pay.
      printedTotal = Math.max(printedTotal ?? 0, value);
      continue;
    }
    if (NOT_A_CHARGE.test(line) || UNIT_PRICE.test(line)) continue;
    sum += value;
    lines += 1;
    const kind = KINDS.find(([, re]) => re.test(line))?.[0];
    if (kind && value > 0)
      amounts[kind] = Math.round(((amounts[kind] ?? 0) + value) * 100) / 100;
  }

  return {
    amounts,
    printedTotal,
    linesAddUp:
      printedTotal === null || lines < 2 ? null : Math.abs(sum - printedTotal) < 0.05,
    buildingSeen: seesBuilding(text, buildingName),
    months: monthsIn(text),
  };
}

/** What the renter sees after a photo is read: one line per check, with what it means. */
export function readChecks(
  read: BillRead,
  month: string,
  hasBuilding = true,
): { label: string; ok: boolean | null }[] {
  return [
    {
      label: "The building's name is on the bill",
      ok: hasBuilding ? read.buildingSeen : null,
    },
    {
      label: "The month you chose is on the bill",
      ok: month ? read.months.includes(month) : null,
    },
    { label: "The lines add up to the printed total", ok: read.linesAddUp },
  ];
}

export const foundAny = (read: BillRead) =>
  BILL_ITEMS.some((i) => (read.amounts[i.key] ?? 0) > 0);
