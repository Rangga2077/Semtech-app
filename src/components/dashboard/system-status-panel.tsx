import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { Cpu, Database } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { getOllamaStatus } from "@/lib/ai/ollama-status";
import { getCloudStatus } from "@/lib/supabase/health";
import { DeviceStatusRow } from "./device-status-row";

export function StatusRow({
  icon: Icon,
  label,
  tone,
  state,
  hint,
}: {
  icon: LucideIcon;
  label: string;
  tone: StatusTone;
  state: string;
  hint: ReactNode;
}) {
  return (
    <li className="flex gap-3 px-4 py-3">
      <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-subtle" strokeWidth={1.75} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm text-fg">{label}</span>
          <StatusBadge tone={tone}>{state}</StatusBadge>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-muted">{hint}</p>
      </div>
    </li>
  );
}

/** Live service checks, run on the server for every request. */
export async function SystemStatusPanel() {
  const t = await getTranslations("dashboard.system");
  const [cloud, ai] = await Promise.all([getCloudStatus(), getOllamaStatus()]);

  const cloudRow =
    cloud.state === "not-configured"
      ? { tone: "info" as const, state: t("cloud.notConfigured"), hint: t("cloud.notConfiguredHint") }
      : cloud.state === "reachable"
        ? { tone: "success" as const, state: t("cloud.reachable"), hint: t("cloud.reachableHint", { host: cloud.host }) }
        : { tone: "danger" as const, state: t("cloud.unreachable"), hint: t("cloud.unreachableHint", { host: cloud.host }) };

  let aiRow: { tone: StatusTone; state: string; hint: ReactNode };
  if (ai.state === "online" && ai.models.length > 0) {
    aiRow = {
      tone: "success",
      state: t("ai.online"),
      hint: (
        <>
          {t("ai.models", { count: ai.models.length })}:{" "}
          <span className="font-mono text-fg">{ai.models.map((m) => m.name).join(", ")}</span>
        </>
      ),
    };
  } else if (ai.state === "online") {
    aiRow = { tone: "warning", state: t("ai.noModels"), hint: t("ai.noModelsHint") };
  } else if (ai.state === "misconfigured") {
    aiRow = { tone: "danger", state: t("ai.misconfigured"), hint: t("ai.misconfiguredHint") };
  } else {
    aiRow = { tone: "warning", state: t("ai.offline"), hint: t("ai.offlineHint") };
  }

  return (
    <Panel aria-labelledby="system-status-title">
      <PanelHeader code="SYS" title={<span id="system-status-title">{t("title")}</span>} />
      <ul className="divide-y divide-line">
        <StatusRow icon={Database} label={t("cloud.label")} {...cloudRow} />
        <StatusRow icon={Cpu} label={t("ai.label")} {...aiRow} />
        <DeviceStatusRow />
      </ul>
    </Panel>
  );
}

export async function SystemStatusPanelSkeleton() {
  const t = await getTranslations("dashboard.system");
  return (
    <Panel aria-busy="true">
      <PanelHeader code="SYS" title={t("title")} />
      <div className="space-y-3 p-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-10 animate-pulse rounded-md bg-raised" />
        ))}
      </div>
    </Panel>
  );
}
