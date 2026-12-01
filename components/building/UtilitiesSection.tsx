import { bedroomLabel, formatDate, formatUsd } from "@/lib/format";
import type { Building, UtilityBilling } from "@/lib/types";
import { SOURCE_LABELS, utilitiesFor } from "@/lib/utilities";
import { billsByUsage } from "@/lib/charges";
import { ButtonLink } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { Tip } from "../ui/Tip";

const BILLING_TEXT: Record<UtilityBilling, string> = {
  submetered:
    "Water and sewer are metered for each apartment and billed by the building.",
  allocated:
    "Water and sewer are split between apartments by a formula (not your own meter), then billed by the building.",
  included: "Water, sewer and trash are included in rent.",
  direct: "You set up and pay utility providers yourself.",
  unknown: "We haven't confirmed how this building bills utilities yet.",
};

/** What the building bills each month on top of rent, with ranges and sources. */
export function UtilitiesSection({ building }: { building: Building }) {
  const billing = building.utility_billing ?? "unknown";
  const sizes = [...new Set(building.floor_plans.map((p) => p.bedrooms))].sort();
  const items = building.building_utility_items ?? [];

  return (
    <div className="space-y-4">
      <p className="text-sm">
        {billing === "unknown" && billsByUsage(building)
          ? "The building says some utilities are billed on top of rent. It doesn't say how they are metered or split, so ask."
          : BILLING_TEXT[billing]}
      </p>

      {billing !== "included" && (
        <ul className="divide-y divide-border rounded-md border border-border">
          {sizes.map((bedrooms) => {
            const u = utilitiesFor(building, bedrooms);
            return (
              <li key={bedrooms} className="flex items-start justify-between gap-4 p-3.5">
                <div>
                  <p className="font-semibold">{bedroomLabel(bedrooms)}</p>
                  <p className="mt-0.5 text-xs text-text-muted">
                    {u.known ? (
                      <>
                        {SOURCE_LABELS[u.source]}
                        {u.reportCount
                          ? ` (${u.reportCount} renters, ${u.photoCount ?? 0} read from a bill photo)`
                          : ""}
                        {u.asOf ? ` · ${formatDate(u.asOf)}` : ""}
                      </>
                    ) : (
                      SOURCE_LABELS[u.source]
                    )}
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  {u.known ? (
                    <>
                      <p className="text-lg font-bold">~{formatUsd(u.avg)}/mo</p>
                      {u.low !== u.high && (
                        <p className="text-xs text-text-muted">
                          usually {formatUsd(u.low)}–{formatUsd(u.high)}
                        </p>
                      )}
                    </>
                  ) : (
                    <Badge>Not known yet</Badge>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {items.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-semibold text-text-muted">
            On the monthly bill
          </p>
          <dl className="space-y-1.5 text-sm">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between gap-3">
                <dt className="text-text-muted">{item.name}</dt>
                <dd className="tabular-nums">
                  {item.typical_usd != null
                    ? `about ${formatUsd(item.typical_usd)}`
                    : "varies"}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {building.electricity_note && (
        <p className="text-sm text-text-muted">
          <strong className="font-semibold text-text">Electricity:</strong>{" "}
          {building.electricity_note}
        </p>
      )}

      <Tip summary="How to check these numbers yourself">
        <p>
          In Texas, when a building bills water and sewer by meter or by formula, the
          lease must state last year&apos;s average, highest and lowest monthly bill for
          all apartments (Public Utility Commission rule 24.279). Ask to see it before you
          sign.
        </p>
      </Tip>

      <div className="rounded-md border border-border p-4">
        <p className="text-sm">
          <strong className="font-semibold">Live here?</strong> Share last month&apos;s
          charges, or the three figures in your lease. Your phone can read the bill; only
          the amounts are sent.
        </p>
        <ButtonLink
          href={`/share-bill?building=${building.id}`}
          variant="secondary"
          className="mt-3"
        >
          Share your charges
        </ButtonLink>
      </div>
    </div>
  );
}
