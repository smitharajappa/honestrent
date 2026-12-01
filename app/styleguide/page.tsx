import type { Metadata } from "next";
import { CostStrip } from "@/components/ResultCard";
import { MoreLinks } from "@/components/nav/MoreLinks";
import { MORE_LINKS } from "@/lib/nav";
import { BuildingImage } from "@/components/building/BuildingImage";
import { BillPhotoExample } from "@/components/bill/BillPhotoExample";
import { PassChipLink } from "@/components/nav/PassChip";
import { PeopleNow } from "@/components/plus/PeopleNow";
import { AskEachOther } from "@/components/roommates/AskEachOther";
import { PassCards } from "@/components/plus/PassCards";
import { PassCompare } from "@/components/plus/PassCompare";
import { MapThumb } from "@/components/map/MapThumb";
import { BillSplit } from "@/components/BillSplit";
import { FitDisplay, FitUnconfirmed } from "@/components/approval/FitBadge";
import { LocateButton } from "@/components/location/LocateButton";
import { SectionNav } from "@/components/building/SectionNav";
import { BuildingLocation } from "@/components/map/BuildingLocation";
import { LazyMap } from "@/components/map/LazyMap";
import { RevealBlock } from "@/components/motion/Reveal";
import { DriveToPlaces } from "@/components/traffic/DriveToPlaces";
import { TrafficChart } from "@/components/traffic/TrafficChart";
import { TrustNotes } from "@/components/TrustNotes";
import { ProfileMenuPanel } from "@/components/auth/ProfileMenu";
import { CostReveal } from "@/components/home/CostReveal";
import { EveryCharge } from "@/components/building/EveryCharge";
import { PriceHistory } from "@/components/building/PriceHistory";
import { ReportedNote } from "@/components/building/ReportedNote";
import { YourRights } from "@/components/building/YourRights";
import type { Building } from "@/lib/types";
import { PassStatus } from "@/components/plus/PassStatus";
import { Avatar } from "@/components/ui/Avatar";
import { Logo, LogoMark } from "@/components/ui/Logo";
import { Badge, SampleBadge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { InfoNote } from "@/components/ui/InfoNote";
import { Tip } from "@/components/ui/Tip";
import {
  AlertIcon,
  CheckIcon,
  PlusCircleIcon,
  TagIcon,
  UsersIcon,
  XCircleIcon,
} from "@/components/ui/icons";

// The visual source of truth for the design system (see DESIGN.md).
// Not linked from the app and never listed by search engines.
export const metadata: Metadata = {
  title: "Styleguide",
  robots: { index: false, follow: false },
};

const COLORS: { name: string; className: string; use: string }[] = [
  { name: "bg", className: "bg-bg", use: "Page background (60%)" },
  { name: "surface", className: "bg-surface", use: "Cards (30%)" },
  {
    name: "surface-muted",
    className: "bg-surface-muted",
    use: "Inner panels, neutral badges",
  },
  { name: "border", className: "bg-border", use: "Dividers, card edges" },
  { name: "border-strong", className: "bg-border-strong", use: "Input borders (3:1)" },
  { name: "text", className: "bg-text", use: "Main text" },
  { name: "text-muted", className: "bg-text-muted", use: "Secondary text" },
  { name: "brand", className: "bg-brand", use: "Ballpoint blue: actions only (10%)" },
  {
    name: "mark",
    className: "bg-mark",
    use: "Highlighter: charges on top of base rent, only",
  },
  { name: "rule", className: "bg-rule", use: "Dotted leaders and tear lines" },
  { name: "success", className: "bg-success-soft", use: "Good fit, savings, ready" },
  { name: "warning", className: "bg-warning-soft", use: "Extra fees, guarantor, stale" },
  { name: "danger", className: "bg-danger-soft", use: "Errors, unlikely" },
  { name: "info", className: "bg-info-soft", use: "Explanations and tips" },
  {
    name: "unlikely",
    className: "bg-unlikely-soft",
    use: "Unlikely (soft rose, never alarm red)",
  },
  { name: "slate", className: "bg-slate-soft", use: "Neighbourhood facts" },
  { name: "accent", className: "bg-accent", use: "Deal sticker" },
];

export default function StyleguidePage() {
  return (
    <main className="mx-auto w-full max-w-2xl space-y-8 px-4 py-10">
      <header>
        <h1 className="text-3xl font-bold">Styleguide</h1>
        <p className="mt-2 text-text-muted">
          Every color, font and component Honest Rent uses. Rules live in DESIGN.md;
          tokens live in app/globals.css.
        </p>
      </header>

      <Section title="Vibe">
        <p className="text-lg font-semibold">Itemised · Checkable · Decided</p>
        <p className="mt-1 text-sm text-text-muted">
          The receipt and the stamp: two documents every newcomer handles. Prices are
          itemised like a receipt; approval is stamped like a decision. Reasons in
          DESIGN.md.
        </p>
      </Section>

      <Section title="Color">
        <ul className="grid gap-3 sm:grid-cols-2">
          {COLORS.map((c) => (
            <li key={c.name} className="flex items-center gap-3">
              <span
                className={`size-10 shrink-0 rounded-lg border border-border ${c.className}`}
              />
              <span className="text-sm">
                <span className="block font-semibold">{c.name}</span>
                <span className="text-text-muted">{c.use}</span>
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Type">
        <p className="font-heading text-3xl font-bold [font-stretch:85%]">
          Heading: Archivo, narrowed
        </p>
        <h3 className="mt-3 text-lg font-bold">Section heading</h3>
        <p className="mt-2">
          Body: Public Sans, 16px. The typeface US government forms use.
        </p>
        <p className="mt-2 text-sm text-text-muted">Secondary text, 14px.</p>
        <p className="figure mt-2 text-3xl">$1,184</p>
        <p className="text-xs text-text-muted">
          Figures: DM Mono (the <code>figure</code> style), so amounts line up like a
          receipt.
        </p>
        <p className="mt-3 text-sm">
          A <span className="marker">hidden charge</span> gets the highlighter.
        </p>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button disabled>Disabled</Button>
          <ButtonLink href="/styleguide" size="lg">
            Large link
          </ButtonLink>
        </div>
      </Section>

      <Section title="Profile avatar and menu">
        <div className="flex flex-wrap items-start gap-6">
          <div className="flex items-center gap-3">
            <Avatar user={{ email: "sample.renter@example.com" }} />
            <Avatar
              user={{ email: "x@example.com", user_metadata: { full_name: "Priya Rao" } }}
            />
          </div>
          <div
            role="menu"
            aria-label="Profile menu (static copy)"
            className="w-72 rounded-md border border-brand-hover bg-brand text-brand-fg shadow-raised"
          >
            <ProfileMenuPanel user={{ email: "sample.renter@example.com" }} />
          </div>
        </div>
        <p className="mt-3 text-xs text-text-muted">
          Shows the Google photo if there is one, otherwise the first letter. Opens from
          the round avatar in the header; closes with Escape or a tap outside.
        </p>
      </Section>

      <Section title="Logo">
        <div className="flex flex-wrap items-center gap-8">
          <Logo />
          <div className="flex items-end gap-4">
            <LogoMark className="size-16" />
            <LogoMark className="size-10" />
            <LogoMark className="size-6" />
          </div>
        </div>
        <p className="mt-3 text-xs text-text-muted">
          An H under a roof, with an amber bar like a receipt line. In the header the roof
          lifts and the bar widens on hover. Colors come from the <code>--logo-*</code>{" "}
          tokens, so it follows dark mode.
        </p>
      </Section>

      <Section title="Cost reveal (home page)">
        <CostReveal className="max-w-md" />
        <p className="mt-3 text-xs text-text-muted">
          One real bill: the rent, what was charged on top, and the total. Counts up when
          it appears, and stays still for people who ask for less motion.
        </p>
      </Section>

      <Section title="Big type">
        <p className="eyebrow">Real monthly cost</p>
        <p className="display mt-2">See what it really costs.</p>
        <p className="mt-3 text-xs text-text-muted">
          <code>display</code> for the one big line on a page, <code>eyebrow</code> for
          the small label above it.
        </p>
      </Section>

      <Section title="Pass status">
        <div className="grid gap-6 sm:grid-cols-3">
          <PassStatus
            pass={{
              id: "month",
              name: "Month",
              endsAt: "2026-11-18T00:00:00Z",
              daysLeft: 11,
            }}
            demoOpen={false}
          />
          <PassStatus pass={null} demoOpen />
          <PassStatus pass={null} demoOpen={false} />
        </div>
        <p className="mt-3 text-xs text-text-muted">
          One way to say what pass someone has: on the Plus page, the Account page and in
          the profile menu.
        </p>
      </Section>

      <Section title="Building photo">
        <p className="text-sm text-text-muted">
          A dated aerial photo, with the source on it. Made-up buildings and buildings
          without a photo show the map picture.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {[
            { name: "The Flats at Palisades", city: "Richardson" },
            { name: "AMLI Treehouse", city: "Addison" },
          ].map((b) => (
            <div key={b.name} className="h-40 overflow-hidden rounded-md">
              <BuildingImage
                building={{ ...b, sample: false, latitude: null, longitude: null }}
                sizes="(width >= 40rem) 50vw, 100vw"
              />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Bill photo">
        <p className="mb-4 text-sm text-text-muted">
          Reads a bill on this device. Nothing is sent from here.
        </p>
        <BillPhotoExample />
      </Section>

      <Section title="People now">
        <div className="space-y-4">
          <PeopleNow
            counts={[
              { city: "Plano", people: 5 },
              { city: "Richardson", people: 3 },
            ]}
          />
          <PeopleNow counts={[]} />
          <PeopleNow counts={null} />
        </div>
      </Section>

      <Section title="Pass chip, AI questions and report">
        <div className="flex flex-wrap items-center gap-6">
          <PassChipLink name="Month" daysLeft={12} />
          <AskEachOther token={null} otherId="example" />
        </div>
        <p className="mt-3 text-xs text-text-muted">
          The chip shows only while a pass runs. The questions need a sign-in, so this one
          finds none. The shortlist report sheet is at <code>/report</code>, and the AI
          form helper is on the roommate profile when a key is set.
        </p>
      </Section>

      <Section title="Navigation">
        <p className="text-sm text-text-muted">
          The live ones are on this page: the header on a laptop, the bottom bar on a
          phone. This is the list inside More.
        </p>
        <div className="mt-4 max-w-80 rounded-md border border-border-strong bg-surface">
          <MoreLinks links={MORE_LINKS} pathname="/privacy" />
        </div>
      </Section>

      <Section title="Passes">
        <PassCards />
        <div className="mt-6 max-w-3xl">
          <PassCompare />
        </div>
      </Section>

      <Section title="Badges">
        <div className="flex flex-wrap gap-2">
          <Badge>Neutral</Badge>
          <Badge tone="success" icon={<CheckIcon className="size-3.5" />}>
            Good fit
          </Badge>
          <Badge tone="warning" icon={<UsersIcon className="size-3.5" />}>
            Possible with guarantor
          </Badge>
          <Badge tone="danger" icon={<XCircleIcon className="size-3.5" />}>
            Unlikely
          </Badge>
          <Badge tone="warning" icon={<PlusCircleIcon className="size-3.5" />}>
            $35/mo more than base rent
          </Badge>
          <Badge tone="success" icon={<TagIcon className="size-3.5" />}>
            $41/mo less than base rent
          </Badge>
          <Badge tone="info" icon={<AlertIcon className="size-3.5" />}>
            Info
          </Badge>
          <SampleBadge />
        </div>
      </Section>

      <Section title="Form fields">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            id="sg-ok"
            label="Monthly budget"
            hint="Your max for rent plus fees"
            prefix="$"
          />
          <Field
            id="sg-error"
            label="Email"
            defaultValue="not-an-email"
            error="Enter a valid email, like name@example.com."
          />
        </div>
      </Section>

      <Section title="Map thumbnail (replaces drawn covers)">
        <p className="mb-3 text-sm text-text-muted">
          The streets around the building, drawn once from our own map tiles and kept as a
          picture. A real photo can replace it once a building supplies one.
        </p>
        <div className="grid max-w-3xl gap-3 sm:grid-cols-2">
          <div className="h-40 overflow-hidden rounded-md border border-border">
            <MapThumb name="UT Dallas" latitude={32.9886} longitude={-96.748} />
          </div>
          <div className="h-40 overflow-hidden rounded-md border border-border">
            <MapThumb name="Downtown Plano" latitude={33.0198} longitude={-96.6989} />
          </div>
        </div>
      </Section>

      <Section title="Cost strip (same four columns on every card)">
        <div className="max-w-md">
          <CostStrip
            cost={{
              advertisedRent: 1225,
              monthlyFees: 100,
              monthlyDealSavings: 141,
              realMonthlyCost: 1184,
            }}
            utilities={{
              source: "building",
              known: true,
              avg: 120,
              low: 90,
              high: 160,
              asOf: "2025-12-31",
              reportCount: null,
            }}
            moveInTotal={null}
          />
        </div>
        <p className="mt-2 text-sm text-text-muted">
          Highlighter on charges on top of base rent. &ldquo;Not disclosed&rdquo; when the
          building hasn&apos;t shared every part.
        </p>
      </Section>

      <Section title="Bill split (made-up numbers)">
        <BillSplit
          large
          building={
            {
              building_fees: [{ id: "f1", name: "Valet trash", monthly_usd: 100 }],
              charges: [
                { when: "usage", name: "Water", amount: "Amount not published" },
                { when: "usage", name: "Electricity", amount: "about $80/mo" },
              ],
            } as unknown as Building
          }
          cost={{
            advertisedRent: 1225,
            monthlyFees: 100,
            monthlyDealSavings: 141,
            realMonthlyCost: 1184,
          }}
          utilities={{
            source: "unknown",
            known: false,
            avg: 0,
            low: 0,
            high: 0,
            asOf: null,
            reportCount: null,
          }}
        />
      </Section>

      <Section title="Your rights, price history and reported note (made-up)">
        <YourRights
          rules={[
            {
              id: "r1",
              state: "TX",
              city: null,
              title: "Example rule",
              body: "One plain sentence about the rule.",
              effective_date: null,
              source_name: "Example source",
              source_url: "https://example.com",
              last_checked: "2026-12-01",
              sort: 1,
            },
          ]}
        />
        <div className="mt-6">
          <PriceHistory
            rows={[
              { plan_name: "1 bed", rent_usd: 1149, recorded_on: "2026-11-01" },
              { plan_name: "1 bed", rent_usd: 1269, recorded_on: "2026-12-01" },
            ]}
          />
        </div>
        <ReportedNote
          building={{ id: "x", self_reported_on: "2026-12-01" } as unknown as Building}
        />
        <ReportedNote
          building={{ id: "x", self_reported_on: null } as unknown as Building}
        />
      </Section>

      <Section title="Filter chips">
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex min-h-11 items-center rounded-full border border-text bg-text px-3.5 text-sm font-medium text-bg">
            Selected
          </span>
          <span className="inline-flex min-h-11 items-center rounded-full border border-border-strong bg-surface px-3.5 text-sm font-medium">
            Not selected
          </span>
        </div>
      </Section>

      <Section title="Map (made-up pins)">
        <LazyMap
          pins={[
            {
              id: "a",
              name: "Sample building A",
              latitude: 32.961,
              longitude: -96.729,
              label: "$1,184",
            },
            {
              id: "b",
              name: "Sample building B",
              latitude: 33.019,
              longitude: -96.73,
              label: "$1,420",
            },
            {
              id: "c",
              name: "Sample community, prices not verified yet",
              latitude: 33.0,
              longitude: -96.76,
              unverified: true,
            },
          ]}
          summary="Two sample buildings and UT Dallas."
          className="h-72"
        />
        <p className="mt-2 text-sm text-text-muted">
          Teal pins are buildings (tap to open). Grey dots are real places whose prices
          aren&apos;t verified yet. The white pin is UT Dallas. Tiles from OpenFreeMap;
          data © OpenStreetMap contributors.
        </p>
      </Section>

      <Section title="Where to measure distances from">
        <LocateButton />
        <p className="mt-3 text-sm text-text-muted">
          Either the device location (asked only when pressed) or a ZIP code for people
          who have not moved yet. Kept in this tab only.
        </p>
      </Section>

      <Section title="Approval fit: four states">
        <div className="grid gap-x-6 sm:grid-cols-2">
          <FitDisplay
            fit={{ level: "good", reason: "Accepts a passport and no US credit." }}
          />
          <FitDisplay
            fit={{ level: "guarantor", reason: "Needs a guarantor at your income." }}
          />
          <FitDisplay
            fit={{ level: "unlikely", reason: "This building requires an SSN." }}
            alternative={{ name: "Sample Flats", href: "#" }}
          />
          <FitUnconfirmed />
        </div>
        <p className="mt-3 text-sm text-text-muted">
          Ink stamps (components/ui/Stamp.tsx): always an icon, a label and one line of
          reason. Green, amber and soft-rose ink; &ldquo;Rules not confirmed&rdquo; is a
          dashed, straight outline because nothing has been decided.
        </p>
      </Section>

      <Section title="Every charge (made-up numbers)">
        <EveryCharge
          building={
            {
              website: null,
              last_verified: "2026-12-01",
              building_fees: [{ id: "f1", name: "Valet trash", monthly_usd: 25 }],
              application_fee_usd: 50,
              charges: [
                { when: "usage", name: "Water", amount: "Amount not published" },
                { when: "optional", name: "Parking", amount: "$25/mo" },
              ],
            } as unknown as Building
          }
        />
      </Section>

      <Section title="Section bar">
        <div className="mt-4">
          <SectionNav
            items={[
              { id: "a", label: "Plans" },
              { id: "b", label: "Location" },
              { id: "c", label: "Safety" },
              { id: "d", label: "Fees" },
              { id: "e", label: "Move-in cash" },
              { id: "f", label: "Apply" },
            ]}
          />
        </div>
      </Section>

      <Section title="Location with nearby tabs (made-up places)">
        <BuildingLocation
          pin={{ id: "x", name: "Sample building", latitude: 33.0, longitude: -96.75 }}
          miles={2.2}
          places={[
            ["grocery", "Sample Market", 0.004, 0.006],
            ["grocery", "Corner Grocer", -0.006, 0.003],
            ["bus_stop", "Main St Stop", 0.002, -0.004],
            ["bus_stop", "Oak Ave Stop", 0.0025, -0.0035],
            ["bus_stop", "Oak Ave Stop 2", 0.003, -0.003],
            ["gym", "Sample Fitness", -0.004, -0.006],
            ["cafe", "Sample Coffee", 0.007, 0.002],
            ["restaurant", "Sample Diner", -0.003, 0.008],
            ["school", "Sample Elementary", 0.009, -0.007],
            ["bank", "Sample Bank", -0.008, 0.001],
          ].map(([kind, name, dLat, dLng], i) => ({
            id: `p${i}`,
            kind: kind as "grocery",
            name: name as string,
            latitude: 33.0 + (dLat as number),
            longitude: -96.75 + (dLng as number),
          }))}
        />
      </Section>

      <Section title="Drive to places that matter (made-up building)">
        <DriveToPlaces
          buildingId="00000000-0000-4000-8000-000000000000"
          from={{ latitude: 32.961, longitude: -96.729 }}
          initial={{
            source: "sample",
            points: [
              { hour: 6, minutes: 17 },
              { hour: 7, minutes: 27 },
              { hour: 8, minutes: 34 },
              { hour: 9, minutes: 26 },
              { hour: 10, minutes: 19 },
              { hour: 12, minutes: 18 },
              { hour: 14, minutes: 20 },
              { hour: 16, minutes: 28 },
              { hour: 17, minutes: 36 },
              { hour: 18, minutes: 31 },
              { hour: 19, minutes: 22 },
              { hour: 21, minutes: 16 },
            ],
          }}
        />
      </Section>

      <Section title="Traffic chart (made-up numbers)">
        <TrafficChart
          destination="UT Dallas"
          points={[
            { hour: 6, minutes: 17 },
            { hour: 7, minutes: 27 },
            { hour: 8, minutes: 34 },
            { hour: 9, minutes: 26 },
            { hour: 10, minutes: 19 },
            { hour: 12, minutes: 18 },
            { hour: 14, minutes: 20 },
            { hour: 16, minutes: 28 },
            { hour: 17, minutes: 36 },
            { hour: 18, minutes: 31 },
            { hour: 19, minutes: 22 },
            { hour: 21, minutes: 16 },
          ]}
        />
      </Section>

      <Section title="Motion">
        <p className="mb-3 text-sm text-text-muted">
          Short and gentle: items fade up 12px in 0.35s, a little later one after another.
          Turned off for people who choose &quot;reduce motion&quot;. Presets live in
          components/motion/Reveal.tsx.
        </p>
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <RevealBlock
              key={i}
              index={i}
              className="rounded-md bg-surface-muted p-3 text-sm"
            >
              Item {i + 1} fades up
            </RevealBlock>
          ))}
        </div>
      </Section>

      <Section title="Trust">
        <TrustNotes />
      </Section>

      <Section title="Help and info">
        <InfoNote>
          Real cost = base rent + required monthly fees − deals over the lease.
        </InfoNote>
        <Tip summary="What's a guarantor?" className="mt-3">
          <p>Someone who promises to pay if you can&apos;t.</p>
        </Tip>
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card as="section" className="p-5 sm:p-6">
      <h2 className="mb-4 text-lg font-bold">{title}</h2>
      {children}
    </Card>
  );
}
