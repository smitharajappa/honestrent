// The shortlist report: what to take to a tour, for the buildings someone picked.

import type { ShortlistItem } from "./shortlist";
import type { MoveInCash } from "./moveIn";

export const MAX_REPORT = 6;

/** The buildings to print: the compare picks first, then saved ones, without repeats. */
export function reportIds(compare: string[], saved: string[]): string[] {
  return [...new Set([...compare, ...saved])].slice(0, MAX_REPORT);
}

/** Questions to ask this building, from what it hasn't published. Most useful first. */
export function questionsFor(item: ShortlistItem, cash: MoveInCash): string[] {
  const { building: b, utilities } = item;
  const out: string[] = [];
  if (!b.approval_known)
    out.push(
      "Do you accept renters with no SSN or US credit? Is a passport, ITIN, guarantor or international credit report enough?",
    );
  if ((b.documents_required ?? []).length === 0)
    out.push("Which documents do you need before I pay an application fee?");
  if (cash.missing.length > 0)
    out.push(`How much is the ${cash.missing.join(", the ")}?`);
  if (b.building_fees.length === 0)
    out.push("Which monthly fees are required on top of rent?");
  if (!utilities.known)
    out.push(
      "What were last year's average, highest and lowest monthly water and sewer bills? (If you bill them by meter or formula, Texas rules require the lease to state this.)",
    );
  out.push("Is every charge on this page still correct today? May I have it in writing?");
  return out;
}
