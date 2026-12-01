import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { StudySchedule } from "@/components/workspace/study-schedule";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("scheduler");
  return { title: t("title") };
}

export default async function SchedulePage() {
  const t = await getTranslations("scheduler");
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-fg">{t("title")}</h1>
        <p className="mt-0.5 text-sm text-muted">{t("subtitle")}</p>
      </div>
      <StudySchedule />
    </div>
  );
}
