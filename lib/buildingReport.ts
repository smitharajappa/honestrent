// Checks the leasing office's "tell us your fees" form on the server.

import { parseAmount } from "./billReport";
import { isUuid } from "./lead";

export const MAX_FEES = 8;
export const ANSWERS = ["yes", "no", "ask"] as const;
export type Answer = (typeof ANSWERS)[number];

export const RULE_QUESTIONS = [
  { key: "noSsn", label: "Do you accept applicants with no SSN?" },
  { key: "itin", label: "Do you accept an ITIN?" },
  { key: "guarantor", label: "Do you accept a guarantor or guarantor company?" },
  { key: "intlCredit", label: "Do you accept an international credit report?" },
] as const;
export type RuleKey = (typeof RULE_QUESTIONS)[number]["key"];

export type BuildingReport = {
  buildingId: string;
  email: string;
  fees: { name: string; usd: number }[];
  applicationFee: number | null;
  adminFee: number | null;
  deposit: number | null;
  incomeMultiple: number | null;
  rules: Record<RuleKey, Answer>;
  water: { avg: number | null; high: number | null; low: number | null };
  documents: string;
};

export type ReportErrors = Partial<
  Record<
    "building" | "email" | "fees" | "amounts" | "rules" | "water" | "consent" | "form",
    string
  >
>;
export type ReportValidation =
  | { ok: true; value: BuildingReport }
  | { ok: false; spam: true }
  | { ok: false; spam: false; errors: ReportErrors };

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const text = (raw: Record<string, unknown>, key: string) =>
  typeof raw[key] === "string" ? (raw[key] as string).trim() : "";

/** Blank means "not given" (null), which is never the same as $0. */
function optional(raw: Record<string, unknown>, key: string): number | null {
  const t = text(raw, key);
  return t === "" ? null : parseAmount(t);
}

export function validateBuildingReport(raw: Record<string, unknown>): ReportValidation {
  if (text(raw, "hr_trap") !== "") return { ok: false, spam: true };
  const errors: ReportErrors = {};

  const buildingId = text(raw, "buildingId");
  if (!isUuid(buildingId)) errors.building = "Choose your building.";

  const email = text(raw, "email").toLowerCase();
  if (email.length > 254 || !EMAIL.test(email))
    errors.email = "Enter your work email, so we can check this with you.";

  const fees: { name: string; usd: number }[] = [];
  for (let i = 0; i < MAX_FEES; i++) {
    const name = text(raw, `feeName${i}`);
    const amount = text(raw, `feeUsd${i}`);
    if (name === "" && amount === "") continue;
    const usd = parseAmount(amount);
    if (
      name === "" ||
      name.length > 60 ||
      amount === "" ||
      Number.isNaN(usd) ||
      usd > 1000
    )
      errors.fees = "Give each fee a name and a monthly amount, up to $1,000.";
    else fees.push({ name, usd });
  }

  const applicationFee = optional(raw, "applicationFee");
  const adminFee = optional(raw, "adminFee");
  const deposit = optional(raw, "deposit");
  const incomeMultiple = optional(raw, "incomeMultiple");
  const bad = (n: number | null, max: number) =>
    n !== null && (Number.isNaN(n) || n > max);
  if (bad(applicationFee, 5000) || bad(adminFee, 5000) || bad(deposit, 20000))
    errors.amounts = "Enter amounts in dollars, or leave them blank.";
  else if (
    incomeMultiple !== null &&
    (Number.isNaN(incomeMultiple) || incomeMultiple < 1 || incomeMultiple > 10)
  )
    errors.amounts =
      "Income is usually 2 to 3 times the rent. Enter 1 to 10, or leave it blank.";

  const rules = {} as Record<RuleKey, Answer>;
  for (const q of RULE_QUESTIONS) {
    const a = text(raw, q.key) as Answer;
    if (!ANSWERS.includes(a))
      errors.rules = "Answer each question. Choose “Ask us” if it depends.";
    rules[q.key] = a;
  }

  const water = {
    avg: optional(raw, "waterAvg"),
    high: optional(raw, "waterHigh"),
    low: optional(raw, "waterLow"),
  };
  const given = Object.values(water).filter((n) => n !== null);
  if (given.some((n) => bad(n, 1000)))
    errors.water = "Enter amounts in dollars, or leave them blank.";
  else if (
    (water.avg !== null && water.high !== null && water.high < water.avg) ||
    (water.avg !== null && water.low !== null && water.low > water.avg) ||
    (water.high !== null && water.low !== null && water.low > water.high)
  )
    errors.water = "The lowest, average and highest don't line up.";

  if (raw.consent !== "on")
    errors.consent = "Please confirm you work here and may share this.";

  if (Object.keys(errors).length > 0) return { ok: false, spam: false, errors };
  return {
    ok: true,
    value: {
      buildingId,
      email,
      fees,
      applicationFee,
      adminFee,
      deposit,
      incomeMultiple,
      rules,
      water,
      documents: text(raw, "documents").slice(0, 500),
    },
  };
}
