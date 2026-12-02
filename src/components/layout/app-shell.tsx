import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import type { ProgressMode, SessionUser } from "@/lib/auth/session";
import type { Theme } from "@/lib/theme";
import { Header } from "./header";
import { MobileNav } from "./mobile-nav";
import { CacheOwnerGuard, OfflineBanner } from "./sync-status";
import { Sidebar } from "./sidebar";

export async function AppShell({
  children,
  theme,
  mode,
  user,
  cacheOwner,
}: {
  children: ReactNode;
  theme: Theme;
  mode: ProgressMode;
  user: SessionUser | null;
  /** Data mode + user id; cached offline pages are cleared when it changes. */
  cacheOwner: string;
}) {
  const t = await getTranslations("app");
  return (
    <div className="flex min-h-dvh">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-accent px-3 py-2 text-sm text-on-accent focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        {t("skipToContent")}
      </a>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header theme={theme} mode={mode} user={user} />
        <OfflineBanner />
        <CacheOwnerGuard owner={cacheOwner} />
        {/* Bottom padding clears the Android bottom bar. */}
        <main id="main" tabIndex={-1} className="min-w-0 flex-1 px-4 pb-24 pt-5 outline-none sm:px-6 lg:px-8 lg:pb-10">
          {children}
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
