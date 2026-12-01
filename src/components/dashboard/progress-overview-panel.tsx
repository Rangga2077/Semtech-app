import { getTranslations } from "next-intl/server";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { lessonIndex, moduleLessonMap } from "@/features/curriculum/catalog";
import { ProgressOverview } from "./progress-overview";

export async function ProgressOverviewPanel() {
  const t = await getTranslations("dashboard");
  return (
    <Panel aria-labelledby="overall-title">
      <PanelHeader code="PRG" title={<span id="overall-title">{t("overall.title")}</span>} />
      <PanelBody>
        <ProgressOverview lessons={[...lessonIndex]} modules={moduleLessonMap()} />
      </PanelBody>
    </Panel>
  );
}
