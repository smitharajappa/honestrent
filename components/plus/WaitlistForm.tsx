"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { joinPlusWaitlist, type WaitlistState } from "@/app/actions/plus";
import { DEFAULT_PASS, dollars, PASSES, type PassId } from "@/lib/plus";
import { useAuth } from "../auth/AuthContext";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Field } from "../ui/Field";
import { CheckIcon } from "../ui/icons";
import { Select } from "../ui/Select";

const initial: WaitlistState = { status: "idle" };

/** "Email me when passes open", with the pass they would choose. This is our price test. */
export function WaitlistForm() {
  const { user } = useAuth();
  const [choice, setChoice] = useState<PassId>(DEFAULT_PASS);
  const [state, action, pending] = useActionState(joinPlusWaitlist, initial);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const done = state.status === "success" || state.status === "duplicate";
  const errors = state.status === "invalid" ? state.errors : {};

  useEffect(() => {
    if (done) doneRef.current?.focus();
  }, [done]);

  return (
    <Card className="p-5">
      {done ? (
        <div role="status" className="text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-success-soft text-success-text">
            <CheckIcon className="size-6" />
          </span>
          <h2 ref={doneRef} tabIndex={-1} className="mt-4 text-lg font-semibold">
            {state.status === "duplicate"
              ? "You're already on the list"
              : "You're on the list"}
          </h2>
          <p className="mt-1 text-sm text-text-muted">
            We&apos;ll email you once when passes open. We won&apos;t charge you.
          </p>
        </div>
      ) : (
        <form action={action} noValidate className="space-y-4">
          <h2 className="text-lg font-semibold">Get an email when passes open</h2>
          <div aria-hidden="true" className="hidden">
            <label>
              Leave this empty
              <input name="hr_trap" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <Select
            id="plus-pass"
            name="pass"
            label="The pass you would choose"
            value={choice}
            onChange={(e) => setChoice(e.target.value as PassId)}
            options={PASSES.map((p) => ({
              value: p.id,
              label: `${p.name}: ${p.days} days, ${dollars(p.cents)}`,
            }))}
          />
          {errors.pass && <p className="text-sm text-danger-text">{errors.pass}</p>}
          <Field
            // A new key once we know who is signed in, so their email fills in.
            key={user?.email ?? "guest"}
            id="plus-email"
            name="email"
            type="email"
            label="Email"
            autoComplete="email"
            defaultValue={user?.email ?? ""}
            error={errors.email}
          />
          <label className="flex min-h-11 items-start gap-2 text-sm">
            <input type="checkbox" name="consent" className="mt-1 size-4" />
            <span>
              Email me once when Honest Rent Plus opens. I can ignore it.
              {errors.consent && (
                <span className="block text-danger-text">{errors.consent}</span>
              )}
            </span>
          </label>
          {errors.form && (
            <p role="alert" className="text-sm text-danger-text">
              {errors.form}
            </p>
          )}
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? "Saving…" : "Join the waitlist"}
          </Button>
        </form>
      )}
    </Card>
  );
}
