import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AnswersNote, FitBadge } from "@/components/approval/FitBadge";
import { Tip } from "@/components/ui/Tip";
import { InterestForm } from "@/components/InterestForm";
import { Badge, SampleBadge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { InfoNote } from "@/components/ui/InfoNote";
import {
  AlertIcon,
  ArrowLeftIcon,
  BusIcon,
  CheckIcon,
  ClockIcon,
  HomeIcon,
  InfoIcon,
  MapPinIcon,
  PlusCircleIcon,
  SearchIcon,
  ShieldIcon,
  TagIcon,
  UsersIcon,
} from "@/components/ui/icons";
import { VerifiedNote } from "@/components/VerifiedNote";
import { BuildingImage } from "@/components/building/BuildingImage";
import { MapThumb } from "@/components/map/MapThumb";
import { photoOf } from "@/lib/buildingPhotos";
import { BuildingLocation } from "@/components/map/BuildingLocation";
import { RevealOnScroll } from "@/components/motion/Reveal";
import { CompareToggle, SaveButton } from "@/components/shortlist/ShortlistButtons";
import { TrustNotes } from "@/components/TrustNotes";
import { describeCriteria, pickCriteria } from "@/lib/approval";
import { fetchBuilding } from "@/lib/buildings";
import { fetchRoommateInterest } from "@/lib/roommate-interest";
import { isDealActive, planRows } from "@/lib/cost";
import { CAMPUS, milesBetween } from "@/lib/map";
import { utilitiesFor } from "@/lib/utilities";
import { BillSplit } from "@/components/BillSplit";
import { MoveInCashCard } from "@/components/building/MoveInCashCard";
import { SectionNav, type NavItem } from "@/components/building/SectionNav";
import { UtilitiesSection } from "@/components/building/UtilitiesSection";
import { PriceHistory } from "@/components/building/PriceHistory";
import { ReportedNote } from "@/components/building/ReportedNote";
import { YourRights } from "@/components/building/YourRights";
import { fetchPriceRows } from "@/lib/priceHistory";
import { fetchRules } from "@/lib/rights";
import { EveryCharge } from "@/components/building/EveryCharge";
import { UtilitiesLine } from "@/components/ResultCard";
import {
  COMPARISON_TEXT,
  compareWithCity,
  fetchSafety,
  OFFICIAL_CRIME_MAPS,
} from "@/lib/safety";
import { fetchTypicalDrive } from "@/lib/traffic-server";
import { DriveToPlaces } from "@/components/traffic/DriveToPlaces";
import { fetchPlacesNear, nearestByKind, PLACE_KINDS, walkMinutes } from "@/lib/places";
import { bathroomLabel, bedroomLabel, formatDate, formatUsd } from "@/lib/format";
import { searchHref } from "@/lib/links";
import { todayInTexas, validateArea, validateSearch } from "@/lib/validation";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{
  budget?: string | string[];
  moveIn?: string | string[];
  area?: string | string[];
}>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { id } = await params;
  const result = await fetchBuilding(id);
  const building = result.ok ? result.building : null;
  if (!building) return { title: "Apartment" };
  return {
    title: building.name,
    description: `Real monthly cost, fees, deals and approval rules for ${building.name}, ${building.city}.`,
  };
}

