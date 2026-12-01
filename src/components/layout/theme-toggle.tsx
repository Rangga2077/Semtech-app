"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { THEME_COOKIE, type Theme } from "@/lib/theme";

/**
 * Dark / light toggle. The server reads the same cookie when rendering
 * <html data-theme>, so a reload never flashes the wrong theme.
 */
export function ThemeToggle({ initialTheme }: { initialTheme: Theme }) {
  const t = useTranslations("header");
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const next: Theme = theme === "dark" ? "light" : "dark";

  function toggle() {
    document.documentElement.dataset.theme = next;
    document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    setTheme(next);
  }

  const label = next === "light" ? t("switchToLight") : t("switchToDark");
  return (
    <Button variant="ghost" size="icon" onClick={toggle} aria-label={label} title={label}>
      {theme === "dark" ? (
        <Sun aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
      ) : (
        <Moon aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
      )}
    </Button>
  );
}
