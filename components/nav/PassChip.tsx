"use client";

import Link from "next/link";
import { usePlusStatus } from "../auth/usePlusStatus";

/** "Month · 12 days left" beside the account, only while a pass runs. */
export function PassChip() {
  const { status } = usePlusStatus();
  if (!status?.signedIn || !status.pass) return null;
  const { name, daysLeft } = status.pass;
  return (
    <Link
      href="/account#pass"
      className="figure mr-1 inline-flex min-h-11 items-center rounded-md border border-border-strong px-3 text-sm font-semibold whitespace-nowrap hover:border-brand max-sm:hidden lg:max-xl:hidden"
    >
      {name} · {daysLeft === 1 ? "1 day" : `${daysLeft} days`} left
    </Link>
  );
}
