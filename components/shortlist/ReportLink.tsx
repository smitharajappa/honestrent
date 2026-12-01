import { ButtonLink } from "../ui/Button";

/** From Saved and Compare to the printable report (part of every pass). */
export function ReportLink() {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <ButtonLink href="/report" variant="secondary">
        Shortlist report
      </ButtonLink>
      <p className="text-sm text-text-muted">
        A printable sheet for tours. Part of every pass.
      </p>
    </div>
  );
}
