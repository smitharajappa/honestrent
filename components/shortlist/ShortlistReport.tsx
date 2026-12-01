"use client";

import Link from "next/link";
import { isCompleteProfile } from "@/lib/approval";
import { bedroomLabel, formatDate, formatUsd } from "@/lib/format";
import { moveInCash } from "@/lib/moveIn";
import { questionsFor, reportIds } from "@/lib/report";
import { itemsFor, type ShortlistItem } from "@/lib/shortlist";
import type { Building } from "@/lib/types";
import { useApproval } from "../approval/ApprovalContext";
import { FitDisplay } from "../approval/FitBadge";
import { usePlusStatus } from "../auth/usePlusStatus";
import { BillSplit } from "../BillSplit";
import { Badge } from "../ui/Badge";
import { Button, ButtonLink } from "../ui/Button";
import { Card } from "../ui/Card";
import { VerifiedNote } from "../VerifiedNote";
import { useShortlist } from "./ShortlistContext";

/** The first of next month: the same date building pages use when none was chosen. */
function nextMonthFirst(today: string): string {
  const [y, m] = today.split("-").map(Number);
  return new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10);
}

/** Everything about each shortlisted building on one printable sheet. Part of every pass. */
export function ShortlistReport({
  buildings,
  today,
}: {
  buildings: Building[];
  today: string;
}) {
  const { saved, compare, ready } = useShortlist();
  const { answers } = useApproval();
  const { status, loading } = usePlusStatus();
  const profile = isCompleteProfile(answers) ? answers : null;

  if (!ready || loading) return <p className="text-text-muted">One moment…</p>;

  const moveIn = nextMonthFirst(today);
  // Plans ready by the move-in date come first; a plan that isn't ready says so.
  const ids = reportIds(compare, saved);
  const signedIn = status?.signedIn === true;
  const limit = status?.signedIn ? status.rights.report : 0;
  const allowed = limit > 0;
  const found = itemsFor(ids, buildings, today, profile, moveIn);
  const items = allowed ? found.slice(0, limit) : found;

  if (items.length === 0 || !allowed) {
    return (
      <Card className="mx-auto max-w-2xl p-6 sm:p-8">
        <h1 className="text-3xl font-bold tracking-tight">Shortlist report</h1>
        <p className="mt-2 text-text-muted">
          One printable sheet per apartment you saved or picked: the full monthly bill,
          cash to move in, documents to bring and the questions to ask that building.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          {items.length === 0 ? (
            <ButtonLink href="/">Save an apartment first</ButtonLink>
          ) : signedIn ? (
            <ButtonLink href="/plus">See passes</ButtonLink>
          ) : (
            <ButtonLink href="/sign-in?next=/report">
              Sign in to see your report
            </ButtonLink>
          )}
        </div>
        {items.length > 0 && (
          <p className="mt-4 text-sm text-text-muted">
            The report is part of every pass. Each fact in it is also free on the building
            pages.
          </p>
        )}
      </Card>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Shortlist report</h1>
          <p className="mt-1 text-text-muted">
            {found.length > items.length
              ? `The first ${items.length} of ${found.length} apartments`
              : `${items.length} ${items.length === 1 ? "apartment" : "apartments"}`}{" "}
            · prepared {formatDate(today)}
          </p>
        </div>
        <Button type="button" className="print:hidden" onClick={() => window.print()}>
          Print or save as PDF
        </Button>
      </div>
      {found.length > items.length && (
        <p className="mt-2 text-sm print:hidden">
          Your pass covers {limit}.{" "}
          {limit < 6 ? (
            <Link
              href="/plus"
              className="font-semibold text-brand-text underline underline-offset-2"
            >
              Month and Season cover 6
            </Link>
          ) : (
            "Remove some from Saved or Compare to choose which are printed."
          )}
        </p>
      )}
      <p className="mt-3 text-sm text-text-muted">
        Each shows its cheapest floor plan for one adult, moving in {formatDate(moveIn)}.
        Prices can change: confirm before you apply.
      </p>
      <ol className="mt-6 space-y-6">
        {items.map((i) => (
          <ReportSheet
            key={i.building.id}
            item={i}
            today={today}
            moveIn={moveIn}
            profile={profile}
          />
        ))}
      </ol>
    </>
  );
}

function ReportSheet({
  item,
  today,
  moveIn,
  profile,
}: {
  item: ShortlistItem;
  today: string;
  moveIn: string;
  profile: Parameters<typeof moveInCash>[0]["profile"];
}) {
  const { building: b, plan } = item;
  const cash = moveInCash({
    building: b,
    plan,
    monthlyTotal: item.estimatedTotal,
    moveIn,
    profile,
    fitLevel: item.fit?.level ?? null,
    adults: 1,
  });
  const docs = b.documents_required ?? [];
  return (
    <Card as="li" className="break-inside-avoid p-5 print:shadow-none">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">{b.name}</h2>
          <p className="text-sm text-text-muted">{b.address}</p>
          <p className="text-sm text-text-muted">
            {plan.name} · {bedroomLabel(plan.bedrooms)} · {plan.lease_months}-month lease
            ·{" "}
            {plan.available_from <= today
              ? "available now"
              : `available ${formatDate(plan.available_from)}`}
          </p>
          {!item.readyByMoveIn && (
            <Badge tone="warning" className="mt-1">
              Not ready by {formatDate(moveIn)}
            </Badge>
          )}
        </div>
        <VerifiedNote lastVerified={b.last_verified} today={today} />
      </div>
      <div className="mt-4 grid gap-6 md:grid-cols-2 print:grid-cols-2">
        <section>
          <h3 className="font-semibold">Monthly bill</h3>
          <BillSplit
            building={b}
            cost={item.cost}
            utilities={item.utilities}
            className="mt-2"
          />
        </section>
        <section>
          <h3 className="font-semibold">Cash to move in</h3>
          <dl className="mt-2 space-y-2 text-sm">
            {cash.lines.map((l) => (
              <div key={l.label} className="flex items-baseline gap-2">
                <dt className="text-text-muted">{l.label}</dt>
                <span aria-hidden="true" className="leader" />
                <dd className="figure font-medium">{formatUsd(l.amount)}</dd>
              </div>
            ))}
            <div className="flex items-baseline gap-2 border-t-2 border-dashed border-rule pt-2 font-semibold">
              <dt>{cash.missing.length > 0 ? "Known so far" : "Estimated total"}</dt>
              <span aria-hidden="true" className="leader" />
              <dd className="figure">{formatUsd(cash.total)}</dd>
            </div>
          </dl>
          {cash.missing.length > 0 && (
            <p className="mt-1 text-sm text-text-muted">
              Not published: {cash.missing.join(", ")}.
            </p>
          )}
        </section>
        <section>
          <h3 className="font-semibold">Approval and documents</h3>
          <div className="mt-2 text-sm">
            {item.fit ? (
              <FitDisplay fit={item.fit} compact />
            ) : (
              <p className="text-text-muted">
                Answer the approval questions on the search page to see your fit.
              </p>
            )}
            {docs.length > 0 ? (
              <ul className="mt-2 space-y-1">
                {docs.map((d) => (
                  <li key={d} className="flex gap-2">
                    <span aria-hidden="true">☐</span> {d}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-text-muted">Documents not confirmed yet: ask.</p>
            )}
          </div>
        </section>
        <section>
          <h3 className="font-semibold">Ask this building</h3>
          <ul className="mt-2 space-y-1.5 text-sm">
            {questionsFor(item, cash).map((q) => (
              <li key={q} className="flex gap-2">
                <span aria-hidden="true">☐</span> {q}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Card>
  );
}
