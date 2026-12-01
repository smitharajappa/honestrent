"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { CountUp } from "../motion/CountUp";

// One renter's real August 2026 charges (research/ledger-example-2026.md), shared with
// permission. Amounts only: no name, building or unit. One bill, not a sample.
const RENT = 1747;
const ROWS = [
  { label: "Fixed fees (valet trash, pest, package, common area)", amount: 43 },
  { label: "Water", amount: 68.43 },
  { label: "Sewer", amount: 65.45 },
  { label: "Trash, billed again as a utility", amount: 82.12 },
  { label: "Drainage and utility billing fees", amount: 15.08 },
] as const;
const REAL = RENT + ROWS.reduce((sum, r) => sum + r.amount, 0);
const GAP = REAL - RENT;
const cents = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

/**
 * The home page's one big idea in a card: the rent, then each thing billed on top of it, then
 * what was really charged. It plays once as it scrolls into view, and can be replayed.
 */
export function CostReveal({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const [round, setRound] = useState(0);
  const [done, setDone] = useState(false);

  return (
    <motion.section
      aria-label="One real monthly bill: rent compared with everything charged that month"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
      className={`relative self-start rounded-md border border-border bg-surface px-5 pt-5 sm:px-6 sm:pt-6 ${className ?? ""}`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-dashed border-rule pb-3">
        <h3 className="text-base font-bold">One real Dallas bill</h3>
        <span className="text-xs text-text-muted">August 2026</span>
      </div>

      <div className="mt-4 flex items-baseline gap-2 text-sm">
        <span className="text-text-muted">Rent</span>
        <span aria-hidden="true" className="leader" />
        <span className="figure text-base font-medium">{cents(RENT)}</span>
      </div>

      <motion.ul
        key={round}
        initial={reduce ? false : "hidden"}
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.42, delayChildren: 0.3 } } }}
        onAnimationComplete={() => setDone(true)}
        className="mt-2 space-y-2 text-sm"
      >
        {ROWS.map((r) => (
          <motion.li
            key={r.label}
            variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
            transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
            className="flex items-baseline gap-2"
          >
            {/* Highlighter only on charges on top of rent. */}
            <span className="min-w-0">
              <span className="marker">{r.label}</span>
            </span>
            <span aria-hidden="true" className="leader" />
            <span className="figure text-base font-medium">+{cents(r.amount)}</span>
          </motion.li>
        ))}
      </motion.ul>

      <div className="mt-4 border-t-2 border-dashed border-rule pt-4 pb-5">
        <div className="flex items-baseline gap-2">
          <span className="font-semibold">Charged that month</span>
          <span aria-hidden="true" className="leader" />
          <span className="figure text-3xl font-bold">
            <CountUp key={round} from={RENT} to={REAL} go={done} />
          </span>
        </div>
        <p className="mt-3 text-sm text-text-muted">
          <strong className="font-semibold text-text">{cents(GAP)} on top of rent</strong>{" "}
          in one month. One renter&apos;s bill, shared anonymously with permission. Yours
          will differ: these charges change every month.
        </p>
        <button
          type="button"
          onClick={() => {
            setDone(false);
            setRound((n) => n + 1);
          }}
          className="mt-2 min-h-11 text-sm font-semibold text-brand-text underline underline-offset-2"
        >
          Show again
        </button>
      </div>
    </motion.section>
  );
}
