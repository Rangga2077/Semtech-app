import type { Locale } from "@/lib/i18n/config";
import type { LocalizedText } from "@/types/content";

function isLocalizedText(value: unknown): value is LocalizedText {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  const keys = Object.keys(value);
  return (
    keys.length === 2 &&
    typeof (value as Record<string, unknown>).en === "string" &&
    typeof (value as Record<string, unknown>).id === "string"
  );
}

type Localized<T> = T extends LocalizedText
  ? string
  : T extends readonly (infer U)[]
    ? Localized<U>[]
    : T extends object
      ? { [K in keyof T]: Localized<T[K]> }
      : T;

/** Replace every { en, id } pair in a structure with the string for one locale. */
export function localizeDeep<T>(value: T, locale: Locale): Localized<T> {
  if (isLocalizedText(value)) return value[locale] as Localized<T>;
  if (Array.isArray(value)) return value.map((item) => localizeDeep(item, locale)) as Localized<T>;
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, child]) => [key, localizeDeep(child, locale)]),
    ) as Localized<T>;
  }
  return value as Localized<T>;
}
