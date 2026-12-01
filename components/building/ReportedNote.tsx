import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { Building } from "@/lib/types";
import { Badge } from "../ui/Badge";
import { CheckIcon } from "../ui/icons";

/** Shown only after the team has checked a building's own report. */
export function ReportedNote({ building }: { building: Building }) {
  if (building.self_reported_on) {
    return (
      <Badge tone="success" icon={<CheckIcon className="size-3.5" />} className="mt-2">
        Reported by the building · {formatDate(building.self_reported_on)}
      </Badge>
    );
  }
  return (
    <p className="mt-2 text-xs text-text-muted">
      Not reported by the building.{" "}
      <Link
        href={`/for-buildings?building=${building.id}`}
        className="font-medium text-brand-text underline underline-offset-2"
      >
        Work here? Tell us your fees
      </Link>
    </p>
  );
}