export default async function BuildingPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { id } = await params;
  const query = await searchParams;
  const today = todayInTexas();

  // Keep the renter's search if it came along and is valid; otherwise ignore it.
  const search = validateSearch(first(query.budget), first(query.moveIn), today);
  const moveIn = search.ok ? search.value.moveIn : null;
  const budget = search.ok ? search.value.budget : null;
  const areaCheck = validateArea(first(query.area));
  const area = areaCheck.ok ? areaCheck.value : null;
  const backHref = search.ok
    ? searchHref("/", { budget: budget!, moveIn: moveIn!, area })
    : "/";

  const result = await fetchBuilding(id);
  if (!result.ok) {
    return (
      <main className="mx-auto w-full max-w-2xl px-4 py-16">
        <Card role="alert" className="flex gap-3 p-5">
          <AlertIcon className="mt-0.5 size-5 shrink-0 text-warning-text" />
          <p className="text-sm">
            We couldn&apos;t load this apartment. Please try again soon.
          </p>
        </Card>
      </main>
    );
  }
  const building = result.building;
  if (!building) notFound();

  const rows = planRows(building, today, moveIn);
  const roommateInterest = await fetchRoommateInterest(building.id);
  // Imported real community with no prices entered yet: show where it is, nothing else.
  const mapOnly = building.floor_plans.length === 0;
  const cheapest = rows.find((r) => r.availableByMoveIn) ?? rows[0];
  const cheapestUtilities = cheapest
    ? utilitiesFor(building, cheapest.plan.bedrooms)
    : null;
  const cheapestTotal =
    cheapest && cheapestUtilities
      ? cheapest.cost.realMonthlyCost + cheapestUtilities.avg
      : 0;
  const nextMonthFirst = (() => {
    const [y, m] = today.split("-").map(Number);
    return new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10);
  })();
  const deals = building.building_deals.filter((d) => isDealActive(d, today));
  const hasPin = building.latitude !== null && building.longitude !== null;
  // Nearby places were loaded around these cities only; elsewhere "0" would be wrong.
  const placesLoaded = ["Richardson", "Plano", "Dallas"].includes(building.city);
  const places =
    hasPin && placesLoaded
      ? await fetchPlacesNear(building.latitude!, building.longitude!)
      : [];
  const drive = hasPin
    ? await fetchTypicalDrive(
        { latitude: building.latitude!, longitude: building.longitude! },
        CAMPUS,
      )
    : null;
  const [safety, rules, priceRows] = await Promise.all([
    hasPin ? fetchSafety(building.id) : null,
    fetchRules(building.city),
    fetchPriceRows(building.id),
  ]);
  const navItems: NavItem[] = [
    !mapOnly && { id: "fees", label: "Every charge" },
    !mapOnly && { id: "utilities", label: "Utilities" },
    !mapOnly && { id: "plans", label: "Plans" },
    hasPin && { id: "location", label: "Location" },
    hasPin && { id: "safety", label: "Safety" },
    hasPin && { id: "drive", label: "Drive" },
    !mapOnly && { id: "deals", label: "Deals" },
    !mapOnly && cheapest && { id: "move-in", label: "Move-in cash" },
    !mapOnly && { id: "documents", label: "Documents" },
    !mapOnly && { id: "approval", label: "Approval" },
    !mapOnly && rules.length > 0 && { id: "rights", label: "Your rights" },
    !mapOnly && { id: "interest", label: "Apply" },
  ].filter((i): i is NavItem => Boolean(i));
  const crimeMap = OFFICIAL_CRIME_MAPS[building.city];
  const nearby = hasPin
    ? nearestByKind(
        { latitude: building.latitude!, longitude: building.longitude! },
        places,
      )
    : null;
  const campusMiles = hasPin
    ? milesBetween(
        { latitude: building.latitude!, longitude: building.longitude! },
        CAMPUS,
      )
    : null;

  const hasPhoto = !building.sample && photoOf(building.name, building.city) !== null;

  return (
    <main className="page-container pt-6 pb-16">
      <ButtonLink href={backHref} variant="ghost" className="-ml-3">
        <ArrowLeftIcon className="size-4" />
        {search.ok ? "Back to results" : "Search apartments"}
      </ButtonLink>

      <div className="relative mt-3 flex h-56 overflow-hidden rounded-md border border-border sm:h-80">
        <div className="min-w-0 flex-1">
          <BuildingImage
            building={building}
            sizes="(width >= 64rem) 700px, 100vw"
            priority
            captionClassName="bottom-14"
          />
        </div>
        {/* With a photo, laptops have room for the streets around it too. */}
        {hasPhoto && (
          <div className="hidden min-w-0 flex-1 border-l border-border lg:block">
            <MapThumb
              name={building.name}
              latitude={building.latitude}
              longitude={building.longitude}
              captionClassName="bottom-14"
            />
          </div>
        )}
        {!mapOnly && (
          <SaveButton
            buildingId={building.id}
            buildingName={building.name}
            className="absolute top-3 right-3"
          />
        )}
      </div>

      <section
        aria-labelledby="building-name"
        className="relative -mt-12 rounded-md border border-border bg-surface p-5 shadow-raised sm:mx-6 sm:p-6"
      >
        <div className="flex flex-wrap gap-2">
          <Badge>{building.city}</Badge>
          {building.sample && <SampleBadge />}
        </div>
        <h1
          id="building-name"
          className="mt-2 text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl"
        >
          {building.name}
        </h1>
        {building.sample && (
          <p className="mt-1 text-sm font-medium text-text-muted">
            Made up for testing. This building does not exist.
          </p>
        )}
        <p className="mt-2 flex items-start gap-1.5 text-text-muted">
          <MapPinIcon className="mt-1 size-4 shrink-0" />
          <span>
            {building.address}
            {hasPin && (
              <>
                {" "}
                ·{" "}
                <a
                  href="#location"
                  className="font-medium text-brand-text underline underline-offset-2"
                >
                  Map
                </a>
              </>
            )}
          </span>
        </p>
        <div className="mt-3">
          {mapOnly ? (
            <Badge tone="warning">Prices not verified yet</Badge>
          ) : (
            <>
              <VerifiedNote lastVerified={building.last_verified} today={today} />
              <ReportedNote building={building} />
            </>
          )}
        </div>
      </section>

      <SectionNav items={navItems} />

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0">
          {building.notes && !mapOnly && (
            <InfoNote className="mt-6">{building.notes}</InfoNote>
          )}

          {!mapOnly && cheapest && cheapestUtilities && (
            <Card as="section" aria-labelledby="bill-heading" className="mt-6 p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 border-b border-dashed border-rule pb-3">
                <h2 id="bill-heading" className="text-base font-bold">
                  The monthly bill
                </h2>
                <span className="text-xs text-text-muted">{cheapest.plan.name}</span>
              </div>
              <BillSplit
                building={building}
                cost={cheapest.cost}
                utilities={cheapestUtilities}
                large
                className="mt-4"
              />
              <div className="mt-3">
                <VerifiedNote lastVerified={building.last_verified} today={today} />
              </div>
            </Card>
          )}

          {!mapOnly && (
            <>
              <Section id="fees" title="Every charge">
                <EveryCharge building={building} />
              </Section>
              <Section id="utilities" title="Utilities billed by the building">
                <UtilitiesSection building={building} />
              </Section>
            </>
          )}

          {mapOnly && (
            <Section id="unverified" title="We haven't verified this community yet">
              <p className="text-sm text-text-muted">
                This is a real apartment community. Honest Rent has its location, but not
                its current rent, fees, deals or approval rules, so it isn&apos;t ranked
                by real cost yet. Check the community&apos;s own website for current
                prices, and never pay a fee before seeing the apartment and a written
                lease.
              </p>
              {building.website && (
                <p className="mt-3 text-sm">
                  <a
                    href={building.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-brand-text underline underline-offset-2"
                  >
                    Community website
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </p>
              )}
            </Section>
          )}

          {!mapOnly && (
            <Section id="plans" title="Floor plans">
              <p className="text-sm text-text-muted">
                {moveIn
                  ? `Real monthly cost for each plan. Plans marked "Ready" are available by ${formatDate(moveIn)}.`
                  : "Real monthly cost for each plan, cheapest first."}
              </p>
              <ul className="mt-4 divide-y divide-border">
                {rows.map(({ plan, cost, availableByMoveIn }) => (
                  <li
                    key={plan.id}
                    className="flex items-start justify-between gap-4 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold">{plan.name}</p>
                      <p className="mt-0.5 text-sm text-text-muted">
                        {bedroomLabel(plan.bedrooms)} · {bathroomLabel(plan.bathrooms)} ·{" "}
                        {plan.lease_months}-month lease
                      </p>
                      <div className="mt-2">
                        {availableByMoveIn ? (
                          <Badge tone="success">
                            {moveIn ? "Ready by your move-in" : "Available now"}
                          </Badge>
                        ) : (
                          <Badge>Available {formatDate(plan.available_from)}</Badge>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0 text-right tabular-nums">
                      <p className="text-xl font-bold">
                        {formatUsd(cost.realMonthlyCost)}
                      </p>
                      <p className="text-xs text-text-muted">real / mo</p>
                      {(() => {
                        const u = utilitiesFor(building, plan.bedrooms);
                        return u.known && u.avg > 0 ? (
                          <p className="text-xs text-warning-text">
                            + ~{formatUsd(u.avg)} utilities
                          </p>
                        ) : null;
                      })()}
                      <p className="mt-1 text-sm text-text-muted">
                        Base rent {formatUsd(cost.advertisedRent)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {hasPin && (
            <Section id="location" title="Location">
              <BuildingLocation
                pin={{
                  id: building.id,
                  name: building.name,
                  latitude: building.latitude!,
                  longitude: building.longitude!,
                }}
                places={places}
                placesLoaded={placesLoaded}
                miles={campusMiles!}
              />
              <p className="mt-3 text-sm text-text-muted tabular-nums">
                About {campusMiles!.toFixed(1)} miles from UT Dallas, measured in a
                straight line (not a driving route). Map data ©{" "}
                <a
                  href="https://www.openstreetmap.org/copyright"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-brand-text underline underline-offset-2"
                >
                  OpenStreetMap
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>{" "}
                contributors.
              </p>
              {nearby && places.length > 0 && (
                <div className="mt-5 border-t border-border pt-4">
                  <h3 className="text-base font-semibold">Nearby</h3>
                  <p className="mt-1 text-sm text-text-muted">
                    Closest places within 2 miles. Walking time is a rough guess from
                    straight-line distance. Small dots on the map.
                  </p>
                  <dl className="mt-3 grid gap-4 sm:grid-cols-2">
                    {PLACE_KINDS.map(({ kind, label }) => (
                      <div key={kind} className="min-w-0">
                        <dt className="text-sm font-semibold">{label}</dt>
                        <dd className="mt-1">
                          {nearby[kind].length === 0 ? (
                            <span className="text-sm text-text-muted">
                              None found within 2 miles
                            </span>
                          ) : (
                            <ul className="space-y-1 text-sm tabular-nums">
                              {nearby[kind].map((p) => (
                                <li key={p.id} className="flex justify-between gap-3">
                                  <span className="min-w-0 truncate">{p.name}</span>
                                  <span className="shrink-0 text-text-muted">
                                    {p.miles.toFixed(1)} mi · {walkMinutes(p.miles)} min
                                    walk
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </Section>
          )}

          {!mapOnly && (
            <>
              {hasPin && (
                <Section id="safety" title="Reported incidents nearby">
                  {safety ? (
                    <>
                      <p className="rounded-md bg-slate-soft p-3 text-sm text-slate-text">
                        <strong className="font-semibold">
                          {COMPARISON_TEXT[compareWithCity(safety).level]}
                        </strong>{" "}
                        the {safety.city_name} average for an area this size. Within{" "}
                        {safety.radius_miles} mile, {formatDate(safety.period_start)} to{" "}
                        {formatDate(safety.period_end)}:
                      </p>
                      <dl className="mt-3 space-y-2 text-sm tabular-nums">
                        <div className="flex justify-between gap-3">
                          <dt className="text-text-muted">Against people</dt>
                          <dd>{safety.against_people}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="text-text-muted">
                            Property (theft, burglary, vehicle)
                          </dt>
                          <dd>{safety.property}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="text-text-muted">Other reports</dt>
                          <dd>{safety.other}</dd>
                        </div>
                        {safety.vehicle_break_ins !== null &&
                          safety.vehicle_thefts !== null && (
                            <>
                              <div className="flex justify-between gap-3 border-t border-border pt-2">
                                <dt className="text-text-muted">
                                  Break-ins and thefts from vehicles, within{" "}
                                  {safety.vehicle_radius_miles} mile
                                </dt>
                                <dd>{safety.vehicle_break_ins}</dd>
                              </div>
                              <div className="flex justify-between gap-3">
                                <dt className="text-text-muted">
                                  Vehicles stolen or taken, within{" "}
                                  {safety.vehicle_radius_miles} mile
                                </dt>
                                <dd>{safety.vehicle_thefts}</dd>
                              </div>
                            </>
                          )}
                        <div className="flex justify-between gap-3 border-t border-border pt-2">
                          <dt className="text-text-muted">
                            {safety.city_name} average (people and property)
                          </dt>
                          <dd>{Math.round(safety.city_average_people_property)}</dd>
                        </div>
                      </dl>
                    </>
                  ) : (
                    <p className="text-sm text-text-muted">
                      We don&apos;t have incident counts near this building yet. We only
                      use counts a city publishes as open data.
                    </p>
                  )}
                  <InfoNote className="mt-4">
                    These are police reports, not a safety score. Busy shopping areas and
                    major roads usually have more reports, and a report is not the same as
                    risk to you. We show the same facts for every building. Visit in
                    person, at different times of day.
                  </InfoNote>
                  <p className="mt-3 text-xs text-text-muted">
                    {safety && (
                      <>
                        Source:{" "}
                        <a
                          href={safety.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-brand-text underline underline-offset-2"
                        >
                          {safety.source_name}
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                        , {safety.license}. Counts only.{" "}
                      </>
                    )}
                    {crimeMap && (
                      <a
                        href={crimeMap.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-brand-text underline underline-offset-2"
                      >
                        {crimeMap.label}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    )}
                  </p>
                </Section>
              )}

              {hasPin && (
                <Section id="drive" title="Drive to places that matter">
                  <DriveToPlaces
                    buildingId={building.id}
                    from={{
                      latitude: building.latitude!,
                      longitude: building.longitude!,
                    }}
                    initial={drive}
                  />
                </Section>
              )}

              {priceRows.length > 0 && (
                <Section id="price-history" title="Price history">
                  <PriceHistory rows={priceRows} />
                </Section>
              )}

              <Section id="deals" title="Move-in deals">
                {deals.length === 0 ? (
                  <p className="text-sm text-text-muted">No current deals.</p>
                ) : (
                  <>
                    <ul className="space-y-3">
                      {deals.map((deal) => (
                        <li key={deal.id} className="flex items-start gap-3">
                          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-success-soft text-success-text">
                            <TagIcon className="size-4" />
                          </span>
                          <div>
                            <p className="font-medium">{deal.description}</p>
                            <p className="text-sm text-text-muted">
                              {deal.valid_until
                                ? `Ends ${formatDate(deal.valid_until)}`
                                : "No end date"}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 text-sm text-text-muted">
                      Deals are spread across the lease to get each plan&apos;s real
                      monthly cost.
                    </p>
                  </>
                )}
              </Section>

              {cheapest && (
                <Section id="move-in" title="Cash to move in">
                  <MoveInCashCard
                    building={building}
                    plan={cheapest.plan}
                    monthlyTotal={cheapestTotal}
                    moveIn={moveIn ?? nextMonthFirst}
                  />
                </Section>
              )}

              <Section id="documents" title="What to bring when you apply">
                {(building.documents_required ?? []).length > 0 ? (
                  <ul className="space-y-1.5 text-sm">
                    {building.documents_required!.map((doc) => (
                      <li key={doc} className="flex items-start gap-2">
                        <CheckIcon className="mt-0.5 size-4 shrink-0 text-success-text" />
                        {doc}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-text-muted">
                    Not confirmed yet. Ask the leasing office before you pay an
                    application fee.
                  </p>
                )}
              </Section>

              <Section id="approval" title="Approval rules">
                {!building.approval_known && (
                  <InfoNote>
                    We haven&apos;t confirmed this community&apos;s approval rules yet, so
                    we can&apos;t say if you&apos;d be approved. Ask the leasing office
                    before you pay an application fee: do they accept no SSN, an ITIN or
                    passport, a guarantor, or an international credit report?
                  </InfoNote>
                )}
                {building.approval_known && (
                  <dl className="space-y-2 text-sm">
                    {describeCriteria(building).map((rule) => (
                      <div key={rule.label} className="flex justify-between gap-3">
                        <dt className="text-text-muted">{rule.label}</dt>
                        <dd className="text-right font-medium">{rule.value}</dd>
                      </div>
                    ))}
                    {building.accepts_offer_letter != null && (
                      <div className="flex justify-between gap-3">
                        <dt className="text-text-muted">
                          Job offer letter as income proof
                        </dt>
                        <dd className="text-right font-medium">
                          {building.accepts_offer_letter ? "Accepted" : "Not accepted"}
                        </dd>
                      </div>
                    )}
                  </dl>
                )}
                {(building.guarantor_companies ?? []).length > 0 && (
                  <dl className="mt-2 space-y-2 text-sm">
                    <div className="flex justify-between gap-3">
                      <dt className="text-text-muted">Guarantor companies accepted</dt>
                      <dd className="text-right font-medium">
                        {building.guarantor_companies!.join(", ")}
                      </dd>
                    </div>
                  </dl>
                )}
                {cheapest && building.approval_known && (
                  <>
                    <FitBadge
                      criteria={pickCriteria(building)}
                      rentUsd={cheapest.plan.rent_usd}
                      emptyHint="Answer the 3 approval questions on the search page to see your fit here. Estimates only."
                    />
                    <div className="text-sm">
                      <AnswersNote editHref={`${backHref}#search`} />
                    </div>
                  </>
                )}
                <Tip summary="What's a guarantor or ITIN?" className="mt-2">
                  <p>
                    <strong className="font-semibold">Guarantor:</strong> someone (or a
                    guarantor company) who promises to pay if you can&apos;t.
                  </p>
                  <p>
                    <strong className="font-semibold">ITIN:</strong> a US tax ID for
                    people who can&apos;t get an SSN.
                  </p>
                </Tip>
              </Section>

              {rules.length > 0 && (
                <Section id="rights" title="Your rights here">
                  <YourRights rules={rules} />
                </Section>
              )}

              {roommateInterest > 0 && (
                <InfoNote className="mt-6">
                  {roommateInterest} renters are looking for a roommate at {building.name}
                  .{" "}
                  <Link
                    href="/roommates"
                    className="font-semibold underline underline-offset-2"
                  >
                    Find a roommate
                  </Link>
                </InfoNote>
              )}

              <Section id="interest" title="I'm interested">
                <p className="mb-5 text-sm text-text-muted">
                  Leave your email and the Honest Rent team will help you with next steps
                  for {building.name}.
                </p>
                <InterestForm
                  buildingId={building.id}
                  buildingName={building.name}
                  plans={rows.map(({ plan, cost }) => ({
                    value: plan.id,
                    label: `${plan.name} · ${bedroomLabel(plan.bedrooms)} · ${formatUsd(cost.realMonthlyCost)}/mo`,
                  }))}
                  moveIn={moveIn}
                  budget={budget}
                />
              </Section>
            </>
          )}
        </div>

        {/* Price summary: follows you down the page on laptops. */}
        {cheapest && (
          <aside aria-label="Price summary" className="lg:sticky lg:top-24 lg:self-start">
            <Card className="p-5 shadow-raised">
              <p className="text-sm text-text-muted">
                {cheapestUtilities?.known && cheapestUtilities.avg > 0
                  ? "Estimated total from"
                  : "Real cost from"}
              </p>
              <p className="text-4xl font-extrabold tracking-tight tabular-nums">
                {cheapestUtilities?.known && cheapestUtilities.avg > 0 ? "~" : ""}
                {formatUsd(cheapestTotal)}
                <span className="text-base font-medium text-text-muted">/mo</span>
              </p>
              <p className="mt-0.5 text-sm text-text-muted">
                Base rent {formatUsd(cheapest.cost.advertisedRent)} · {cheapest.plan.name}
              </p>
              {cheapestUtilities && (
                <p className="mt-1.5 text-xs text-text-muted">
                  <UtilitiesLine utilities={cheapestUtilities} />
                </p>
              )}
              <ButtonLink href="#interest" size="lg" className="mt-5 w-full">
                I&apos;m interested
              </ButtonLink>
              <div className="mt-2 flex justify-center">
                <CompareToggle buildingId={building.id} />
              </div>
            </Card>
            <div className="mt-4">
              <TrustNotes />
            </div>
          </aside>
        )}
      </div>
    </main>
  );
}

const SECTION_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  plans: HomeIcon,
  location: MapPinIcon,
  safety: ShieldIcon,
  drive: BusIcon,
  fees: PlusCircleIcon,
  deals: TagIcon,
  utilities: InfoIcon,
  "move-in": ClockIcon,
  documents: CheckIcon,
  approval: UsersIcon,
  interest: SearchIcon,
  unverified: InfoIcon,
};

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  const Icon = SECTION_ICONS[id];
  return (
    <RevealOnScroll>
      <Card
        as="section"
        aria-labelledby={`${id}-heading`}
        className="mt-6 scroll-mt-32 p-5 sm:p-6"
        id={id}
      >
        <h2
          id={`${id}-heading`}
          className="mb-4 flex items-center gap-3 text-lg font-bold tracking-tight"
        >
          {Icon && (
            <span className="grid size-9 shrink-0 place-items-center rounded-md bg-brand-soft text-brand-text">
              <Icon className="size-[18px]" />
            </span>
          )}
          {title}
        </h2>
        {children}
      </Card>
    </RevealOnScroll>
  );
}
