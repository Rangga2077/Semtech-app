import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { LogIn, LogOut } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { signOutAction } from "@/lib/auth/actions";
import type { ProgressMode, SessionUser } from "@/lib/auth/session";

/** Sign-in link or signed-in account with sign-out. Nothing in demo mode. */
export async function UserMenu({ mode, user }: { mode: ProgressMode; user: SessionUser | null }) {
  const t = await getTranslations("auth");
  if (mode === "device") return null;

  if (!user) {
    return (
      <Link href="/login" className={buttonClasses("secondary", "sm")}>
        <LogIn aria-hidden="true" className="h-3.5 w-3.5" />
        {t("signIn")}
      </Link>
    );
  }

  return (
    <form action={signOutAction} className="flex items-center gap-2">
      <span className="hidden max-w-40 truncate text-xs text-muted md:inline" title={user.email ?? undefined}>
        {user.email}
      </span>
      <button type="submit" className={buttonClasses("ghost", "icon")} aria-label={t("signOut")} title={t("signOut")}>
        <LogOut aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
      </button>
    </form>
  );
}
