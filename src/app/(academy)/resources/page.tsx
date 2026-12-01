import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Library } from "lucide-react";
import { ResourceLibrary } from "@/components/workspace/resource-library";
import { tracks } from "@/data/curriculum/tracks";
import { lessonIndex } from "@/features/curriculum/catalog";
import { library } from "@/features/resources/library";
import { localize } from "@/types/content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("resources");
  return { title: t("title") };
}

export default async function ResourcesPage() {
  const t = await getTranslations("resources");
  const locale = await getLocale();
  const verified = library.filter((r) => r.verifiedOn).length;
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-fg">{t("title")}</h1>
        <p className="mt-0.5 text-sm text-muted">{t("subtitle", { count: library.length, verified })}</p>
      </div>
      <p className="flex items-start gap-2 rounded-md border border-line bg-surface p-3 text-xs leading-relaxed text-muted">
        <Library aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-subtle" />
        {t("disclaimer")}
      </p>
      <ResourceLibrary
        tracks={tracks.map((tr) => ({ slug: tr.slug, code: tr.code, title: localize(tr.title, locale) }))}
        lessonTitles={Object.fromEntries(lessonIndex.map((l) => [l.slug, localize(l.title, locale)]))}
      />
    </div>
  );
}
