import Link from "next/link";
import { MAIN_LINKS, MORE_LINKS, type NavLink } from "@/lib/nav";
import { HeaderTools, MainNav } from "./nav/HeaderNav";
import { Logo } from "./ui/Logo";
import { ShieldIcon } from "./ui/icons";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border-strong bg-surface print:hidden">
      <div className="page-container flex h-16 items-center gap-6">
        <Link
          href="/"
          aria-label="Honest Rent, home"
          className="group/logo shrink-0 rounded-lg"
        >
          <Logo />
        </Link>
        <MainNav />
        <div className="ml-auto">
          <HeaderTools />
        </div>
      </div>
    </header>
  );
}

const YOURS: NavLink[] = [
  { href: "/saved", label: "Saved" },
  { href: "/compare", label: "Compare" },
];

const GROUPS: { title: string; links: NavLink[] }[] = [
  { title: "For renters", links: MAIN_LINKS },
  { title: "Your shortlist", links: YOURS },
  { title: "About", links: MORE_LINKS },
];

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border print:hidden">
      <div className="page-container grid gap-8 py-10 text-sm text-text-muted lg:grid-cols-[1.4fr_2fr]">
        <div className="max-w-md space-y-3">
          <p className="flex items-start gap-2">
            <ShieldIcon className="mt-0.5 size-4 shrink-0 text-success-text" />
            <span>
              <strong className="font-semibold text-text">
                We never rank by who pays us.
              </strong>{" "}
              Results are ordered only by real cost and how likely you are to be approved.
            </span>
          </p>
          <p>
            Prices are entered by hand and can change. Always confirm with the building
            before you apply.
          </p>
          <p>
            Your approval answers stay in this browser tab. Saved and compared buildings
            stay on this device.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-6 sm:grid-cols-3">
          {GROUPS.map((g) => (
            <div key={g.title}>
              <p className="font-semibold text-text">{g.title}</p>
              <ul className="mt-1">
                {g.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="inline-flex min-h-11 items-center hover:text-text hover:underline"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </footer>
  );
}
