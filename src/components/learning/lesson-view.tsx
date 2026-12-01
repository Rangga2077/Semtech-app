import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { AlertTriangle, ArrowDown, ExternalLink, Info, Lightbulb } from "lucide-react";
import type { Lesson, LessonSection } from "@/features/curriculum/types";
import { sectionAnchor } from "@/features/curriculum/types";
import { localizeDeep } from "@/features/curriculum/localize-content";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils/cn";
import { diagrams } from "./diagrams";
import { KnowledgeCheck } from "./knowledge-check";

function Section({ id, title, children }: { id: LessonSection; title: string; children: ReactNode }) {
  return (
    <section id={sectionAnchor(id)} data-section={id} aria-labelledby={`${sectionAnchor(id)}-title`} className="scroll-mt-20">
      <h2 id={`${sectionAnchor(id)}-title`} className="mb-3 border-b border-line pb-2 text-base font-semibold text-fg">
        {title}
      </h2>
      <div className="space-y-3 text-[15px] leading-7 text-fg">{children}</div>
    </section>
  );
}

const calloutStyle = {
  analogy: { icon: Lightbulb, classes: "border-info/40 bg-info-soft", iconClass: "text-info" },
  note: { icon: Info, classes: "border-line-strong bg-raised", iconClass: "text-muted" },
  safety: { icon: AlertTriangle, classes: "border-warning/50 bg-warning-soft", iconClass: "text-warning" },
} as const;

