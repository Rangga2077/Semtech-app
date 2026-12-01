import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Notebook } from "@/components/workspace/notebook";
import { getLessonContext, lessonIndex } from "@/features/curriculum/catalog";
import { localize } from "@/types/content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("notebook");
  return { title: t("title") };
}

function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function NotebookPage({ searchParams }: PageProps<"/notebook">) {
  const t = await getTranslations("notebook");
  const locale = await getLocale();
  const params = await searchParams;
  const lesson = single(params.lesson);
  const startNew = single(params.new) === "1";
  const note = single(params.note);

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-fg">{t("title")}</h1>
        <p className="mt-0.5 text-sm text-muted">{t("subtitle")}</p>
      </div>
      <Notebook
        lessons={lessonIndex.map((l) => ({ slug: l.slug, title: localize(l.title, locale), trackCode: l.trackCode }))}
        initialNoteId={note && /^[0-9a-f-]{36}$/.test(note) ? note : null}
        startNew={startNew}
        newForLesson={startNew && lesson && getLessonContext(lesson) ? lesson : null}
      />
    </div>
  );
}
