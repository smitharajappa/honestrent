"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId } from "react";
import { isActive, MAIN_LINKS, MORE_LINKS } from "@/lib/nav";
import { useShortlist } from "../shortlist/ShortlistContext";
import { cn } from "../ui/cn";
import { CompareIcon, HeartIcon, MenuIcon, SearchIcon, UsersIcon } from "../ui/icons";
import { CountBadge } from "./CountBadge";
import { MoreLinks } from "./MoreLinks";
import { useDisclosure } from "./useDisclosure";

// On a phone, "More" holds everything the bar has no room for.
const REST = [...MAIN_LINKS.filter((l) => l.hint), ...MORE_LINKS];

function itemClass(on: boolean) {
  return cn(
    "relative flex h-16 w-full flex-col items-center justify-center gap-1 text-xs font-semibold",
    // The current page: pen blue, plus a bar so it doesn't depend on color alone.
    on
      ? "text-brand-text before:absolute before:top-0 before:h-[3px] before:w-10 before:rounded-b-sm before:bg-brand"
      : "text-text-muted",
  );
}

/** The bar at the bottom of phones and tablets: the five things a thumb needs. */
export function BottomNav() {
  const pathname = usePathname();
  const { saved, compare, ready } = useShortlist();
  const { open, setOpen, root, trigger } = useDisclosure<HTMLLIElement>();
  const panelId = useId();
  const moreOn = REST.some((l) => isActive(l.href, pathname));

  const items = [
    { href: "/", label: "Search", icon: <SearchIcon className="size-5" /> },
    {
      href: "/saved",
      label: "Saved",
      icon: <HeartIcon className="size-5" filled={ready && saved.length > 0} />,
      count: saved.length,
      noun: "saved buildings",
    },
    {
      href: "/compare",
      label: "Compare",
      icon: <CompareIcon className="size-5" />,
      count: compare.length,
      noun: "picked to compare",
    },
    { href: "/roommates", label: "Roommates", icon: <UsersIcon className="size-5" /> },
  ];

  return (
    <nav
      aria-label="Main, bottom bar"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border-strong bg-surface lg:hidden print:hidden"
    >
      <ul className="mx-auto grid max-w-2xl grid-cols-5">
        {items.map((i) => {
          const on = isActive(i.href, pathname);
          return (
            <li key={i.href}>
              <Link
                href={i.href}
                aria-current={on ? "page" : undefined}
                className={itemClass(on)}
              >
                <span className="relative">
                  {i.icon}
                  {i.noun && (
                    <CountBadge count={ready ? (i.count ?? 0) : 0} noun={i.noun} />
                  )}
                </span>
                {i.label}
              </Link>
            </li>
          );
        })}
        <li ref={root}>
          <button
            ref={trigger}
            type="button"
            aria-expanded={open}
            aria-controls={open ? panelId : undefined}
            onClick={() => setOpen((v) => !v)}
            className={itemClass(moreOn)}
          >
            <MenuIcon className="size-5" />
            More
          </button>
          {open && (
            <div
              id={panelId}
              className="absolute right-2 bottom-full left-2 mb-2 max-h-[70vh] overflow-y-auto rounded-md border border-border-strong bg-surface shadow-raised sm:left-auto sm:w-80"
            >
              <MoreLinks
                links={REST}
                pathname={pathname}
                onNavigate={() => setOpen(false)}
              />
            </div>
          )}
        </li>
      </ul>
    </nav>
  );
}
