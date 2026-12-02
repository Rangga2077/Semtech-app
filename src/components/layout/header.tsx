import { getTranslations } from "next-intl/server";
import { StatusBadge } from "@/components/ui/status-badge";
import type { ProgressMode, SessionUser } from "@/lib/auth/session";
import type { Theme } from "@/lib/theme";
import { Brand } from "./brand";
import { LanguageSwitcher } from "./language-switcher";
import { NetworkIndicator } from "./network-indicator";
import { SyncStatus } from "./sync-status";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";

export async function Header({ theme, mode, user }: { theme: Theme; mode: ProgressMode; user: SessionUser | null }) {
  const t = await getTranslations("header");
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-surface/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-surface/85">
      <div className="min-w-0 flex-1 lg:hidden">
        <Brand />
      </div>
      <div className="hidden flex-1 items-center gap-2 lg:flex">
        <NetworkIndicator />
        {mode === "device" ? (
          <span title={t("demoModeHint")}>
            <StatusBadge tone="info">{t("demoMode")}</StatusBadge>
          </span>
        ) : null}
        <SyncStatus />
      </div>
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <SyncStatus className="lg:hidden" />
        <LanguageSwitcher />
        <ThemeToggle initialTheme={theme} />
        <UserMenu mode={mode} user={user} />
      </div>
    </header>
  );
}
