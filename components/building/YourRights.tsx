import { formatDate } from "@/lib/format";
import type { Rule } from "@/lib/rights";

/** Rules that apply in this building's city, each with its source and the day we checked it. */
export function YourRights({ rules }: { rules: Rule[] }) {
  return (
    <div className="text-sm">
      <ul className="space-y-4">
        {rules.map((r) => (
          <li key={r.id}>
            <h3 className="font-semibold">{r.title}</h3>
            <p className="mt-0.5 text-text-muted">{r.body}</p>
            <p className="mt-1 text-xs text-text-muted">
              <a
                href={r.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-brand-text underline underline-offset-2"
              >
                {r.source_name}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              {r.effective_date && ` · in effect ${formatDate(r.effective_date)}`} ·
              checked {formatDate(r.last_checked)}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-text-muted">
        General information, not legal advice. Rules have exceptions and can change.
      </p>
    </div>
  );
}
