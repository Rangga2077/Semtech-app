import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { WifiOff } from "lucide-react";
import { CachedPages } from "@/components/pwa/cached-pages";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("offline");
  return { title: t("pageTitle"), robots: { index: false } };
}

/**
 * Shown by the service worker when a page is requested offline and no copy
 * is cached. It is precached at install, so it contains no personal data.
 */
export default async function OfflinePage() {
  const t = await getTranslations("offline");
  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-5 px-4 py-10">
      <div className="space-y-2">
        <WifiOff aria-hidden="true" className="h-6 w-6 text-warning" />
        <h1 className="text-xl font-semibold tracking-tight text-fg">{t("pageTitle")}</h1>
        <p className="text-sm leading-relaxed text-muted">{t("pageBody")}</p>
      </div>
      <section aria-labelledby="works-title" className="space-y-2 rounded-lg border border-line bg-surface p-4">
        <h2 id="works-title" className="text-sm font-semibold text-fg">{t("worksTitle")}</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
          <li>{t("works.lessons")}</li>
          <li>{t("works.simulators")}</li>
          <li>{t("works.drafts")}</li>
        </ul>
        <h2 className="pt-2 text-sm font-semibold text-fg">{t("needsTitle")}</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
          <li>{t("needs.tutor")}</li>
          <li>{t("needs.quizzes")}</li>
          <li>{t("needs.resources")}</li>
          <li>{t("needs.sync")}</li>
        </ul>
      </section>
      <CachedPages />
    </main>
  );
}
