import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Compass } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";

export async function NotFoundView() {
  const t = await getTranslations("notFound");
  return (
    <div className="mx-auto flex max-w-lg flex-col gap-3 py-10">
      <Compass aria-hidden="true" className="h-6 w-6 text-subtle" />
      <p className="font-mono text-xs text-subtle">404</p>
      <h1 className="text-xl font-semibold tracking-tight text-fg">{t("title")}</h1>
      <p className="text-sm leading-relaxed text-muted">{t("body")}</p>
      <div className="flex flex-wrap gap-2 pt-1">
        <Link href="/dashboard" className={buttonClasses("primary", "sm")}>
          {t("dashboard")}
        </Link>
        <Link href="/tracks" className={buttonClasses("secondary", "sm")}>
          {t("tracks")}
        </Link>
      </div>
    </div>
  );
}
