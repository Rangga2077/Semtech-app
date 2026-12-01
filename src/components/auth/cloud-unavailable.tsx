import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { CloudOff } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";

/** Shown on auth pages when Supabase is not configured (demo mode). */
export async function CloudUnavailable() {
  const t = await getTranslations("auth");
  return (
    <div className="space-y-3 rounded-lg border border-line bg-surface p-5">
      <CloudOff aria-hidden="true" className="h-6 w-6 text-subtle" strokeWidth={1.75} />
      <h1 className="text-lg font-semibold text-fg">{t("demoTitle")}</h1>
      <p className="text-sm leading-relaxed text-muted">{t("demoBody")}</p>
      <Link href="/dashboard" className={buttonClasses("primary")}>
        {t("continueDemo")}
      </Link>
    </div>
  );
}
