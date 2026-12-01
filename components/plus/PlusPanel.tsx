"use client";

import Link from "next/link";
import { useEffect } from "react";
import { getBrowserSupabase } from "@/lib/supabase-browser";
import { useAuth } from "../auth/AuthContext";
import { usePlusStatus } from "../auth/usePlusStatus";
import { PassStatus } from "./PassStatus";

/** What the signed-in renter has right now. Also counts that someone saw the offer. */
export function PlusPanel() {
  const { user, ready, available } = useAuth();
  const { status } = usePlusStatus();

  // Counts that someone saw the offer (no name or email, only a daily number), once a tab.
  useEffect(() => {
    try {
      if (sessionStorage.getItem("honestrent.plus.seen")) return;
      sessionStorage.setItem("honestrent.plus.seen", "1");
    } catch {
      /* private window: count it anyway */
    }
    void getBrowserSupabase()?.rpc("record_plus_view");
  }, []);

  if (status?.signedIn) {
    return (
      <div role="status" className="rounded-md bg-surface-muted p-4 text-sm">
        <p className="break-words">
          Signed in as <strong>{status.email}</strong>.
        </p>
        <PassStatus pass={status.pass} hideLink className="mt-2" />
        {status.pass && (
          <p className="mt-1 text-text-muted">
            Buying again never loses days: a new pass starts when this one ends, and
            moving up from Week starts now with the days you had left added on.
          </p>
        )}
      </div>
    );
  }
  if (!ready || !available || user) return null;
  return (
    <p className="text-sm text-text-muted">
      Already have a pass?{" "}
      <Link
        href="/sign-in?next=/plus"
        className="font-semibold text-brand-text underline underline-offset-2"
      >
        Sign in
      </Link>
      .
    </p>
  );
}
