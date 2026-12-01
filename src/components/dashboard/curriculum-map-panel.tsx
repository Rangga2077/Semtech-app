import { getLocale, getTranslations } from "next-intl/server";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { totalTopicCount, tracks } from "@/data/curriculum/tracks";
import { localize } from "@/types/content";

export async function CurriculumMapPanel() {
  const t = await getTranslations("dashboard.curriculum");
  const locale = await getLocale();

  return (
    <Panel aria-labelledby="curriculum-title">
      <PanelHeader
        code="CUR"
        title={<span id="curriculum-title">{t("title")}</span>}
        description={t("summary", { tracks: tracks.length, topics: totalTopicCount })}
      />
      <ol className="grid divide-y divide-line sm:grid-cols-2 sm:divide-y-0">
        {tracks.map((track, index) => (
          <li
            key={track.slug}
            className={[
              "flex gap-3 px-4 py-3",
              // Two-column grid lines on sm+: border between rows and columns.
              index >= 2 ? "sm:border-t sm:border-line" : "",
              index % 2 === 1 ? "sm:border-l sm:border-line" : "",
            ].join(" ")}
          >
            <span className="mt-0.5 font-mono text-xs font-medium text-accent">{track.code}</span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-fg">{localize(track.title, locale)}</p>
              <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted">
                {localize(track.description, locale)}
              </p>
              <p className="numeric mt-1 font-mono text-[11px] text-subtle">{t("topics", { count: track.topics.length })}</p>
            </div>
          </li>
        ))}
      </ol>
    </Panel>
  );
}
