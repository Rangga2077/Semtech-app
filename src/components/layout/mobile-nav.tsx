"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Dialog } from "radix-ui";
import { Ellipsis, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/button";
import { NavLink } from "./nav-link";
import { isActivePath, navItems, type NavItem } from "./nav-items";

const primaryItems = navItems.filter((item) => item.primary);

function BottomBarItem({ item }: { item: NavItem }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const Icon = item.icon;
  const label = t(`items.${item.key}`);
  const classes = "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[11px]";

  if (!item.available) {
    return (
      <span className={cn(classes, "text-subtle")} aria-disabled="true" title={t("soonHint")}>
        <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
        <span className="max-w-full truncate px-1">{label}</span>
      </span>
    );
  }

  const active = isActivePath(pathname, item);
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(classes, active ? "text-accent" : "text-muted")}
    >
      <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
      <span className="max-w-full truncate px-1">{label}</span>
    </Link>
  );
}

/**
 * Android / small-screen navigation: a bottom bar with the four primary
 * sections and a "More" sheet listing everything.
 */
export function MobileNav() {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);

  return (
    <nav
      aria-label={t("label")}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="flex h-16 items-stretch">
        {primaryItems.map((item) => (
          <BottomBarItem key={item.key} item={item} />
        ))}
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[11px] text-muted">
            <Ellipsis aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
            <span>{t("more")}</span>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-40 bg-canvas/70" />
            <Dialog.Content
              aria-describedby={undefined}
              className="fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto rounded-t-lg border-t border-line bg-overlay p-3 pb-[calc(env(safe-area-inset-bottom)+12px)] shadow-overlay"
            >
              <div className="mb-2 flex items-center justify-between px-1">
                <Dialog.Title className="text-sm font-semibold text-fg">{t("label")}</Dialog.Title>
                <Dialog.Close asChild>
                  <Button variant="ghost" size="icon" aria-label={t("close")}>
                    <X aria-hidden="true" className="h-5 w-5" />
                  </Button>
                </Dialog.Close>
              </div>
              <ul className="space-y-0.5">
                {navItems.map((item) => (
                  <li key={item.key}>
                    <NavLink navKey={item.key} onNavigate={() => setOpen(false)} />
                  </li>
                ))}
              </ul>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </nav>
  );
}
