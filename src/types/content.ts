import type { Locale } from "@/lib/i18n/config";

/** Content authored in both interface languages. */
export type LocalizedText = Record<Locale, string>;

export function localize(text: LocalizedText, locale: Locale): string {
  return text[locale];
}
