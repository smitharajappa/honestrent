"use client";

import Link from "next/link";
import { cn } from "../ui/cn";
import { usePlusStatus } from "../auth/usePlusStatus";

/** "Month · 12 days left" beside the account, only while a pass runs. */
export function PassChip() {
  const { status } = usePlusStatus();
  if (!status?.signedIn || !status.pass) return null;
  return (
    <PassChipLink {...status.pass} className="mr-1 max-sm:hidden lg:max-xl:hidden" />
  );
}

/** How the chip looks. Also shown in /styleguide. */
export function PassChipLink({
  name,
  daysLeft,
  className,
}: {
  name: string;
  daysLeft: number;
  className?: string;
}) {
  return (
    <Link
      href="/account#pass"
      className={cn(
        "figure inline-flex min-h-11 items-center rounded-md border border-border-strong px-3 text-sm font-semibold whitespace-nowrap hover:border-brand",
        className,
      )}
    >
      {name} · {daysLeft === 1 ? "1 day" : `${daysLeft} days`} left
    </Link>
  );
}
