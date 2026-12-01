import type { CityCount } from "@/lib/roommate-counts";
import { ButtonLink } from "../ui/Button";
import { UsersIcon } from "../ui/icons";

/** How many real people are looking for a roommate, said before anyone buys a pass for that. */
export function PeopleNow({ counts }: { counts: CityCount[] | null }) {
  return (
    <div className="flex flex-col gap-4 rounded-md border border-border-strong bg-surface p-4 sm:flex-row sm:items-center">
      <UsersIcon className="size-6 shrink-0 text-text-muted" />
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold">Before you buy for roommates</h3>
        {counts === null ? (
          <p className="mt-0.5 text-sm text-text-muted">
            We can&apos;t count roommate profiles right now. Make a free profile to see
            how many people are in your city.
          </p>
        ) : counts.length === 0 ? (
          <p className="mt-0.5 text-sm text-text-muted">
            No city has 3 or more real profiles yet. Don&apos;t buy a pass just for
            roommates today: make a free profile and see how many people are in your city
            first.
          </p>
        ) : (
          <p className="mt-0.5 text-sm text-text-muted">
            Real people looking now:{" "}
            <span className="figure font-semibold text-text">
              {counts.map((c) => `${c.city} ${c.people}`).join(" · ")}
            </span>
            . Cities with fewer than 3 aren&apos;t shown.
          </p>
        )}
      </div>
      <ButtonLink href="/roommates" variant="secondary" className="shrink-0">
        Make a free profile
      </ButtonLink>
    </div>
  );
}
