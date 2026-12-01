import { billSplit } from "@/lib/billSplit";
import type { CostBreakdown } from "@/lib/cost";
import { formatUsd } from "@/lib/format";
import type { Building } from "@/lib/types";
import type { UtilityView } from "@/lib/utilities";
import { cn } from "./ui/cn";

/**
 * A building's monthly bill, line by line, like the real bill on the home page. Charges on top of
 * base rent get the highlighter. "Not published" lines are listed and never added as $0.
 */
export function BillSplit({
  building,
  cost,
  utilities,
  large = false,
  className,
}: {
  building: Building;
  cost: CostBreakdown;
  utilities: UtilityView;
  large?: boolean;
  className?: string;
}) {
  const split = billSplit(building, cost, utilities);
  return (
    <div className={cn("text-sm", className)}>
      <ul aria-label="Monthly bill, line by line" className="space-y-2">
        {split.lines.map((l) => (
          <li key={l.label} className="flex items-baseline gap-2">
            <span className="min-w-0">
              <span className={l.kind === "add" ? "marker" : "text-text-muted"}>
                {l.label}
              </span>
            </span>
            <span aria-hidden="true" className="leader" />
            {l.usd === null ? (
              <span className="max-w-[50%] shrink-0 text-right text-text-muted">
                {l.text ?? "Not published"}
              </span>
            ) : (
              <span
                className={cn(
                  "figure shrink-0 font-medium",
                  large && "text-base",
                  l.kind === "deal" && "text-success-text",
                )}
              >
                {l.kind === "base" ? "" : l.usd < 0 ? "−" : "+"}
                {formatUsd(Math.abs(l.usd))}
              </span>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-3 flex items-baseline gap-2 border-t-2 border-dashed border-rule pt-3 font-semibold">
        <span>{split.complete ? "Monthly total" : "Published charges so far"}</span>
        <span aria-hidden="true" className="leader" />
        <span className={cn("figure shrink-0", large && "text-3xl font-bold")}>
          {split.estimate ? "~" : ""}
          {formatUsd(split.total)}
        </span>
      </p>
      {split.outside.length > 0 && (
        <p className="mt-2 text-text-muted">
          Paid on top, not in this total:{" "}
          {split.outside.map((o) => `${o.label.toLowerCase()} (${o.amount})`).join(", ")}.
        </p>
      )}
    </div>
  );
}
