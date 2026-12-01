"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";
import { getNavItem, isActivePath, type NavKey } from "./nav-items";

/**
 * One sidebar / drawer entry, addressed by key so Server Components can
 * render it (icon components cannot cross the server/client boundary).
 * Unavailable sections are labelled, not linked.
 */
export function NavLink({ navKey, onNavigate }: { navKey: NavKey; onNavigate?: () => void }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const item = getNavItem(navKey);
  const Icon = item.icon;
  const label = t(`items.${item.key}`);
  const base = "flex h-10 items-center gap-3 rounded-md px-3 text-sm";

  if (!item.available) {
    return (
      <span className={cn(base, "cursor-default text-subtle")} title={t("soonHint")} aria-disabled="true">
        <Icon aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={1.75} />
        <span className="flex-1 truncate">{label}</span>
        <span className="font-mono text-[10px] uppercase tracking-wider">{t("soon")}</span>
      </span>
    );
  }

  const active = isActivePath(pathname, item);
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        base,
        "transition-colors",
        active ? "bg-accent-soft font-medium text-fg" : "text-muted hover:bg-raised hover:text-fg",
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn("h-4 w-4 shrink-0", active ? "text-accent" : undefined)}
        strokeWidth={1.75}
      />
      <span className="truncate">{label}</span>
    </Link>
  );
}
