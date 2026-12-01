import type { Metadata } from "next";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { KeyRound, LogIn } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { TutorWorkspace, type TutorWorkspaceProps } from "@/components/tutor/tutor-workspace";
import { getOllamaConfig } from "@/lib/ai/ollama-config";
import { getOllamaStatus } from "@/lib/ai/ollama-status";
import { getServerSupabase } from "@/lib/supabase/server";
import { getLessonContext, lessonIndex } from "@/features/curriculum/catalog";
import { getTutorAccess } from "@/features/tutor/access";
import { getConversationMessages, listConversations } from "@/features/tutor/cloud";
import { localize } from "@/types/content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("tutor");
  return { title: t("title") };
}

function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function TutorPage({ searchParams }: PageProps<"/tutor">) {
  const t = await getTranslations("tutor");
  const locale = await getLocale();
  const params = await searchParams;
  const access = await getTutorAccess();

  const header = (
    <div>
      <h1 className="text-xl font-semibold tracking-tight text-fg">{t("title")}</h1>
      <p className="mt-0.5 text-sm text-muted">{t("subtitle")}</p>
    </div>
  );

  if (access.kind === "signed-out") {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        {header}
        <EmptyState
          icon={LogIn}
          title={t("access.signedOutTitle")}
          description={t("access.signedOutBody")}
          action={
            <Link href="/login?next=/tutor" className={buttonClasses("primary", "sm")}>
              {t("access.signIn")}
            </Link>
          }
        />
      </div>
    );
  }

  if (access.kind === "disabled") {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        {header}
        <EmptyState
          icon={KeyRound}
          title={t("access.disabledTitle")}
          description={
            <>
              {t("access.disabledBody")}{" "}
              <code className="rounded-sm bg-sunken px-1 font-mono">TUTOR_DEMO_MODE=on</code>{" "}
              {t("access.disabledWarning")}
            </>
          }
        />
      </div>
    );
  }

  let contextLength = 4096;
  let preferredModel: string | null = null;
  try {
    const config = getOllamaConfig();
    contextLength = config.contextLength;
    preferredModel = config.preferredModel;
  } catch {
    // Reported as "misconfigured" by the status check below.
  }
  const status = await getOllamaStatus();

  const requestedLesson = single(params.lesson);
  const initialLessonSlug = requestedLesson && getLessonContext(requestedLesson) ? requestedLesson : null;

  let initialConversations: TutorWorkspaceProps["initialConversations"] = [];
  let initialConversation: TutorWorkspaceProps["initialConversation"] = null;
  if (access.kind === "cloud") {
    const supabase = await getServerSupabase();
    if (supabase) {
      try {
        initialConversations = await listConversations(supabase);
        const requested = single(params.c);
        const summary = requested ? initialConversations.find((c) => c.id === requested) : undefined;
        if (summary) {
          const messages = await getConversationMessages(supabase, summary.id);
          if (messages) initialConversation = { id: summary.id, mode: summary.mode, lessonSlug: summary.lessonSlug, messages };
        }
      } catch {
        // Supabase unreachable: start with an empty list; sending still reports whether it saved.
      }
    }
  }

  const lessons = lessonIndex.map((ref) => ({ slug: ref.slug, title: localize(ref.title, locale), trackCode: ref.trackCode }));

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {header}
      <TutorWorkspace
        storage={access.kind}
        initialStatus={status}
        preferredModel={preferredModel}
        contextLength={contextLength}
        lessons={lessons}
        initialLessonSlug={initialLessonSlug}
        initialConversations={initialConversations}
        initialConversation={initialConversation}
      />
    </div>
  );
}
