import type { Metadata } from "next";
import { BuildingReportForm } from "@/components/forBuildings/BuildingReportForm";
import { Card } from "@/components/ui/Card";
import { AlertIcon } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { fetchBuildings } from "@/lib/buildings";
import { isUuid } from "@/lib/lead";

export const metadata: Metadata = { title: "For buildings" };
export const dynamic = "force-dynamic";

type SearchParams = Promise<{ building?: string | string[] }>;

export default async function ForBuildingsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { building } = await searchParams;
  const raw = Array.isArray(building) ? building[0] : building;
  const data = await fetchBuildings();
  return (
    <main>
      <PageHeader title="Tell us your fees and rules">
        Listing is free, and paying never changes a building&apos;s place. We check every
        report before it shows, then mark it as reported by you, with the date.
      </PageHeader>
      <div className="page-container pb-16">
        <div className="max-w-3xl">
          <Card className="mt-8 p-5 sm:p-8">
            {data.ok ? (
              <BuildingReportForm
                buildings={data.buildings
                  .map((b) => ({ id: b.id, name: b.name }))
                  .sort((a, b) => a.name.localeCompare(b.name))}
                defaultBuildingId={raw && isUuid(raw) ? raw : undefined}
              />
            ) : (
              <p role="alert" className="flex items-start gap-2 text-sm">
                <AlertIcon className="mt-0.5 size-4 shrink-0 text-warning-text" />
                This form is temporarily unavailable. Please try again soon.
              </p>
            )}
          </Card>
        </div>
      </div>
    </main>
  );
}
