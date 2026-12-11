/**
 * CSE Nexus (NIT Portal) Design Tokens & Canonical Status Helpers
 * Single Source of Truth
 */

export const TOKENS = {
  brand: {
    50: "var(--brand-50)",
    100: "var(--brand-100)",
    200: "var(--brand-200)",
    300: "var(--brand-300)",
    400: "var(--brand-400)",
    500: "var(--brand-500)",
    600: "var(--brand-600)", // Deep Teal #11695F
    700: "var(--brand-700)", // Primary CTA & Headline Accent #0B4F4A
    800: "var(--brand-800)",
    900: "var(--brand-900)",
    950: "var(--brand-950)",
  },
  accent: {
    100: "var(--accent-100)",
    200: "var(--accent-200)",
    500: "var(--accent-500)",
    600: "var(--accent-600)",
    700: "var(--accent-700)",
  },
  charts: [
    "var(--brand-700)",
    "var(--brand-500)",
    "var(--accent-500)",
    "var(--info)",
    "var(--neutral-500)",
    "var(--neutral-400)",
  ],
  neutral: {
    50: "var(--neutral-50)",
    100: "var(--neutral-100)",
    200: "var(--neutral-200)",
    300: "var(--neutral-300)",
    400: "var(--neutral-400)",
    500: "var(--neutral-500)",
    600: "var(--neutral-600)",
    700: "var(--neutral-700)",
    800: "var(--neutral-800)",
    900: "var(--neutral-900)",
    surface: "var(--surface)",
    surfaceSubtle: "var(--surface-subtle)",
  },
  semantic: {
    success: {
      text: "var(--success)",
      bg: "var(--success-bg)",
      border: "var(--success-border)",
      solid: "var(--success-solid)",
    },
    warning: {
      text: "var(--warning)",
      bg: "var(--warning-bg)",
      border: "var(--warning-border)",
      solid: "var(--warning-solid)",
    },
    danger: {
      text: "var(--danger)",
      bg: "var(--danger-bg)",
      border: "var(--danger-border)",
      solid: "var(--danger-solid)",
    },
    info: {
      text: "var(--info)",
      bg: "var(--info-bg)",
      border: "var(--info-border)",
      solid: "var(--info-solid)",
    },
  },
  radii: {
    control: "var(--radius-control)",     // 6px
    container: "var(--radius-container)", // 10px
    modal: "var(--radius-modal)",         // 14px
  },
  shadows: {
    card: "var(--shadow-card)",
    popover: "var(--shadow-popover)",
    modal: "var(--shadow-modal)",
  },
  fonts: {
    sans: "var(--font-sans)",
    mono: "var(--font-mono)",
  },
  thresholds: {
    attendance: {
      cutoff: 75.0,
      healthy: 85.0,
    },
  },
} as const;

export type SemanticVariant = "neutral" | "success" | "warning" | "danger" | "info" | "brand" | "accent";

/**
 * Canonical status -> badge variant mapping shared across all NIT Portal tables & cards
 */
export function getStatusVariant(status: string): SemanticVariant {
  const normalized = status.trim().toLowerCase();
  if (
    [
      "active",
      "approved",
      "disbursed",
      "paid",
      "cleared",
      "admitted",
      "present",
      "healthy",
      "on track",
      "balanced",
      "eligible",
      "passed",
      "graded",
      "submitted",
      "operational",
      "completed",
      "marked",
      "verified",
      "selected",
    ].includes(normalized)
  ) {
    return "success";
  }
  if (
    [
      "pending",
      "processing",
      "partial",
      "under review",
      "provisional hold",
      "watch",
      "late",
      "hold",
      "underloaded",
      "degraded",
      "upcoming",
      "medium",
      "due",
    ].includes(normalized)
  ) {
    return "warning";
  }
  if (
    [
      "at risk",
      "rejected",
      "declined",
      "cancelled",
      "critical",
      "error",
      "suspended",
      "absent",
      "overdue",
      "shortage",
      "attendance shortage",
      "overloaded",
      "failed",
      "high",
      "debarred",
      "on hold",
      "closed",
    ].includes(normalized)
  ) {
    return "danger";
  }
  if (["on duty", "on-duty", "notice", "applied", "info", "scheduled", "low", "open", "ongoing", "in progress"].includes(normalized)) {
    return "info";
  }
  return "neutral";
}

export function getAttendanceStatus(percentage: number): {
  status: "At Risk" | "Watch" | "Healthy";
  variant: "danger" | "warning" | "success";
  colorClass: string;
  bgClass: string;
  borderClass: string;
} {
  if (percentage < TOKENS.thresholds.attendance.cutoff) {
    return {
      status: "At Risk",
      variant: "danger",
      colorClass: "text-danger",
      bgClass: "bg-danger-bg",
      borderClass: "border-danger-border",
    };
  }
  if (percentage < TOKENS.thresholds.attendance.healthy) {
    return {
      status: "Watch",
      variant: "warning",
      colorClass: "text-warning",
      bgClass: "bg-warning-bg",
      borderClass: "border-warning-border",
    };
  }
  return {
    status: "Healthy",
    variant: "success",
    colorClass: "text-success",
    bgClass: "bg-success-bg",
    borderClass: "border-success-border",
  };
}
