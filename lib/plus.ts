// Honest Rent Plus passes: fixed length, paid once, no auto-renew. Week is for renters who need no
// roommate; Month and Season add roommates and differ only in length.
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
    bestFor: "You're close to choosing and need drive times, not a roommate.",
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

/** What a pass lets someone do. The same limits are checked on the server. */
export type Rights = { places: number; report: number; roommates: boolean };

export const NO_RIGHTS: Rights = { places: 0, report: 0, roommates: false };
const ALL_RIGHTS: Rights = { places: 5, report: 6, roommates: true };

const RIGHTS: Record<PassId, Rights> = {
  week: { places: 2, report: 3, roommates: false },
  month: ALL_RIGHTS,
  season: ALL_RIGHTS,
};

/** Old passes keep everything until they end. Unknown names give nothing. */
export function rightsOfPass(id: string): Rights {
  if (isPassId(id)) return RIGHTS[id];
  return OLD_PASS_NAMES.has(id) ? ALL_RIGHTS : NO_RIGHTS;
}

type Cell = string | boolean;

/** What is free and what each pass adds. One list for the passes page and the checkout. */
export const FEATURES: { label: string; free: Cell; passes: Record<PassId, Cell> }[] = [
  ...[
    "Search by real monthly cost, with every published fee",
    "Approval fit and the documents to bring",
    "Building pages, move-in cash, maps and nearby places",
    "Drive times to UT Dallas",
    "Save and compare on this device",
    "Roommate profile, answering introductions and chat",
    "Sharing a real bill",
  ].map((label) => ({
    label,
    free: true,
    passes: { week: true, month: true, season: true },
  })),
  {
    label: "Drive times to places you add",
    free: false,
    passes: {
      week: `${RIGHTS.week.places} places`,
      month: `${RIGHTS.month.places} places`,
      season: `${RIGHTS.season.places} places`,
    },
  },
  {
    label: "Printable shortlist report",
    free: false,
    passes: {
      week: `${RIGHTS.week.report} homes`,
      month: `${RIGHTS.month.report} homes`,
      season: `${RIGHTS.season.report} homes`,
    },
  },
  {
    label: "See your roommate matches and how well you fit",
    free: false,
    passes: { week: false, month: true, season: true },
  },
  {
    label: "Ask for roommate introductions",
    free: false,
    passes: { week: false, month: true, season: true },
  },
];

/** The paid lines a pass includes, in words: "Drive times to places you add: 5 places". */
export function passIncludes(id: PassId): string[] {
  return FEATURES.filter((f) => f.free !== true && f.passes[id] !== false).map((f) =>
    f.passes[id] === true ? f.label : `${f.label}: ${f.passes[id]}`,
  );
}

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

/**
 * When a new pass would run. It starts when the last one ends, so buying early never wastes days.
 * Moving up from a Week pass is different: Month and Season start now, because they add roommates,
 * and the Week days that were left are added to the end. buy_demo_pass() does the same.
 */
export function nextPassWindow(
  rows: PassRow[],
  pass: PassId,
  now = new Date(),
): { start: Date; end: Date } {
  const left = rows.filter((r) => new Date(r.ends_at) > now);
  const last = activeUntil(left, now) ?? now;
  const days = passById(pass).days * 86_400_000;
  const movingUp =
    rightsOfPass(pass).roommates && !left.some((r) => rightsOfPass(r.pass).roommates);
  return {
    start: movingUp ? now : last,
    end: new Date(last.getTime() + days),
  };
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

/** Everything the passes running right now allow, added together. */
export function rightsOf(rows: PassRow[], now = new Date()): Rights {
  return rows
    .filter((r) => new Date(r.starts_at) <= now && new Date(r.ends_at) > now)
    .map((r) => rightsOfPass(r.pass))
    .reduce(
      (a, b) => ({
        places: Math.max(a.places, b.places),
        report: Math.max(a.report, b.report),
        roommates: a.roommates || b.roommates,
      }),
      NO_RIGHTS,
    );
}
