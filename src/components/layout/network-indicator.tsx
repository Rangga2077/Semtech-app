"use client";

import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/ui/status-badge";
import { useOnlineStatus } from "@/hooks/use-online-status";

export function NetworkIndicator({ className }: { className?: string }) {
  const t = useTranslations("network");
  const online = useOnlineStatus();
  return (
    <span role="status" aria-live="polite" className={className}>
      <StatusBadge tone={online ? "success" : "warning"}>{online ? t("online") : t("offline")}</StatusBadge>
    </span>
  );
}
