import { formatDate, formatUsd } from "@/lib/format";
import { planHistories, type PriceRow } from "@/lib/priceHistory";

/** Base rents we recorded on different days. One day is not a history, so it says so. */
export function PriceHistory({ rows }: { rows: PriceRow[] }) {
  const histories = planHistories(rows);
  if (histories.length === 0) {
    const first = rows.map((r) => r.recorded_on).sort()[0];
    return (
      <p className="text-sm text-text-muted">
        {first
          ? `Recording since ${formatDate(first)}. A change shows once we have a second price for the same plan.`
          : "No prices recorded yet."}
      </p>
    );
  }
  return (
    <div className="text-sm">
      <ul className="divide-y divide-border">
        {histories.map((h) => (
          <li key={h.plan} className="py-3 first:pt-0">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-semibold">{h.plan}</p>
              <p className="shrink-0 font-medium">
                {h.change === 0
                  ? "No change"
                  : `${h.change > 0 ? "Up" : "Down"} ${formatUsd(Math.abs(h.change))}`}
              </p>
            </div>
            <p className="mt-0.5 text-text-muted tabular-nums">
              {h.points
                .map((p) => `${formatDate(p.day)}: ${formatUsd(p.rent)}`)
                .join(" · ")}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-text-muted">
        The lowest base rent we saw for each plan on those days. Other units and lease
        lengths may differ.
      </p>
    </div>
  );
}
