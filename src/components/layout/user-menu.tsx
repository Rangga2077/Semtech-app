import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { LogIn } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import type { ProgressMode, SessionUser } from "@/lib/auth/session";
import { SignOutButton } from "./sign-out-button";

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
    <div className="flex items-center gap-2">
      <span className="hidden max-w-40 truncate text-xs text-muted md:inline" title={user.email ?? undefined}>
        {user.email}
      </span>
      <SignOutButton />
    </div>
  );
}
