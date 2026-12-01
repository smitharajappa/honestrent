// Every link in the header, the phone bar and the footer, in one place.

export type NavLink = { href: string; label: string; hint?: string };

/** The main things people come to do. */
export const MAIN_LINKS: NavLink[] = [
  { href: "/", label: "Find apartments" },
  { href: "/roommates", label: "Roommates" },
  {
    href: "/share-bill",
    label: "Real bills",
    hint: "Share yours and show what renters pay",
  },
  { href: "/plus", label: "Pricing", hint: "What's free and what a pass adds" },
];

/** Under "More". */
export const MORE_LINKS: NavLink[] = [
  {
    href: "/for-buildings",
    label: "For buildings",
    hint: "Report fees and approval rules",
  },
  {
    href: "/how-we-make-money",
    label: "How we make money",
    hint: "And why paying never changes the ranking",
  },
  { href: "/privacy", label: "Privacy", hint: "What we keep and what we never ask" },
];

/** Is this link the page (or the parent of the page) being shown? */
export function isActive(href: string, pathname: string): boolean {
  // A building page belongs to "Find apartments".
  if (href === "/") return pathname === "/" || pathname.startsWith("/buildings/");
  return pathname === href || pathname.startsWith(`${href}/`);
}
