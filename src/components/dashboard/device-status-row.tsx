"use client";

import { useTranslations } from "next-intl";
import { Wifi, WifiOff } from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import { useOnlineStatus } from "@/hooks/use-online-status";

export function DeviceStatusRow() {
  const t = useTranslations();
  const online = useOnlineStatus();
  const Icon = online ? Wifi : WifiOff;
  return (
    <li className="flex gap-3 px-4 py-3" role="status" aria-live="polite">
      <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-subtle" strokeWidth={1.75} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm text-fg">{t("dashboard.system.device.label")}</span>
          <StatusBadge tone={online ? "success" : "warning"}>
            {online ? t("network.online") : t("network.offline")}
          </StatusBadge>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          {online ? t("dashboard.system.device.onlineHint") : t("dashboard.system.device.offlineHint")}
        </p>
      </div>
    </li>
  );
}
