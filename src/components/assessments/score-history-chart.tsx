"use client";

import { useLocale, useTranslations } from "next-intl";
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { LessonRef } from "@/features/curriculum/catalog";
import { PASSING_SCORE, type QuizAttempt } from "@/features/assessments/types";

interface Point {
  n: number;
  score: number;
  title: string;
  date: string;
}

/**
 * Single-series line of quiz scores in the order they were taken. One series
 * needs no legend; the panel title names it. The pass mark is a recessive
 * reference line, not a second series.
 */
export function ScoreHistoryChart({ timeline, lessons }: { timeline: QuizAttempt[]; lessons: LessonRef[] }) {
  const t = useTranslations("assessments.chart");
  const locale = useLocale();
  const titles = new Map(lessons.map((l) => [l.slug, l.title[locale]]));
  const dateFormat = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const data: Point[] = timeline.map((a, i) => ({
    n: i + 1,
    score: a.score,
    title: titles.get(a.lessonSlug) ?? a.lessonSlug,
    date: dateFormat.format(new Date(a.completedAt)),
  }));

  return (
    <div className="h-64 w-full" role="img" aria-label={t("aria", { count: data.length })}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 12, right: 16, bottom: 4, left: -16 }}>
          <CartesianGrid stroke="var(--line)" strokeDasharray="0" vertical={false} />
          <XAxis
            dataKey="n"
            tick={{ fill: "var(--subtle)", fontSize: 11, fontFamily: "var(--font-mono)" }}
            tickLine={false}
            axisLine={{ stroke: "var(--line)" }}
            allowDecimals={false}
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tick={{ fill: "var(--subtle)", fontSize: 11, fontFamily: "var(--font-mono)" }}
            tickLine={false}
            axisLine={false}
            width={44}
          />
          <ReferenceLine
            y={PASSING_SCORE}
            stroke="var(--line-strong)"
            strokeDasharray="4 4"
            label={{ value: t("passMark", { score: PASSING_SCORE }), position: "insideTopRight", fill: "var(--muted)", fontSize: 11 }}
          />
          <Tooltip
            cursor={{ stroke: "var(--line-strong)", strokeWidth: 1 }}
            content={({ active, payload }) => {
              const point = active ? (payload?.[0]?.payload as Point | undefined) : undefined;
              if (!point) return null;
              return (
                <div className="rounded-md border border-line bg-overlay px-3 py-2 text-xs shadow-overlay">
                  <p className="font-medium text-fg">{point.title}</p>
                  <p className="numeric mt-0.5 text-muted">
                    {t("tooltip", { n: point.n, score: point.score })} · {point.date}
                  </p>
                </div>
              );
            }}
          />
          <Line
            type="linear"
            dataKey="score"
            stroke="var(--chart-1)"
            strokeWidth={2}
            dot={{ r: 4, fill: "var(--chart-1)", stroke: "var(--surface)", strokeWidth: 2 }}
            activeDot={{ r: 6, fill: "var(--chart-1)", stroke: "var(--surface)", strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
