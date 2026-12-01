export const themes = ["dark", "light"] as const;
export type Theme = (typeof themes)[number];

export const defaultTheme: Theme = "dark";
export const THEME_COOKIE = "semtech-theme";

export function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && (themes as readonly string[]).includes(value);
}

export function resolveTheme(value: string | undefined): Theme {
  return isTheme(value) ? value : defaultTheme;
}
