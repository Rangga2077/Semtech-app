import type { Metadata } from "next";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ChevronRight, FlaskConical } from "lucide-react";
import { Panel } from "@/components/ui/panel";
import { simulations } from "@/data/simulations/catalog";
import { localize } from "@/types/content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("simulations");
  return { title: t("title") };
}

export default async function SimulationsPage() {
  const t = await getTranslations("simulations");
  const locale = await getLocale();
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-fg">{t("title")}</h1>
        <p className="mt-0.5 text-sm text-muted">{t("subtitle")}</p>
      </div>
      <p className="flex items-start gap-2 rounded-md border border-line bg-surface p-3 text-xs leading-relaxed text-muted">
        <FlaskConical aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-subtle" />
        {t("disclaimer")}
      </p>
      <ul className="grid gap-4 md:grid-cols-2">
        {simulations.map((sim) => (
          <li key={sim.slug} className="min-w-0">
            <Panel className="h-full transition-colors hover:border-line-strong">
              <Link href={`/simulations/${sim.slug}`} className="flex h-full flex-col gap-2 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs font-medium text-accent">{sim.code}</p>
                    <h2 className="mt-0.5 text-base font-semibold text-fg">{localize(sim.title, locale)}</h2>
                  </div>
                  <ChevronRight aria-hidden="true" className="mt-1 h-4 w-4 text-subtle" />
                </div>
                <p className="text-sm leading-relaxed text-muted">{localize(sim.summary, locale)}</p>
              </Link>
            </Panel>
          </li>
        ))}
      </ul>
    </div>
  );
}
