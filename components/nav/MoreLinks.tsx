import Link from "next/link";
import { isActive, type NavLink } from "@/lib/nav";
import { InfoIcon, BuildingIcon, LockIcon, ReceiptIcon, TagIcon } from "../ui/icons";

const ICONS: Record<string, (p: { className?: string }) => React.ReactNode> = {
  "/share-bill": ReceiptIcon,
  "/plus": TagIcon,
  "/for-buildings": BuildingIcon,
  "/how-we-make-money": InfoIcon,
  "/privacy": LockIcon,
};

/** The list inside "More": an icon, the page and a few words on what it is. */
export function MoreLinks({
  links,
  pathname,
  onNavigate,
}: {
  links: NavLink[];
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <ul className="p-2">
      {links.map((l) => {
        const Icon = ICONS[l.href] ?? InfoIcon;
        const on = isActive(l.href, pathname);
        return (
          <li key={l.href}>
            <Link
              href={l.href}
              aria-current={on ? "page" : undefined}
              onClick={onNavigate}
              className={`flex min-h-12 items-center gap-3 rounded-md px-3 py-2 hover:bg-surface-muted ${
                on ? "bg-brand-soft" : ""
              }`}
            >
              <Icon
                className={`size-5 shrink-0 ${on ? "text-brand-text" : "text-text-muted"}`}
              />
              <span className="min-w-0">
                <span
                  className={`block text-sm font-semibold ${on ? "text-brand-text" : "text-text"}`}
                >
                  {l.label}
                </span>
                {l.hint && (
                  <span className="block text-xs text-text-muted">{l.hint}</span>
                )}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
