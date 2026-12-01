"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { submitBuildingReport, type ReportState } from "@/app/actions/buildingReport";
import { MAX_FEES, RULE_QUESTIONS } from "@/lib/buildingReport";
import { formatUsd } from "@/lib/format";
import { Button } from "../ui/Button";
import { Field } from "../ui/Field";
import { AlertIcon } from "../ui/icons";
import { Select } from "../ui/Select";

const ANSWER_OPTIONS = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "ask", label: "Ask us: it depends" },
];
const ANSWER_TEXT = { yes: "Yes", no: "No", ask: "Ask us" } as const;

export function BuildingReportForm({
  buildings,
  defaultBuildingId,
}: {
  buildings: { id: string; name: string }[];
  defaultBuildingId?: string;
}) {
  const [state, action, pending] = useActionState<ReportState, FormData>(
    submitBuildingReport,
    { status: "idle" },
  );
  const doneRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (state.status === "done") doneRef.current?.focus();
  }, [state.status]);

  if (state.status === "done") {
    const r = state.report;
    const money = (n: number | null) => (n === null ? "Not given" : formatUsd(n));
    return (
      <div role="status">
        <h2 ref={doneRef} tabIndex={-1} className="text-xl font-bold">
          Thank you
        </h2>
        <p className="mt-1 text-sm text-text-muted">
          We will check this with you before anything shows on Honest Rent.
        </p>
        {r && (
          <>
            <section aria-label="Your fee list" className="mt-6">
              <h3 className="text-lg font-bold">Fee list: {state.building}</h3>
              <dl className="mt-3 space-y-2 text-sm">
                {r.fees.map((f) => (
                  <Line
                    key={f.name}
                    label={`${f.name}, monthly`}
                    value={formatUsd(f.usd)}
                  />
                ))}
                <Line label="Application fee" value={money(r.applicationFee)} />
                <Line label="Admin fee" value={money(r.adminFee)} />
                <Line label="Deposit" value={money(r.deposit)} />
                <Line
                  label="Income needed"
                  value={
                    r.incomeMultiple === null ? "Not given" : `${r.incomeMultiple}x rent`
                  }
                />
                {RULE_QUESTIONS.map((q) => (
                  <Line key={q.key} label={q.label} value={ANSWER_TEXT[r.rules[q.key]]} />
                ))}
                <Line
                  label="Water and sewer last year: average / highest / lowest"
                  value={[r.water.avg, r.water.high, r.water.low].map(money).join(" / ")}
                />
                {r.documents && <Line label="Documents" value={r.documents} />}
              </dl>
              <p className="mt-4 text-xs text-text-muted">
                A summary of what you entered. It is not legal advice, and does not
                replace the notices your state or city requires.
              </p>
            </section>
            <Button
              type="button"
              variant="secondary"
              className="mt-5 print:hidden"
              onClick={() => window.print()}
            >
              Print or save this list
            </Button>
          </>
        )}
      </div>
    );
  }

  const errors = state.status === "invalid" ? state.errors : {};
  return (
    <form
      noValidate
      className="space-y-8"
      onSubmit={(e) => {
        // Sent by hand so a mistake doesn't clear what the office already typed.
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <div aria-hidden="true" className="sr-only">
        <label htmlFor="hr_trap">Leave this empty</label>
        <input id="hr_trap" name="hr_trap" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {errors.form && <ErrorText>{errors.form}</ErrorText>}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Select
            id="buildingId"
            name="buildingId"
            label="Your building"
            placeholder="Choose…"
            options={buildings.map((b) => ({ value: b.id, label: b.name }))}
            defaultValue={defaultBuildingId ?? ""}
          />
          {errors.building && <ErrorText>{errors.building}</ErrorText>}
        </div>
        <Field
          id="email"
          name="email"
          type="email"
          label="Work email"
          hint="Only to check this with you. Never shown."
          autoComplete="email"
          error={errors.email}
        />
      </div>

      <fieldset>
        <legend className="text-base font-bold">Required monthly fees</legend>
        <p className="mt-1 text-sm text-text-muted">
          Every fee a renter cannot opt out of.
        </p>
        <div className="mt-4 space-y-3">
          {Array.from({ length: MAX_FEES }, (_, i) => (
            <div key={i} className="grid grid-cols-[1fr_8rem] gap-3">
              <Field
                id={`feeName${i}`}
                name={`feeName${i}`}
                label={`Fee ${i + 1}`}
                maxLength={60}
              />
              <Field
                id={`feeUsd${i}`}
                name={`feeUsd${i}`}
                label="A month"
                prefix="$"
                inputMode="decimal"
              />
            </div>
          ))}
        </div>
        {errors.fees && <ErrorText>{errors.fees}</ErrorText>}
      </fieldset>

      <fieldset>
        <legend className="text-base font-bold">One-time charges and income</legend>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field
            id="applicationFee"
            name="applicationFee"
            label="Application fee, each adult"
            prefix="$"
            inputMode="decimal"
          />
          <Field
            id="adminFee"
            name="adminFee"
            label="Admin fee"
            prefix="$"
            inputMode="decimal"
          />
          <Field
            id="deposit"
            name="deposit"
            label="Standard deposit"
            prefix="$"
            inputMode="decimal"
          />
          <Field
            id="incomeMultiple"
            name="incomeMultiple"
            label="Income needed, times the rent"
            inputMode="decimal"
            placeholder="3"
          />
        </div>
        {errors.amounts && <ErrorText>{errors.amounts}</ErrorText>}
      </fieldset>

      <fieldset>
        <legend className="text-base font-bold">Who you accept</legend>
        <p className="mt-1 text-sm text-text-muted">
          Documents, credit and income only. Never anything about who a renter is.
        </p>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          {RULE_QUESTIONS.map((q) => (
            <Select
              key={q.key}
              id={q.key}
              name={q.key}
              label={q.label}
              placeholder="Choose…"
              options={ANSWER_OPTIONS}
              defaultValue=""
            />
          ))}
        </div>
        {errors.rules && <ErrorText>{errors.rules}</ErrorText>}
        <div className="mt-5">
          <Field
            id="documents"
            name="documents"
            label="Documents you ask for"
            hint="For example: passport, I-20, offer letter, bank statements"
            maxLength={500}
          />
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-base font-bold">Water and sewer last year</legend>
        <p className="mt-1 text-sm text-text-muted">
          The monthly figures your Texas leases already state, if you bill by meter or
          formula.
        </p>
        <div className="mt-4 grid gap-5 sm:grid-cols-3">
          <Field
            id="waterAvg"
            name="waterAvg"
            label="Average"
            prefix="$"
            inputMode="decimal"
          />
          <Field
            id="waterHigh"
            name="waterHigh"
            label="Highest"
            prefix="$"
            inputMode="decimal"
          />
          <Field
            id="waterLow"
            name="waterLow"
            label="Lowest"
            prefix="$"
            inputMode="decimal"
          />
        </div>
        {errors.water && <ErrorText>{errors.water}</ErrorText>}
      </fieldset>

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input
            type="checkbox"
            name="consent"
            className="mt-0.5 size-5 shrink-0 cursor-pointer accent-brand"
          />
          <span>I work for this building and may share this.</span>
        </label>
        {errors.consent && <ErrorText>{errors.consent}</ErrorText>}
      </div>
      <Button type="submit" size="lg" disabled={pending} aria-busy={pending}>
        {pending ? "Sending…" : "Send for checking"}
      </Button>
    </form>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-2">
      <dt className="min-w-0">{label}</dt>
      <span aria-hidden="true" className="leader" />
      <dd className="figure max-w-[55%] text-right font-medium">{value}</dd>
    </div>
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
