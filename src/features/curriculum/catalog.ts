import { modulesByTrack } from "@/data/curriculum/structure";
import { tracks, type TrackDefinition } from "@/data/curriculum/tracks";
import type { LocalizedText } from "@/types/content";
import type { Lesson, ModuleDefinition } from "./types";

/** A lightweight, serialisable pointer to a lesson (safe to pass to Client Components). */
export interface LessonRef {
  slug: string;
  title: LocalizedText;
  estimatedMinutes: number;
  trackSlug: string;
  trackCode: string;
  moduleSlug: string;
  /** Position in the whole curriculum, 0-based. */
  order: number;
}

export interface LessonContext {
  lesson: Lesson;
  track: TrackDefinition;
  module: ModuleDefinition;
  previous: LessonRef | null;
  next: LessonRef | null;
}

export function getModules(trackSlug: string): readonly ModuleDefinition[] {
  return modulesByTrack[trackSlug] ?? [];
}

/** Every authored lesson in study order: track order, then module order, then lesson order. */
export const lessonIndex: readonly LessonRef[] = tracks.flatMap((track) =>
  getModules(track.slug).flatMap((module) =>
    module.lessons.map((lesson) => ({
      slug: lesson.slug,
      title: lesson.title,
      estimatedMinutes: lesson.estimatedMinutes,
      trackSlug: track.slug,
      trackCode: track.code,
      moduleSlug: module.slug,
      order: 0,
    })),
  ),
).map((ref, order) => ({ ...ref, order }));

const lessonsBySlug = new Map<string, { lesson: Lesson; track: TrackDefinition; module: ModuleDefinition }>();
for (const track of tracks) {
  for (const mod of getModules(track.slug)) {
    for (const lesson of mod.lessons) {
      if (lessonsBySlug.has(lesson.slug)) throw new Error(`Duplicate lesson slug: ${lesson.slug}`);
      lessonsBySlug.set(lesson.slug, { lesson, track, module: mod });
    }
  }
}

export function getLessonContext(slug: string): LessonContext | null {
  const entry = lessonsBySlug.get(slug);
  if (!entry) return null;
  const position = lessonIndex.findIndex((ref) => ref.slug === slug);
  return {
    ...entry,
    previous: position > 0 ? (lessonIndex[position - 1] ?? null) : null,
    next: lessonIndex[position + 1] ?? null,
  };
}

export function allLessons(): Lesson[] {
  return [...lessonsBySlug.values()].map((entry) => entry.lesson);
}

export function lessonsInTrack(trackSlug: string): LessonRef[] {
  return lessonIndex.filter((ref) => ref.trackSlug === trackSlug);
}

/** Syllabus topics of a track not yet covered by any authored lesson. */
export function upcomingTopics(track: TrackDefinition): LocalizedText[] {
  const covered = new Set(
    getModules(track.slug).flatMap((module) => module.lessons.flatMap((lesson) => lesson.topics)),
  );
  return track.topics.filter((topic) => !covered.has(topic.en));
}

/** Modules as lesson-slug lists, for completion maths on the client. */
export function moduleLessonMap(): Record<string, string[]> {
  const map: Record<string, string[]> = {};
  for (const track of tracks) {
    for (const mod of getModules(track.slug)) {
      map[mod.slug] = mod.lessons.map((lesson) => lesson.slug);
    }
  }
  return map;
}
