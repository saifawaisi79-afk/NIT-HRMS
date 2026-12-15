"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X, ArrowUpRight } from "lucide-react";
import { Button } from "./Button";

export interface InlineCalloutProps {
  id?: string;
  severity?: "critical" | "warning" | "info" | "success";
  title: string;
  description: React.ReactNode;
  metric?: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  dismissible?: boolean;
  className?: string;
}

const severityStyles = {
  critical: {
    container: "bg-danger-bg/65 border-danger-border/75",
    accentBar: "bg-danger-solid",
    iconWrap: "text-danger",
    metric: "text-danger bg-surface border-danger-border",
    Icon: AlertCircle,
  },
  warning: {
    container: "bg-warning-bg/65 border-warning-border/80",
    accentBar: "bg-warning-solid",
    iconWrap: "text-warning",
    metric: "text-warning bg-surface border-warning-border",
    Icon: AlertTriangle,
  },
  info: {
    container: "bg-info-bg/65 border-info-border/80",
    accentBar: "bg-info-solid",
    iconWrap: "text-info",
    metric: "text-info bg-surface border-info-border",
    Icon: Info,
  },
  success: {
    container: "bg-success-bg/65 border-success-border/80",
    accentBar: "bg-success-solid",
    iconWrap: "text-success",
    metric: "text-success bg-surface border-success-border",
    Icon: CheckCircle2,
  },
};

export const InlineCallout: React.FC<InlineCalloutProps> = ({
  id,
  severity = "warning",
  title,
  description,
  metric,
  actionLabel,
  actionHref,
  onAction,
  dismissible = false,
  className = "",
}) => {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!id || !dismissible) return;
    try {
      if (sessionStorage.getItem(`callout-dismissed-${id}`) === "1") {
        setDismissed(true);
      }
    } catch {}
  }, [id, dismissible]);

  if (dismissed) return null;

  const cfg = severityStyles[severity];
  const Icon = cfg.Icon;

  const handleDismiss = () => {
    setDismissed(true);
    if (id) {
      try {
        sessionStorage.setItem(`callout-dismissed-${id}`, "1");
      } catch {}
    }
  };

  return (
    <div
      role={severity === "critical" || severity === "warning" ? "alert" : "status"}
      className={`relative overflow-hidden rounded-[12px] border px-4 py-3.5 pl-5 transition-all duration-150 ${cfg.container} ${className}`}
    >
      <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-[3px] ${cfg.accentBar}`} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${cfg.iconWrap}`} strokeWidth={1.75} />
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[13px] font-semibold text-neutral-900">{title}</p>
              {metric && (
                <span className={`inline-flex items-center px-2 py-0.5 text-[11px] font-mono font-medium rounded-[5px] border tabular-nums ${cfg.metric}`}>
                  {metric}
                </span>
              )}
            </div>
            <div className="text-xs text-neutral-700 leading-relaxed">{description}</div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
          {actionLabel && actionHref && (
            <Link href={actionHref}>
              <Button variant="primary" size="xs" rightIcon={<ArrowUpRight className="w-3.5 h-3.5" />}>
                {actionLabel}
              </Button>
            </Link>
          )}
          {actionLabel && !actionHref && onAction && (
            <Button variant="primary" size="xs" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
          {dismissible && (
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss notice"
              className="p-1.5 rounded-[6px] text-neutral-500 hover:text-neutral-900 hover:bg-surface/70 transition-colors focus-visible:outline-none focus-ring"
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
