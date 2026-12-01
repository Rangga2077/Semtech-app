import {
  Activity,
  Bot,
  CalendarDays,
  ClipboardCheck,
  FolderKanban,
  LayoutDashboard,
  Layers,
  Library,
  NotebookPen,
  type LucideIcon,
} from "lucide-react";
import type { Messages } from "@/lib/i18n/messages";

export type NavKey = keyof Messages["nav"]["items"];

export interface NavItem {
  key: NavKey;
  href: string;
  icon: LucideIcon;
  /** Unbuilt sections render as a labelled, non-clickable entry: never a dead link. */
  available: boolean;
  /** Shown in the Android bottom bar; the rest live under "More". */
  primary: boolean;
  /** Other route prefixes that belong to this section (e.g. lessons under Tracks). */
  alsoActiveOn?: readonly string[];
}

export const navItems: readonly NavItem[] = [
  { key: "dashboard", href: "/dashboard", icon: LayoutDashboard, available: true, primary: true },
  { key: "tracks", href: "/tracks", icon: Layers, available: true, primary: true, alsoActiveOn: ["/lessons"] },
  { key: "simulations", href: "/simulations", icon: Activity, available: true, primary: true },
  { key: "tutor", href: "/tutor", icon: Bot, available: true, primary: true },
  { key: "assessments", href: "/assessments", icon: ClipboardCheck, available: true, primary: false },
  { key: "projects", href: "/projects", icon: FolderKanban, available: false, primary: false },
  { key: "resources", href: "/resources", icon: Library, available: false, primary: false },
  { key: "notebook", href: "/notebook", icon: NotebookPen, available: false, primary: false },
  { key: "schedule", href: "/schedule", icon: CalendarDays, available: false, primary: false },
];

const navItemsByKey = new Map(navItems.map((item) => [item.key, item]));

export function getNavItem(key: NavKey): NavItem {
  const item = navItemsByKey.get(key);
  if (!item) throw new Error(`Unknown navigation key: ${key}`);
  return item;
}

function matches(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/** True when `pathname` is the item's route, one of its sub-routes, or a related route. */
export function isActivePath(pathname: string, item: Pick<NavItem, "href" | "alsoActiveOn">): boolean {
  return matches(pathname, item.href) || (item.alsoActiveOn ?? []).some((prefix) => matches(pathname, prefix));
}
