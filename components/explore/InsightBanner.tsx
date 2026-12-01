import type { Insight } from "@/lib/explore";
import { formatUsd } from "@/lib/format";

/** Three headline numbers that show why base rent is not the whole price. */
export function InsightBanner({ insight }: { insight: Insight }) {
  const gap = insight.biggestGap;
  return (
    <section
      aria-label="What base rent leaves out"
      className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4"
    >
      <Stat
        label="Required fees add"
        value={`+${formatUsd(insight.avgFees)}/mo`}
        note="on average, on top of base rent"
        tone="warning"
      />
      <Stat
        label="Utilities billed add"
        value={
          insight.avgUtilities > 0
            ? `+${formatUsd(insight.avgUtilities)}/mo`
            : "Not known"
        }
        note="average of the buildings that publish it"
        tone={insight.avgUtilities > 0 ? "warning" : "neutral"}
      />
      <Stat
        label="Move-in deals take off"
        value={`−${formatUsd(insight.avgDeals)}/mo`}
        note="on average, spread over the lease"
        tone="success"
      />
      <Stat
        label="Biggest gap from base rent"
        value={
          gap ? `${gap.gap > 0 ? "+" : "−"}${formatUsd(Math.abs(gap.gap))}/mo` : "None"
        }
        note={gap ? gap.name : "Every total matches its base rent"}
        tone="neutral"
      />
    </section>
  );
}

const TONES = {
  neutral: "text-text",
  warning: "text-warning-text",
  success: "text-success-text",
  info: "text-info-text",
} as const;

function Stat({
  label,
  value,
  note,
  tone,
}: {
  label: string;
  value: string;
  note: string;
  tone: keyof typeof TONES;
}) {
  return (
    <div className="min-w-0 rounded-md border border-border bg-surface p-3 shadow-card sm:p-4">
      <p className="text-xs leading-tight font-semibold text-text-muted">{label}</p>
      <p className={`figure mt-1 text-base font-medium sm:text-2xl ${TONES[tone]}`}>
        {value}
      </p>
      <p className="mt-0.5 hidden truncate text-xs text-text-muted sm:block">{note}</p>
    </div>
  );
}
