import Link from "next/link";
import { getTranslations } from "next-intl/server";

/** Wordmark set in type: the academy has no logo file yet. */
export async function Brand() {
  const t = await getTranslations("app");
  return (
    <Link href="/dashboard" className="flex min-w-0 items-center gap-2.5 rounded-md">
      <span
        aria-hidden="true"
        className="grid h-7 w-7 shrink-0 place-items-center rounded-sm border border-accent/50 bg-accent-soft font-mono text-[11px] font-semibold text-accent"
      >
        ST
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block truncate font-mono text-[13px] font-semibold tracking-wider text-fg">{t("name")}</span>
        <span className="block truncate text-[11px] text-subtle">{t("tagline")}</span>
      </span>
    </Link>
  );
}
