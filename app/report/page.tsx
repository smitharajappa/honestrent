import type { Metadata } from "next";
import { ShortlistReport } from "@/components/shortlist/ShortlistReport";
import { Card } from "@/components/ui/Card";
import { AlertIcon } from "@/components/ui/icons";
import { fetchBuildings } from "@/lib/buildings";
import { todayInTexas } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Shortlist report",
  robots: { index: false },
};

// Always load current prices (never a copy frozen at build time).
export const dynamic = "force-dynamic";

export default async function ReportPage() {
  const data = await fetchBuildings();
  return (
    <main className="page-container py-8">
      {data.ok ? (
        <ShortlistReport buildings={data.buildings} today={todayInTexas()} />
      ) : (
        <Card role="alert" className="flex gap-3 p-5">
          <AlertIcon className="mt-0.5 size-5 shrink-0 text-warning-text" />
          <p className="text-sm">
            Apartments are temporarily unavailable. Please try again soon.
          </p>
        </Card>
      )}
    </main>
  );
}
