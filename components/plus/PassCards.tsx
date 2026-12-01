import {
  dollars,
  FEATURES,
  PASSES,
  perDayCents,
  savingVsShorter,
  type Pass,
} from "@/lib/plus";
import { Badge } from "../ui/Badge";
import { ButtonLink } from "../ui/Button";
import { Card } from "../ui/Card";
import { CheckIcon } from "../ui/icons";

/** A receipt line: a label, dots, and an amount. */
function Line({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-2 text-sm">
      <dt className="text-text-muted">{label}</dt>
      <span aria-hidden="true" className="leader" />
      <dd className="figure font-semibold">{children}</dd>
    </div>
  );
}

const PAID = FEATURES.filter((f) => !f.free);

function PassCard({ pass }: { pass: Pass }) {
  const saving = savingVsShorter(pass);
  return (
    <Card
      as="li"
      className={`flex flex-col p-5 ${pass.recommended ? "border-2 border-brand" : ""}`}
    >
      <div className="flex min-h-7 items-center justify-between gap-2">
        <h3 className="text-xl font-bold">{pass.name}</h3>
        {pass.recommended && <Badge>Recommended</Badge>}
      </div>
      <p className="mt-3 flex items-baseline gap-2">
        <span className="figure font-heading text-4xl font-extrabold">
          {dollars(pass.cents)}
        </span>
        <span className="text-sm text-text-muted">once</span>
      </p>
      <p className="mt-2 text-sm text-text-muted">{pass.bestFor}</p>
      <dl className="mt-4 space-y-1.5 border-t border-dashed border-border-strong pt-4">
        <Line label="Length">{pass.days} days</Line>
        <Line label="Per day">{dollars(perDayCents(pass))}</Line>
        <Line label="Per-day saving">
          {saving ? `${saving.percent}% vs ${saving.than}` : "–"}
        </Line>
      </dl>
      <p className="mt-4 text-sm font-semibold">You get, for {pass.days} days:</p>
      <ul className="mt-2 space-y-1.5 text-sm">
        {PAID.map((f) => (
          <li key={f.label} className="flex gap-2">
            <CheckIcon className="mt-0.5 size-4 shrink-0 text-success-text" />
            {f.label}
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-5">
        <ButtonLink
          href={`/plus/checkout?pass=${pass.id}`}
          variant={pass.recommended ? "primary" : "secondary"}
          className="w-full"
        >
          Choose {pass.name}
        </ButtonLink>
      </div>
    </Card>
  );
}

/** Free plus the three passes, side by side on a laptop and stacked on a phone. */
export function PassCards() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <li className="flex flex-col rounded-md border border-border bg-surface-muted p-5">
        <h3 className="flex min-h-7 items-center text-xl font-bold">Free</h3>
        <p className="mt-3 flex items-baseline gap-2">
          <span className="figure font-heading text-4xl font-extrabold">$0</span>
          <span className="text-sm text-text-muted">always</span>
        </p>
        <p className="mt-2 text-sm text-text-muted">
          Everything you need to find a place, see its real cost and know if you&apos;re
          likely to be approved.
        </p>
        <div className="mt-auto pt-5">
          <ButtonLink href="/" variant="secondary" className="w-full">
            Search apartments
          </ButtonLink>
        </div>
      </li>
      {PASSES.map((p) => (
        <PassCard key={p.id} pass={p} />
      ))}
    </ul>
  );
}
