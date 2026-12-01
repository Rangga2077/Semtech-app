import { describe, expect, it } from "vitest";
import { totalTopicCount, tracks } from "@/data/curriculum/tracks";
import { defaultWeeklyPlan, weekdayOf, weekdays, weeklyPlanMinutes } from "@/data/schedule/default-plan";
import { projects } from "@/data/projects/projects";
import { clampPercent, formatMinutes, percentOf } from "@/lib/utils/format";

describe("curriculum outline", () => {
  it("has eight tracks with unique codes and slugs", () => {
    expect(tracks).toHaveLength(8);
    expect(new Set(tracks.map((t) => t.code)).size).toBe(8);
    expect(new Set(tracks.map((t) => t.slug)).size).toBe(8);
  });

  it("is fully bilingual", () => {
    for (const track of tracks) {
      for (const text of [track.title, track.description, ...track.topics]) {
        expect(text.en.trim()).not.toBe("");
        expect(text.id.trim()).not.toBe("");
      }
    }
  });

  it("counts topics", () => {
    expect(totalTopicCount).toBe(tracks.reduce((n, t) => n + t.topics.length, 0));
  });

  it("links every project to an existing track", () => {
    const slugs = new Set(tracks.map((t) => t.slug));
    expect(projects).toHaveLength(6);
    for (const project of projects) expect(slugs.has(project.trackSlug)).toBe(true);
  });
});

describe("default weekly plan", () => {
  it("covers each day once and totals 7 h 30 min", () => {
    expect(defaultWeeklyPlan.map((s) => s.day)).toEqual([...weekdays]);
    expect(weeklyPlanMinutes(defaultWeeklyPlan)).toBe(450);
  });

  it("resolves the weekday in the learner's time zone", () => {
    // 2026-11-29 18:00 UTC is Monday 02:00 in Taipei.
    const instant = new Date("2026-11-29T18:00:00Z");
    expect(weekdayOf(instant, "UTC")).toBe("sun");
    expect(weekdayOf(instant, "Asia/Taipei")).toBe("mon");
  });
});

describe("format helpers", () => {
  const units = { hour: "h", minute: "min" };

  it("formats minutes", () => {
    expect(formatMinutes(45, units)).toBe("45 min");
    expect(formatMinutes(120, units)).toBe("2 h");
    expect(formatMinutes(450, units)).toBe("7 h 30 min");
    expect(formatMinutes(-5, units)).toBe("0 min");
  });

  it("clamps percentages", () => {
    expect(clampPercent(150)).toBe(100);
    expect(clampPercent(-1)).toBe(0);
    expect(clampPercent(Number.NaN)).toBe(0);
    expect(percentOf(1, 3)).toBe(33);
    expect(percentOf(5, 0)).toBe(0);
  });
});
