import type { Metadata } from "next";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "How we make money" };

const PARTS = [
  {
    title: "Today: nothing",
    body: "Honest Rent takes no money from renters or buildings. The pass checkout is a demo and charges nothing.",
  },
  {
    title: "Planned: a commission when a renter signs",
    body: "Some buildings pay when a renter they were sent signs a lease. Texas requires a real estate license to be paid for this, so we would work with a licensed partner broker. We have no broker yet, and no building pays us.",
  },
  {
    title: "Planned: optional passes for renters",
    body: "A pass would add roommate matches and drive times to your own places, for one payment with no auto-renew. Search, real cost and approval fit stay free. Nothing is charged yet.",
  },
  {
    title: "Planned: tell you, and share it",
    body: "We plan to show which buildings pay and how much, and give part of it back to the renter as a move-in credit. This doesn't exist yet, so don't count on it.",
  },
  {
    title: "Never: paid ranking",
    body: "Results are ordered by real cost, and by approval fit if you choose. Whether a building pays us is not part of the ranking, and buildings that pay nothing are listed too.",
  },
];

export default function HowWeMakeMoneyPage() {
  return (
    <main>
      <PageHeader title="How we make money">
        What is true today, and what is only a plan.
      </PageHeader>
      <div className="page-container pb-16">
        <div className="max-w-3xl">
          <Card className="mt-8 divide-y divide-border p-5 sm:p-8">
            {PARTS.map((p) => (
              <section key={p.title} className="py-5 first:pt-0 last:pb-0">
                <h2 className="text-lg font-bold">{p.title}</h2>
                <p className="mt-1 text-text-muted">{p.body}</p>
              </section>
            ))}
          </Card>
        </div>
      </div>
    </main>
  );
}
