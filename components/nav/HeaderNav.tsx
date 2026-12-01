"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId } from "react";
import { isActive, MAIN_LINKS, MORE_LINKS } from "@/lib/nav";
import { useAuth } from "../auth/AuthContext";
import { ProfileMenu } from "../auth/ProfileMenu";
import { useShortlist } from "../shortlist/ShortlistContext";
import { ButtonLink } from "../ui/Button";
import { cn } from "../ui/cn";
import { ChevronDownIcon, CompareIcon, HeartIcon } from "../ui/icons";
import { CountBadge } from "./CountBadge";
import { PassChip } from "./PassChip";
import { MoreLinks } from "./MoreLinks";
import { useDisclosure } from "./useDisclosure";

// The line under the current page sits on the header's own bottom edge.
const tab =
  "relative inline-flex h-16 items-center gap-1 px-3 text-sm font-semibold whitespace-nowrap " +
  "after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-t-sm";

function tabClass(on: boolean) {
  return cn(
    tab,
    on
      ? "text-brand-text after:bg-brand"
      : "text-text-muted hover:text-text hover:after:bg-border-strong",
  );
}

/** Main pages, on laptops. Phones use BottomNav instead. */
export function MainNav() {
  const pathname = usePathname();
  const { open, setOpen, root, trigger } = useDisclosure<HTMLLIElement>();
  const panelId = useId();
  const moreOn = MORE_LINKS.some((l) => isActive(l.href, pathname));

  return (
    <nav aria-label="Main" className="hidden lg:block">
      <ul className="flex">
        {MAIN_LINKS.map((l) => {
          const on = isActive(l.href, pathname);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={on ? "page" : undefined}
                className={tabClass(on)}
              >
                {l.label}
              </Link>
            </li>
          );
        })}
        <li ref={root} className="relative">
          <button
            ref={trigger}
            type="button"
            aria-expanded={open}
            aria-controls={open ? panelId : undefined}
            onClick={() => setOpen((v) => !v)}
            className={tabClass(moreOn)}
          >
            More
            <ChevronDownIcon
              className={`size-4 transition-transform duration-150 ${open ? "rotate-180" : ""}`}
            />
          </button>
          {open && (
            <div
              id={panelId}
              className="absolute top-full right-0 z-50 mt-1 w-80 rounded-md border border-border-strong bg-surface shadow-raised"
            >
              <MoreLinks
                links={MORE_LINKS}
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

/** Saved, Compare and the account, on the right. Phones keep only the account here. */
export function HeaderTools() {
  const pathname = usePathname();
  const { saved, compare, ready } = useShortlist();
  const { user, ready: authReady, available } = useAuth();
  const tools = [
    {
      href: "/saved",
      label: "Saved",
      count: saved.length,
      noun: "saved buildings",
      icon: <HeartIcon className="size-5" filled={ready && saved.length > 0} />,
    },
    {
      href: "/compare",
      label: "Compare",
      count: compare.length,
      noun: "picked to compare",
      icon: <CompareIcon className="size-5" />,
    },
  ];

  return (
    <div className="flex items-center gap-1">
      <nav aria-label="Your shortlist" className="hidden lg:block">
        <ul className="flex">
          {tools.map((t) => {
            const on = isActive(t.href, pathname);
            return (
              <li key={t.href}>
                <Link
                  href={t.href}
                  title={t.label}
                  aria-current={on ? "page" : undefined}
                  className={cn(tabClass(on), "gap-2")}
                >
                  <span className="relative">
                    {t.icon}
                    <CountBadge count={ready ? t.count : 0} noun={t.noun} />
                  </span>
                  <span className="sr-only xl:not-sr-only xl:ml-1">{t.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {/* Keeps its size while we find out who is signed in, so nothing jumps. */}
      <div className="flex min-h-11 min-w-11 items-center justify-end lg:ml-2 lg:border-l lg:border-border lg:pl-4">
        {available &&
          authReady &&
          (user ? (
            <>
              <PassChip />
              <ProfileMenu />
            </>
          ) : (
            <ButtonLink href="/sign-in" variant="secondary">
              Sign in
            </ButtonLink>
          ))}
      </div>
    </div>
  );
}
