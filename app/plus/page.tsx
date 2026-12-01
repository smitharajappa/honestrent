import type { Metadata } from "next";
import { InfoNote } from "@/components/ui/InfoNote";
import { PageHeader } from "@/components/ui/PageHeader";
import { PeopleNow } from "@/components/plus/PeopleNow";
import { PassCards } from "@/components/plus/PassCards";
import { PassCompare } from "@/components/plus/PassCompare";
import { PlusPanel } from "@/components/plus/PlusPanel";
import { WaitlistForm } from "@/components/plus/WaitlistForm";
import { fetchCityCounts } from "@/lib/roommate-counts";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Search, real cost and approval fit are free. Optional passes add roommate matches and drive times to your own places.",
};

const QUESTIONS = [
  {
    q: "Can I pay today?",
    a: "No. Real payments aren't switched on. The checkout is a demo: no card is read and nothing is charged. Prices are planned and may change.",
  },
  {
    q: "Will it renew by itself?",
    a: "No. You pay once, the pass ends on its date, and nothing else is charged.",
  },
  {
    q: "Are the passes different?",
    a: "Yes. Week is for renters who need no roommate: 2 places, a report for 3 homes. Month and Season add roommates, 5 places and 6 homes, and differ only in length.",
  },
  {
    q: "What if I already have a pass?",
    a: "It keeps working until it ends. A new one starts after it. Moving up from Week starts at once, and the days you had left are added on.",
  },
  {
    q: "Can I get a refund?",
    a: "The refund rule isn't decided yet. We'll publish it here before any real payment.",
  },
  {
    q: "Does a pass change the ranking?",
    a: "No. Results are ranked the same way for everyone, and never by who pays us.",
  },
];

const PLANNED = ["Price-drop alerts", "Saved apartments and places on every device"];

// The people counts are checked again every 10 minutes.
export const revalidate = 600;

export default async function PlusPage() {
  const counts = await fetchCityCounts();
  return (
    <main>
      <PageHeader title="Pricing">
        Finding a place is free. A pass adds extras while you choose. One payment, no
        auto-renew.
      </PageHeader>
      <div className="page-container space-y-12 py-8">
        <section aria-labelledby="passes-heading" className="space-y-4">
          <h2 id="passes-heading" className="text-2xl font-bold tracking-tight">
            Pick a pass
          </h2>
          <InfoNote>
            <strong>Demo.</strong> Nothing is charged. The extras are locked until you
            have a pass: the practice checkout gives you one free, so you can see how it
            works.
          </InfoNote>
          <PlusPanel />
          <PassCards />
          <PeopleNow counts={counts} />
        </section>

        <section aria-labelledby="compare-heading" className="max-w-3xl">
          <h2 id="compare-heading" className="text-2xl font-bold tracking-tight">
            What each pass adds
          </h2>
          <div className="mt-3">
            <PassCompare />
          </div>
          <p className="mt-4 text-sm text-text-muted">
            <strong className="text-text">Planned, not included yet:</strong>{" "}
            {PLANNED.join("; ")}.
          </p>
        </section>

        <div className="grid items-start gap-10 lg:grid-cols-2">
          <section aria-labelledby="questions-heading">
            <h2 id="questions-heading" className="text-2xl font-bold tracking-tight">
              Questions
            </h2>
            <dl className="mt-3 divide-y divide-border">
              {QUESTIONS.map((x) => (
                <div key={x.q} className="py-3">
                  <dt className="font-semibold">{x.q}</dt>
                  <dd className="mt-1 text-text-muted">{x.a}</dd>
                </div>
              ))}
            </dl>
          </section>
          <WaitlistForm />
        </div>
      </div>
    </main>
  );
}
