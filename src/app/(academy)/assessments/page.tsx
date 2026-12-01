import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AssessmentsOverview } from "@/components/assessments/assessments-overview";
import { tracks } from "@/data/curriculum/tracks";
import { getLessonContext, lessonIndex } from "@/features/curriculum/catalog";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("assessments");
  return { title: t("title") };
}

export default async function AssessmentsPage() {
  const t = await getTranslations("assessments");
  // Only counts reach the browser, never questions or answers.
  const questionCounts = Object.fromEntries(
    lessonIndex.map((ref) => [ref.slug, getLessonContext(ref.slug)?.lesson.knowledgeCheck.length ?? 0]),
  );

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-fg">{t("title")}</h1>
        <p className="mt-0.5 text-sm text-muted">{t("subtitle")}</p>
      </div>
      <AssessmentsOverview
        lessons={[...lessonIndex]}
        tracks={tracks.map((track) => ({ slug: track.slug, code: track.code, title: track.title }))}
        questionCounts={questionCounts}
      />
    </div>
  );
}
