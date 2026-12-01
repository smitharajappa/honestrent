import { chargeGroups } from "@/lib/charges";
import { formatDate, formatUsd } from "@/lib/format";
import type { Building } from "@/lib/types";

/** Every charge the building publishes, grouped by when you pay it, like an itemised bill. */
export function EveryCharge({ building }: { building: Building }) {
  const totalFees = building.building_fees.reduce((sum, f) => sum + f.monthly_usd, 0);
  return (
    <div className="space-y-6 text-sm">
      {chargeGroups(building).map((group) => (
        <div key={group.id}>
          <h3 className="text-base font-bold">{group.title}</h3>
          {group.lines.length === 0 ? (
            <p className="mt-1.5 text-text-muted">{group.empty}</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {group.lines.map((line) => (
                <li key={line.name} className="flex items-baseline gap-2">
                  <span className="min-w-0">{line.name}</span>
                  <span aria-hidden="true" className="leader" />
                  <span
                    className={`figure max-w-[55%] text-right ${line.known ? "font-medium" : "text-text-muted"}`}
                  >
                    {line.amount}
                  </span>
                </li>
              ))}
              {group.id === "required" && (
                <li className="flex items-baseline gap-2 border-t border-dashed border-rule pt-2 font-semibold">
                  <span>Added to rent</span>
                  <span aria-hidden="true" className="leader" />
                  <span className="figure">{formatUsd(totalFees)}/mo</span>
                </li>
              )}
            </ul>
          )}
        </div>
      ))}
      <p className="text-text-muted">
        Read on{" "}
        {building.website ? (
          <a
            href={building.website}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-brand-text underline underline-offset-2"
          >
            the building&apos;s own website
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : (
          "the building's own information"
        )}
        . Last verified {formatDate(building.last_verified)}. Ask for the full list in
        writing before you pay.
      </p>
    </div>
  );
}
