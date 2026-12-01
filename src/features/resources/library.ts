import { curatedResources, type ResourceDefinition, type ResourceDifficulty, type ResourceLanguage, type ResourceType } from "@/data/resources/catalog";
import { getLessonContext, lessonIndex } from "@/features/curriculum/catalog";
import type { LocalizedText } from "@/types/content";

/**
 * The resource library: curated resources plus every reference cited in a
 * lesson, merged by URL. A lesson reference becomes a library entry
 * linked to that lesson; a curated entry with the same URL wins and gains
 * the lesson link.
 */
export interface LibraryResource {
  /** The URL: unique, and the key used for bookmarks. */
  url: string;
  title: string;
  publisher: string;
  language: ResourceLanguage;
  trackSlug: string;
  type: ResourceType;
  difficulty: ResourceDifficulty;
  estimatedMinutes: number | null;
  isFree: boolean;
  requiresAccount: boolean;
  verifiedOn: string | null;
  /** Null for lesson references; the UI describes them by their lessons. */
  description: LocalizedText | null;
  relatedLessons: string[];
  source: "curated" | "lesson";
}

const HAN = /[㐀-鿿]/;

function fromCurated(r: ResourceDefinition): LibraryResource {
  return {
    url: r.url,
    title: r.title,
    publisher: r.publisher,
    language: r.language,
    trackSlug: r.trackSlug,
    type: r.type,
    difficulty: r.difficulty,
    estimatedMinutes: r.estimatedMinutes,
    isFree: r.isFree,
    requiresAccount: r.requiresAccount ?? false,
    verifiedOn: r.verifiedOn,
    description: r.description,
    relatedLessons: [...r.relatedLessons],
    source: "curated",
  };
}

function buildLibrary(): LibraryResource[] {
  const byUrl = new Map<string, LibraryResource>();
  for (const r of curatedResources) byUrl.set(r.url, fromCurated(r));
  for (const ref of lessonIndex) {
    const context = getLessonContext(ref.slug);
    if (!context) continue;
    for (const reference of context.lesson.references) {
      const existing = byUrl.get(reference.url);
      if (existing) {
        if (!existing.relatedLessons.includes(ref.slug)) existing.relatedLessons.push(ref.slug);
        continue;
      }
      byUrl.set(reference.url, {
        url: reference.url,
        title: reference.title,
        publisher: reference.publisher,
        language: HAN.test(reference.title) ? "zh" : "en",
        trackSlug: ref.trackSlug,
        type: "reference",
        difficulty: context.lesson.difficulty,
        estimatedMinutes: null,
        isFree: true,
        requiresAccount: false,
        verifiedOn: reference.verifiedOn,
        description: null,
        relatedLessons: [ref.slug],
        source: "lesson",
      });
    }
  }
  return [...byUrl.values()];
}

export const library: readonly LibraryResource[] = buildLibrary();

const byUrl = new Map(library.map((r) => [r.url, r]));
export function getResource(url: string): LibraryResource | undefined {
  return byUrl.get(url);
}

export interface ResourceFilters {
  query: string;
  track: string | null;
  type: ResourceType | null;
  difficulty: ResourceDifficulty | null;
  language: ResourceLanguage | null;
  freeOnly: boolean;
  /** When set, only these URLs (bookmarked). */
  onlyUrls: ReadonlySet<string> | null;
}

export const NO_FILTERS: ResourceFilters = { query: "", track: null, type: null, difficulty: null, language: null, freeOnly: false, onlyUrls: null };

const difficultyOrder: Record<ResourceDifficulty, number> = { beginner: 0, intermediate: 1, advanced: 2 };

/**
 * Filter and order: curated first, then easier first, then by title.
 * The query matches title, publisher, description (both languages) and
 * the titles of related lessons.
 */
export function filterResources(list: readonly LibraryResource[], filters: ResourceFilters): LibraryResource[] {
  const words = filters.query.toLowerCase().split(/\s+/).filter(Boolean);
  return list
    .filter((r) => !filters.track || r.trackSlug === filters.track)
    .filter((r) => !filters.type || r.type === filters.type)
    .filter((r) => !filters.difficulty || r.difficulty === filters.difficulty)
    .filter((r) => !filters.language || r.language === filters.language)
    .filter((r) => !filters.freeOnly || r.isFree)
    .filter((r) => !filters.onlyUrls || filters.onlyUrls.has(r.url))
    .filter((r) => {
      if (words.length === 0) return true;
      const lessonTitles = r.relatedLessons.flatMap((s) => {
        const lesson = getLessonContext(s)?.lesson;
        return lesson ? [lesson.title.en, lesson.title.id] : [];
      });
      const haystack = [r.title, r.publisher, r.description?.en ?? "", r.description?.id ?? "", ...lessonTitles].join(" ").toLowerCase();
      return words.every((w) => haystack.includes(w));
    })
    .sort(
      (a, b) =>
        Number(b.source === "curated") - Number(a.source === "curated") ||
        difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty] ||
        a.title.localeCompare(b.title),
    );
}

/**
 * Up to `limit` resources for the lessons the learner is on next, skipping
 * bookmarked ones. Curated resources come first. Falls back to beginner
 * resources of the first lesson's track.
 */
export function recommendResources(
  list: readonly LibraryResource[],
  { focusLessons, bookmarked, limit = 3 }: { focusLessons: string[]; bookmarked: ReadonlySet<string>; limit?: number },
): LibraryResource[] {
  const picked: LibraryResource[] = [];
  const add = (r: LibraryResource) => {
    if (picked.length < limit && !bookmarked.has(r.url) && !picked.includes(r)) picked.push(r);
  };
  for (const lesson of focusLessons) {
    const related = list.filter((r) => r.relatedLessons.includes(lesson));
    related.filter((r) => r.source === "curated").forEach(add);
    related.filter((r) => r.source === "lesson").forEach(add);
  }
  const firstTrack = focusLessons.length ? lessonIndex.find((l) => l.slug === focusLessons[0])?.trackSlug : lessonIndex[0]?.trackSlug;
  list.filter((r) => r.trackSlug === firstTrack && r.difficulty === "beginner" && r.source === "curated").forEach(add);
  return picked;
}
