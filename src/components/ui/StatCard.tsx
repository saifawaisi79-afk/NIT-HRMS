import React from "react";

export type StatCardVariant = "hero" | "sparkline" | "compact" | "actionable";

export interface StatCardProps {
  variant?: StatCardVariant;
  label: string;
  value: React.ReactNode;
  subtitle?: React.ReactNode;
  trend?: {
    label: string;
    tone?: "success" | "warning" | "danger" | "neutral" | "brand";
  };
  icon?: React.ReactNode;
  visual?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

const toneClasses: Record<string, string> = {
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  brand: "text-brand-700",
  neutral: "text-neutral-500",
};

export const StatCard: React.FC<StatCardProps> = ({
  variant = "hero",
  label,
  value,
  subtitle,
  trend,
  icon,
  visual,
  action,
  className = "",
}) => {
  if (variant === "compact") {
    return (
      <div
        className={`rounded-[12px] bg-surface-raised px-4 py-3 shadow-card flex items-center justify-between gap-3 ${className}`}
      >
        <div className="min-w-0">
          <span className="overline-label block truncate">{label}</span>
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 mt-0.5">
            <span className="text-lg font-semibold text-neutral-900 tabular-nums whitespace-nowrap">
              {value}
            </span>
            {trend && (
              <span className={`text-[11px] font-medium ${toneClasses[trend.tone || "neutral"]}`}>
                {trend.label}
              </span>
            )}
          </div>
        </div>
        {icon && <div className="text-neutral-400 shrink-0">{icon}</div>}
      </div>
    );
  }

  if (variant === "actionable") {
    return (
      <div
        className={`bento-card p-5 flex flex-col justify-between gap-4 bg-surface ${className}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <span className="overline-label block">{label}</span>
            <div className="stat-hero">{value}</div>
          </div>
          {icon && <div className="text-neutral-400 shrink-0 mt-1">{icon}</div>}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border-subtle">
          <div className="text-xs text-neutral-600">
            {trend ? (
              <span className={`font-medium ${toneClasses[trend.tone || "neutral"]}`}>{trend.label}</span>
            ) : (
              subtitle
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      </div>
    );
  }

  if (variant === "sparkline") {
    return (
      <div className={`bento-card p-5 flex flex-col justify-between gap-3 bg-surface ${className}`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="overline-label block">{label}</span>
            <div className="stat-hero mt-1">{value}</div>
            {subtitle && <p className="text-xs text-neutral-500 mt-0.5">{subtitle}</p>}
          </div>
          {trend && (
            <span className={`text-xs font-medium tabular-nums ${toneClasses[trend.tone || "neutral"]}`}>
              {trend.label}
            </span>
          )}
        </div>
        {visual && <div className="pt-1">{visual}</div>}
      </div>
    );
  }

  // Default: hero editorial card
  return (
    <div className={`bento-card p-5 flex flex-col justify-between gap-4 bg-surface-raised hero-mesh ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5 min-w-0">
          <span className="overline-label block">{label}</span>
          <div className="stat-hero">{value}</div>
          {subtitle && <p className="text-xs text-neutral-600 leading-relaxed">{subtitle}</p>}
          {trend && (
            <p className={`text-xs font-medium ${toneClasses[trend.tone || "neutral"]}`}>
              {trend.label}
            </p>
          )}
        </div>
        {visual && <div className="shrink-0">{visual}</div>}
      </div>
      {action && <div className="pt-3 border-t border-border-subtle flex items-center justify-between">{action}</div>}
    </div>
  );
};