/** The full lesson body, every section rendered from structured content. */
export async function LessonView({ lesson, locale }: { lesson: Lesson; locale: Locale }) {
  const t = await getTranslations("lesson");
  const l = localizeDeep(lesson, locale);

  return (
    <article className="space-y-10">
      <Section id="introduction" title={t("sections.introduction")}>
        {l.introduction.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </Section>

      <Section id="objectives" title={t("sections.objectives")}>
        <p className="text-sm text-muted">{t("objectivesLead")}</p>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-accent">
          {l.objectives.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </Section>

      <Section id="explanation" title={t("sections.explanation")}>
        {l.explanation.map((block, index) => {
          const key = `${block.type}-${index}`;
          switch (block.type) {
            case "heading":
              return (
                <h3 key={key} className="pt-3 text-[15px] font-semibold text-fg">
                  {block.text}
                </h3>
              );
            case "paragraph":
              return <p key={key}>{block.text}</p>;
            case "callout": {
              const style = calloutStyle[block.tone];
              const Icon = style.icon;
              return (
                <aside key={key} className={cn("flex gap-3 rounded-md border p-3 text-sm leading-relaxed", style.classes)}>
                  <Icon aria-hidden="true" className={cn("mt-0.5 h-4 w-4 shrink-0", style.iconClass)} />
                  <div>
                    <p className="mb-0.5 font-mono text-[11px] uppercase tracking-wider text-subtle">{t(`callouts.${block.tone}`)}</p>
                    <p>{block.text}</p>
                  </div>
                </aside>
              );
            }
            case "flow":
              return (
                <figure key={key} className="rounded-md border border-line bg-sunken p-4">
                  <ol className="mx-auto flex max-w-md flex-col items-stretch">
                    {block.steps.map((step, stepIndex) => (
                      <li key={step} className="flex flex-col items-center">
                        <span className="flex min-h-11 w-full items-center gap-3 rounded-md border border-line-strong bg-raised px-3 py-2 text-sm leading-snug text-fg">
                          <span className="font-mono text-[11px] text-accent">{String(stepIndex + 1).padStart(2, "0")}</span>
                          {step}
                        </span>
                        {stepIndex < block.steps.length - 1 ? (
                          <ArrowDown aria-hidden="true" className="my-1 h-4 w-4 shrink-0 text-subtle" />
                        ) : null}
                      </li>
                    ))}
                  </ol>
                  <figcaption className="mt-3 text-center text-xs text-muted">
                    <span className="mr-1.5 font-mono text-subtle">{t("figure")}</span>
                    {block.caption}
                  </figcaption>
                </figure>
              );
            case "code":
              return (
                <figure key={key} className="overflow-hidden rounded-md border border-line">
                  <div className="flex items-center justify-between border-b border-line bg-raised px-3 py-1.5">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-subtle">{block.language}</span>
                  </div>
                  <pre className="overflow-x-auto bg-sunken p-3 text-[13px] leading-6">
                    <code className="font-mono text-fg">{block.code}</code>
                  </pre>
                  <figcaption className="border-t border-line px-3 py-2 text-xs text-muted">{block.caption}</figcaption>
                </figure>
              );
            case "vocabulary":
              return (
                <div key={key} className="overflow-x-auto rounded-md border border-line">
                  <table className="w-full min-w-[32rem] text-left text-sm">
                    <caption className="sr-only">{t("vocabulary.caption")}</caption>
                    <thead className="bg-raised text-xs text-subtle">
                      <tr>
                        <th scope="col" className="px-3 py-2 font-medium">{t("vocabulary.hanzi")}</th>
                        <th scope="col" className="px-3 py-2 font-medium">{t("vocabulary.pinyin")}</th>
                        <th scope="col" className="px-3 py-2 font-medium">Bahasa Indonesia</th>
                        <th scope="col" className="px-3 py-2 font-medium">English</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {lesson.explanation[index]?.type === "vocabulary"
                        ? (lesson.explanation[index] as Extract<Lesson["explanation"][number], { type: "vocabulary" }>).entries.map((entry) => (
                            <tr key={entry.hanzi}>
                              <td lang="zh-Hant" className="px-3 py-2 text-lg text-fg">{entry.hanzi}</td>
                              <td className="px-3 py-2 font-mono text-accent">{entry.pinyin}</td>
                              <td className="px-3 py-2 text-fg">{entry.meaning.id}</td>
                              <td className="px-3 py-2 text-muted">{entry.meaning.en}</td>
                            </tr>
                          ))
                        : null}
                    </tbody>
                  </table>
                </div>
              );
            case "diagram": {
              const Diagram = diagrams[block.diagram];
              return (
                <figure key={key} className="rounded-md border border-line bg-sunken p-4">
                  <div className="flex justify-center">
                    <Diagram locale={locale} title={block.caption} />
                  </div>
                  <figcaption className="mt-3 text-center text-xs text-muted">
                    <span className="mr-1.5 font-mono text-subtle">{t("figure")}</span>
                    {block.caption}
                  </figcaption>
                </figure>
              );
            }
          }
        })}
      </Section>

      <Section id="terminology" title={t("sections.terminology")}>
        <dl className="divide-y divide-line rounded-md border border-line">
          {l.terminology.map((term) => (
            <div key={term.term} className="grid gap-1 px-3 py-2.5 sm:grid-cols-[minmax(0,12rem)_1fr] sm:gap-4">
              <dt className="text-sm font-semibold text-fg">{term.term}</dt>
              <dd className="text-sm text-muted">{term.definition}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {l.equations.length > 0 ? (
      <Section id="equations" title={t("sections.equations")}>
        {l.equations.map((eq) => (
          <div key={eq.expression} className="rounded-md border border-line bg-raised p-4">
            <p className="overflow-x-auto font-mono text-lg font-medium text-accent">{eq.expression}</p>
            <p className="mt-1 text-sm text-muted">{eq.meaning}</p>
            <table className="mt-3 w-full text-left text-sm">
              <caption className="sr-only">{t("variables")}</caption>
              <thead>
                <tr className="text-xs text-subtle">
                  <th scope="col" className="py-1 pr-3 font-medium">{t("symbol")}</th>
                  <th scope="col" className="py-1 pr-3 font-medium">{t("quantity")}</th>
                  <th scope="col" className="py-1 font-medium">{t("unit")}</th>
                </tr>
              </thead>
              <tbody>
                {eq.variables.map((v) => (
                  <tr key={v.symbol} className="border-t border-line">
                    <td className="py-1.5 pr-3 font-mono text-fg">{v.symbol}</td>
                    <td className="py-1.5 pr-3 text-muted">{v.name}</td>
                    <td className="py-1.5 font-mono text-muted">{v.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </Section>
      ) : null}

      <Section id="examples" title={t("sections.examples")}>
        {l.workedExamples.map((ex, i) => (
          <div key={ex.title} className="rounded-md border border-line p-4">
            <p className="text-sm font-semibold text-fg">
              <span className="mr-2 font-mono text-xs text-subtle">{t("exampleLabel", { n: i + 1 })}</span>
              {ex.title}
            </p>
            <p className="mt-2 text-sm">{ex.problem}</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted marker:font-mono marker:text-subtle">
              {ex.steps.map((step) => (
                <li key={step} className="font-mono">{step}</li>
              ))}
            </ol>
            <p className="mt-3 text-sm">
              <span className="font-mono text-xs uppercase tracking-wider text-subtle">{t("answer")}</span>{" "}
              <strong className="font-semibold text-success">{ex.answer}</strong>
            </p>
          </div>
        ))}
      </Section>

      <Section id="applications" title={t("sections.applications")}>
        <ul className="space-y-2">
          {l.applications.map((a) => (
            <li key={a} className="rounded-md border border-line bg-raised p-3 text-sm leading-relaxed">{a}</li>
          ))}
        </ul>
      </Section>

      <Section id="mistakes" title={t("sections.mistakes")}>
        <ul className="space-y-2">
          {l.commonMistakes.map((m) => (
            <li key={m.mistake} className="rounded-md border border-line p-3 text-sm">
              <p className="text-danger">
                <span className="mr-1.5 font-mono text-xs uppercase tracking-wider">{t("mistake")}</span>
                {m.mistake}
              </p>
              <p className="mt-1 text-fg">
                <span className="mr-1.5 font-mono text-xs uppercase tracking-wider text-success">{t("instead")}</span>
                {m.correction}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="exercises" title={t("sections.exercises")}>
        <ol className="space-y-3">
          {l.exercises.map((ex, i) => (
            <li key={ex.prompt} className="rounded-md border border-line p-4 text-sm">
              <p>
                <span className="mr-2 font-mono text-xs text-subtle">{t("exerciseLabel", { n: i + 1 })}</span>
                {ex.prompt}
              </p>
              {ex.hint ? (
                <details className="mt-2 text-muted">
                  <summary className="cursor-pointer text-xs text-accent">{t("showHint")}</summary>
                  <p className="mt-1">{ex.hint}</p>
                </details>
              ) : null}
              <details className="mt-2">
                <summary className="cursor-pointer text-xs text-accent">{t("showSolution")}</summary>
                <p className="mt-1 text-fg">{ex.solution}</p>
              </details>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="check" title={t("sections.check")}>
        {/* Only questions and options reach the browser; answers stay on the server. */}
        <KnowledgeCheck
          lessonSlug={lesson.slug}
          questions={l.knowledgeCheck.map(({ question, options }) => ({ question, options }))}
        />
      </Section>

      <Section id="summary" title={t("sections.summary")}>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-accent">
          {l.summary.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </Section>

      <Section id="references" title={t("sections.references")}>
        <p className="text-xs text-muted">{t("referencesNote")}</p>
        <ul className="space-y-2">
          {lesson.references.map((ref) => (
            <li key={ref.url} className="text-sm">
              <a href={ref.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-1.5 text-accent underline-offset-4 hover:underline">
                <ExternalLink aria-hidden="true" className="mt-1 h-3.5 w-3.5 shrink-0" />
                <span>
                  {ref.title} <span className="text-muted">({ref.publisher})</span>
                </span>
              </a>
              <span className="ml-5 block text-xs text-subtle">{t("verifiedOn", { date: ref.verifiedOn })}</span>
            </li>
          ))}
        </ul>
      </Section>
    </article>
  );
}
