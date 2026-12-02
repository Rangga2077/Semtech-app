"use client";

import type { FormEvent } from "react";
import { useTranslations } from "next-intl";
import { LogOut } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { signOutAction } from "@/lib/auth/actions";
import { clearOfflinePages } from "@/lib/pwa/offline-cache";
import { useUnsyncedCount } from "./sync-status";

/**
 * Sign-out with two safeguards: it asks first when changes have not
 * reached the cloud yet (they stay on this device for this account), and it
 * deletes cached pages, which can contain personal data.
 */
export function SignOutButton() {
  const t = useTranslations("auth");
  const unsynced = useUnsyncedCount();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (unsynced > 0 && !window.confirm(t("signOutUnsynced", { count: unsynced }))) return;
    await clearOfflinePages();
    await signOutAction();
  }

  return (
    <form onSubmit={(event) => void onSubmit(event)}>
      <button type="submit" className={buttonClasses("ghost", "icon")} aria-label={t("signOut")} title={t("signOut")}>
        <LogOut aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
      </button>
    </form>
  );
}
