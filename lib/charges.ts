// Every charge a building publishes, grouped by when a renter pays it. Anything the building
// doesn't publish says so: unknown is never shown as $0.

import { formatUsd } from "./format";
import type { Building, Charge } from "./types";

export const NOT_PUBLISHED = "Not published: ask";

export type ChargeLine = { name: string; amount: string; known: boolean };
export type ChargeGroup = {
  id: "required" | "usage" | "once" | "optional";
  title: string;
  lines: ChargeLine[];
  /** Shown instead of lines when the building publishes nothing in this group. */
  empty: string;
};

const fromCharge = (c: Charge): ChargeLine => ({
  name: c.name,
  amount: c.amount,
  known: !/not published/i.test(c.amount),
});

/** Application fee, admin fee and deposit: always listed, so a missing one is visible. */
function oneTime(name: string, usd: number | null | undefined): ChargeLine {
  return usd == null
    ? { name, amount: NOT_PUBLISHED, known: false }
    : { name, amount: formatUsd(usd), known: true };
}

export function chargeGroups(building: Building): ChargeGroup[] {
  const charges = building.charges ?? [];
  const of = (when: Charge["when"]) =>
    charges.filter((c) => c.when === when).map(fromCharge);
  return [
    {
      id: "required",
      title: "Every month, required",
      lines: building.building_fees.map((f) => ({
        name: f.name,
        amount: `${formatUsd(f.monthly_usd)}/mo`,
        known: true,
      })),
      empty: "The building doesn't publish its required monthly fees. Ask for the list.",
    },
    {
      id: "usage",
      title: "Every month, changes or depends on you",
      lines: of("usage"),
      empty:
        "The building doesn't publish which utilities it bills. Ask about water, sewer, trash and billing fees.",
    },
    {
      id: "once",
      title: "Once, when you apply or move in",
      lines: [
        oneTime("Application fee (each adult)", building.application_fee_usd),
        oneTime("Admin fee", building.admin_fee_usd),
        oneTime("Deposit", building.deposit_usd),
        ...of("once"),
      ],
      empty: "",
    },
    {
      id: "optional",
      title: "Only if it applies to you",
      lines: of("optional"),
      empty: "No optional charges published.",
    },
  ];
}

/** True when the building says it bills utilities by use, even if it gives no amounts. */
export function billsByUsage(building: Building): boolean {
  return (building.charges ?? []).some(
    (c) => c.when === "usage" && /water|sewer|electric|usage|variable/i.test(c.name),
  );
}
