"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Languages } from "lucide-react";
import { locales, type Locale } from "@/lib/i18n/config";
import { setLocaleAction } from "@/lib/i18n/actions";
import { cn } from "@/lib/utils/cn";

/**
 * EN / ID segmented switch. Changing language only rewrites the locale
 * cookie and re-renders server components; client state such as
 * simulator settings or unsaved drafts is kept.
 */
export function LanguageSwitcher() {
  const t = useTranslations("header");
  const current = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function choose(locale: Locale) {
    if (locale === current || pending) return;
    startTransition(async () => {
      const result = await setLocaleAction(locale);
      if (result.ok) {
        document.documentElement.lang = locale;
        router.refresh();
      }
    });
  }

  return (
    <div role="group" aria-label={t("language")} className="flex items-center gap-1">
      <Languages aria-hidden="true" className="hidden h-4 w-4 text-subtle sm:block" strokeWidth={1.75} />
      <div className={cn("flex rounded-md border border-line-strong p-0.5", pending && "opacity-60")}>
        {locales.map((locale) => {
          const active = locale === current;
          return (
            <button
              key={locale}
              type="button"
              lang={locale}
              aria-pressed={active}
              aria-label={t(`languageNames.${locale}`)}
              disabled={pending}
              onClick={() => choose(locale)}
              className={cn(
                "h-8 min-w-9 rounded-sm px-2 font-mono text-xs font-medium uppercase transition-colors",
                active ? "bg-accent text-on-accent" : "text-muted hover:text-fg",
              )}
            >
              {locale}
            </button>
          );
        })}
      </div>
    </div>
  );
}
