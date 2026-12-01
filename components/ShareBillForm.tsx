"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { submitBill, type BillState } from "@/app/actions/bill";
import { readChecks, type BillRead } from "@/lib/billRead";
import { BILL_ITEMS, parseAmount, type BillItemKey } from "@/lib/billReport";
import { formatUsd } from "@/lib/format";
import { useAuth } from "./auth/AuthContext";
import { BillPhoto } from "./bill/BillPhoto";
import { Button, ButtonLink } from "./ui/Button";
import { Field } from "./ui/Field";
import { AlertIcon, CheckIcon, LockIcon } from "./ui/icons";
import { Select } from "./ui/Select";

type Props = {
  buildings: { id: string; name: string }[];
  months: { value: string; label: string }[];
  defaultBuildingId?: string;
};

const BEDROOMS = [0, 1, 2, 3, 4].map((n) => ({
  value: String(n),
  label: n === 0 ? "Studio" : `${n} bedroom${n === 1 ? "" : "s"}`,
}));

const LEASE_FIELDS = [
  { id: "leaseAvg", label: "Average" },
  { id: "leaseHigh", label: "Highest" },
  { id: "leaseLow", label: "Lowest" },
];

export function ShareBillForm({ buildings, months, defaultBuildingId }: Props) {
  const [state, action, pending] = useActionState<BillState, FormData>(submitBill, {
    status: "idle",
  });
  const doneRef = useRef<HTMLHeadingElement>(null);
  const { accessToken, ready, available } = useAuth();
  // Kept here, not in the page, so nothing typed is lost when a check fails.
  const [buildingId, setBuildingId] = useState(defaultBuildingId ?? "");
  const [month, setMonth] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [amounts, setAmounts] = useState<Partial<Record<BillItemKey, string>>>({});
  const [lease, setLease] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [read, setRead] = useState<BillRead | null>(null);
  const buildingName = buildings.find((b) => b.id === buildingId)?.name ?? "";

  useEffect(() => {
    if (state.status === "done") doneRef.current?.focus();
  }, [state.status]);

  // A changed amount is no longer "read from a photo", so it is labelled typed in.
  const asRead =
    read !== null &&
    BILL_ITEMS.every(
      (i) => parseAmount(amounts[i.key] ?? "") === (read.amounts[i.key] ?? 0),
    );

  function fillFrom(found: BillRead) {
    setRead(found);
    setAmounts(
      Object.fromEntries(
        BILL_ITEMS.flatMap((i) => {
          const usd = found.amounts[i.key];
          return usd ? [[i.key, usd.toFixed(2)]] : [];
        }),
      ),
    );
    // Pick the month for them when the bill clearly names one we take.
    const named = found.months.find((m) => months.some((x) => x.value === m));
    if (!month && named) setMonth(named);
  }

  if (!ready) return <p className="text-text-muted">One moment…</p>;
  if (!accessToken) {
    return (
      <div>
        <h2 className="text-lg font-bold">Sign in to share a bill</h2>
        <p className="mt-1 max-w-xl text-text-muted">
          We take one bill per person, building and month, so nobody can make up a range
          alone. Your name and email are never shown with it, and who shared is kept apart
          from the amounts.
        </p>
        {available && (
          <ButtonLink
            href={`/sign-in?next=${encodeURIComponent(
              defaultBuildingId
                ? `/share-bill?building=${defaultBuildingId}`
                : "/share-bill",
            )}`}
            className="mt-4"
          >
            Sign in
          </ButtonLink>
        )}
      </div>
    );
  }

  if (state.status === "done") {
    return (
      <div role="status" className="py-6 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-success-soft text-success-text">
          <CheckIcon className="size-6" />
        </span>
        <h2 ref={doneRef} tabIndex={-1} className="mt-4 text-xl font-bold">
          Thank you!
        </h2>
        <p className="mx-auto mt-1 max-w-sm text-sm text-text-muted">
          Once we&apos;ve checked it and at least 3 renters have shared for the same
          building and size, the range shows on Honest Rent.
        </p>
        <ButtonLink href="/" className="mt-5">
          Back to search
        </ButtonLink>
      </div>
    );
  }

  const errors = state.status === "invalid" ? state.errors : {};

  return (
    <form
      // Not `action=`: React would reset the form after it, and dropdowns would stop matching
      // what was chosen.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      noValidate
      className="space-y-6"
    >
      {/* Spam trap: hidden from people and screen readers, bots fill it in. */}
      <div aria-hidden="true" className="sr-only">
        <label htmlFor="hr_trap">Leave this empty</label>
        <input id="hr_trap" name="hr_trap" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <Select
            id="buildingId"
            name="buildingId"
            label="Building"
            placeholder="Choose…"
            options={buildings.map((b) => ({ value: b.id, label: b.name }))}
            value={buildingId}
            onChange={(e) => {
              setBuildingId(e.target.value);
              // A bill read for one building says nothing about another.
              if (e.target.value !== buildingId && read) {
                setRead(null);
                setAmounts({});
              }
            }}
          />
          {errors.building && <ErrorText>{errors.building}</ErrorText>}
        </div>
        <div>
          <Select
            id="billMonth"
            name="billMonth"
            label="Bill month"
            placeholder="Choose…"
            options={months}
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
          {errors.month && <ErrorText>{errors.month}</ErrorText>}
        </div>
        <div>
          <Select
            id="bedrooms"
            name="bedrooms"
            label="Apartment size"
            placeholder="Choose…"
            options={BEDROOMS}
            value={bedrooms}
            onChange={(e) => setBedrooms(e.target.value)}
          />
          {errors.bedrooms && <ErrorText>{errors.bedrooms}</ErrorText>}
        </div>
      </div>

      <BillPhoto
        key={buildingId}
        buildingName={buildingName}
        month={month}
        onRead={fillFrom}
      />
      <input type="hidden" name="token" value={accessToken} />
      {read && asRead && (
        <>
          <input type="hidden" name="source" value="photo" />
          <input
            type="hidden"
            name="buildingSeen"
            value={read.buildingSeen ? "yes" : "no"}
          />
          <input
            type="hidden"
            name="monthSeen"
            value={readChecks(read, month)[1].ok ? "yes" : "no"}
          />
          <input
            type="hidden"
            name="linesAddUp"
            value={read.linesAddUp === null ? "" : read.linesAddUp ? "yes" : "no"}
          />
        </>
      )}

      <div role="group" aria-labelledby="amounts-heading">
        <p id="amounts-heading" className="text-sm font-semibold">
          Amounts on that month&apos;s bill
        </p>
        <p className="mt-0.5 text-sm text-text-muted">
          Leave blank anything that wasn&apos;t on your bill. Rent and fixed fees
          aren&apos;t needed. Only have your lease? Fill in the next part instead.
        </p>
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BILL_ITEMS.map((item) => (
            <Field
              key={item.key}
              id={item.key}
              name={item.key}
              label={item.label}
              prefix="$"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.00"
              value={amounts[item.key] ?? ""}
              onChange={(e) => setAmounts((a) => ({ ...a, [item.key]: e.target.value }))}
            />
          ))}
        </div>
        {read && (
          <p role="status" className="mt-3 text-sm text-text-muted">
            {asRead
              ? "This will be labelled “Read from a photo”."
              : "You changed an amount, so this will be labelled “Typed in”."}
          </p>
        )}
        {errors.amounts && <ErrorText>{errors.amounts}</ErrorText>}
      </div>

      <div role="group" aria-labelledby="lease-heading">
        <p id="lease-heading" className="text-sm font-semibold">
          Figures in your lease (optional)
        </p>
        <p className="mt-0.5 text-sm text-text-muted">
          If your building bills water by meter or formula, a Texas lease must state last
          year&apos;s monthly water and sewer bill for all apartments. Copy only these
          numbers. Never send the lease.
        </p>
        <div className="mt-4 grid gap-5 sm:grid-cols-3">
          {LEASE_FIELDS.map((f) => (
            <Field
              key={f.id}
              id={f.id}
              name={f.id}
              label={f.label}
              prefix="$"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.00"
              value={lease[f.id] ?? ""}
              onChange={(e) => setLease((l) => ({ ...l, [f.id]: e.target.value }))}
            />
          ))}
        </div>
        {errors.lease && <ErrorText>{errors.lease}</ErrorText>}
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input
            type="checkbox"
            name="consent"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 size-5 shrink-0 cursor-pointer accent-brand"
          />
          <span>These amounts are from my own bill or lease, and I checked them.</span>
        </label>
        {errors.consent && <ErrorText>{errors.consent}</ErrorText>}
      </div>

      {errors.form && <ErrorText>{errors.form}</ErrorText>}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-2 text-sm text-text-muted">
          <LockIcon className="mt-0.5 size-4 shrink-0" />
          We store the building, month, size and amounts. Apart from them, we keep a
          scrambled code of your email with this building and month, to stop repeats.
          Amounts over {formatUsd(1000)} a line are rejected.
        </p>
        <Button
          type="submit"
          size="lg"
          disabled={pending}
          aria-busy={pending}
          className="sm:w-56"
        >
          {pending ? "Sending…" : "Share the amounts"}
        </Button>
      </div>
    </form>
  );
}

function ErrorText({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm text-danger-text">
      <AlertIcon className="mt-0.5 size-4 shrink-0" />
      {children}
    </p>
  );
}
