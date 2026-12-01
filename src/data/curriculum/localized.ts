import type { LocalizedText } from "@/types/content";

/** Shorthand for authoring bilingual content: t(english, indonesian). */
export function t(en: string, id: string): LocalizedText {
  return { en, id };
}
