import { getTranslations } from "next-intl/server";
import { lessonIndex } from "@/features/curriculum/catalog";
import { QuizSummary } from "./quiz-summary";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";

export async function QuizPanel() {
  const t = await getTranslations("dashboard.quizzes");
  return (
    <Panel aria-labelledby="quiz-title">
      <PanelHeader code="QZ" title={<span id="quiz-title">{t("title")}</span>} />
      <PanelBody>
        <QuizSummary lessons={[...lessonIndex]} />
      </PanelBody>
    </Panel>
  );
}
