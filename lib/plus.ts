// Honest Rent Plus passes: fixed length, paid once, no auto-renew. Every pass has the same
// features, so the only choice is how long.
// Prices are planned. Nothing is charged until payments are switched on.
// Why these prices: docs/payments-demo.md.

export type PassId = "week" | "month" | "season";

export type Pass = {
  id: PassId;
  name: string;
  days: number;
  /** Price in cents. */
  cents: number;
  /** Our suggestion. Never "Most popular": we have no sales to say that. */
  recommended?: boolean;
  /** Who this length is for, shown on the card. */
  bestFor: string;
};

// The id is stored with each purchase, so it never changes.
export const PASSES: Pass[] = [
  {
    id: "week",
    name: "Week",
    days: 7,
    cents: 699,
    bestFor: "You're close to choosing and want to check drive times or one last match.",
  },
  {
    id: "month",
    name: "Month",
    days: 30,
    cents: 1499,
    recommended: true,
    bestFor: "You're searching now: compare, find a roommate and apply.",
  },
  {
    id: "season",
    name: "Season",
    days: 90,
    cents: 2499,
    bestFor: "You're planning from abroad and arrive in a few weeks or months.",
  },
];

export const DEFAULT_PASS: PassId = "month";

/** Passes we no longer sell. People who have one keep it, with every feature, until it ends. */
const OLD_PASS_NAMES = new Map(
  Object.entries({
    browse: "1-Week",
    tour: "2-Week",
    apply: "3-Week",
    move_in: "4-Week",
  }),
);

/** What every pass adds, and what is free. One list for the passes page and the checkout. */
export const FEATURES: { label: string; free: boolean }[] = [
  { label: "Search by real monthly cost, with every published fee", free: true },
  { label: "Approval fit and the documents to bring", free: true },
  { label: "Building pages, move-in cash, maps and nearby places", free: true },
  { label: "Drive times to UT Dallas", free: true },
  { label: "Save and compare on this device", free: true },
  { label: "Roommate profile, answering introductions and chat", free: true },
  { label: "Drive times to up to 5 places you add", free: false },
  { label: "See your roommate matches and how well you fit", free: false },
  { label: "Ask for roommate introductions", free: false },
  { label: "Printable shortlist report for your tours", free: false },
];

/** Is this a pass on sale now? */
export function isPassId(value: unknown): value is PassId {
  return PASSES.some((p) => p.id === value);
}

export function dollars(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function perDayCents(p: Pass): number {
  return Math.round(p.cents / p.days);
}

/** How much less a day costs than with the next shorter pass. Null for the shortest. */
export function savingVsShorter(p: Pass): { percent: number; than: string } | null {
  const shorter = PASSES[PASSES.findIndex((x) => x.id === p.id) - 1];
  if (!shorter) return null;
  const percent = Math.round(
    (1 - p.cents / p.days / (shorter.cents / shorter.days)) * 100,
  );
  return { percent, than: shorter.name };
}

/** The latest end of any pass that is still running, or null. Passes stack: see addDays. */
export function activeUntil(
  passes: { ends_at: string }[],
  now = new Date(),
): Date | null {
  let latest: Date | null = null;
  for (const p of passes) {
    const end = new Date(p.ends_at);
    if (end > now && (!latest || end > latest)) latest = end;
  }
  return latest;
}

/** A new pass starts when the current one ends, so buying early never wastes days. */
export function nextPassWindow(
  current: Date | null,
  days: number,
  now = new Date(),
): { start: Date; end: Date } {
  const start = current && current > now ? current : now;
  return { start, end: new Date(start.getTime() + days * 86_400_000) };
}

// ---- what someone has ---------------------------------------------------------------------

export function passById(id: PassId): Pass {
  return PASSES.find((p) => p.id === id)!;
}

/** The name to show for any pass someone may have, including ones we no longer sell. */
export function passName(id: string): string | null {
  return isPassId(id) ? passById(id).name : (OLD_PASS_NAMES.get(id) ?? null);
}

export type PassRow = { pass: string; starts_at: string; ends_at: string };

export type CurrentPass = { id: string; name: string; endsAt: string; daysLeft: number };

export function daysLeft(end: Date, now = new Date()): number {
  return Math.max(0, Math.ceil((end.getTime() - now.getTime()) / 86_400_000));
}

/** The pass running right now (if two overlap, the one that ends last). Null if none. */
export function currentPass(rows: PassRow[], now = new Date()): CurrentPass | null {
  let best: { id: string; name: string; end: Date } | null = null;
  for (const r of rows) {
    const start = new Date(r.starts_at);
    const end = new Date(r.ends_at);
    const name = passName(r.pass);
    if (!name || start > now || end <= now) continue;
    if (!best || end > best.end) best = { id: r.pass, name, end };
  }
  if (!best) return null;
  return {
    id: best.id,
    name: best.name,
    endsAt: best.end.toISOString(),
    daysLeft: daysLeft(best.end, now),
  };
}
