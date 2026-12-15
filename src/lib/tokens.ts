/**
 * CSE Nexus (NIT Portal) Design Tokens & Canonical Formatting Helpers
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
    600: "var(--brand-600)",
    700: "var(--brand-700)",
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
    "var(--brand-600)",
    "var(--brand-400)",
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
    surfaceRaised: "var(--surface-raised)",
    surfaceSubtle: "var(--surface-subtle)",
    surfaceSunken: "var(--surface-sunken)",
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
    micro: "var(--radius-micro)",         // 4px
    control: "var(--radius-control)",     // 6px
    panel: "var(--radius-panel)",         // 10px
    container: "var(--radius-container)", // 14px
    modal: "var(--radius-modal)",         // 18px
  },
  shadows: {
    card: "var(--shadow-card)",
    elevated: "var(--shadow-elevated)",
    bento: "var(--shadow-bento)",
    popover: "var(--shadow-popover)",
    modal: "var(--shadow-modal)",
  },
  fonts: {
    serif: "var(--font-serif)",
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

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function formatReadableDate(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return String(dateInput);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatShortDate(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return String(dateInput);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });
}

/**
 * Exact attendance allowance / recovery calculator:
 * Returns exact classes skippable before dropping below target (75%)
 * OR consecutive classes required to reach target (e.g. 75% / 80%).
 */
export function computeAttendanceProjection(
  attended: number,
  held: number,
  cutoffPct = 75,
  comfortPct = 80
) {
  const pct = held > 0 ? (attended / held) * 100 : 100;
  const ifMissOne = held + 1 > 0 ? (attended / (held + 1)) * 100 : pct;
  const ifAttendOne = held + 1 > 0 ? ((attended + 1) / (held + 1)) * 100 : pct;

  // Safe skips: floor((100*attended - cutoffPct*held) / cutoffPct)
  const canSkip = Math.max(0, Math.floor((100 * attended - cutoffPct * held) / cutoffPct));

  // Classes needed to hit cutoffPct: ceil((cutoffPct*held - 100*attended) / (100 - cutoffPct))
  const neededForCutoff =
    pct < cutoffPct
      ? Math.max(1, Math.ceil((cutoffPct * held - 100 * attended) / (100 - cutoffPct)))
      : 0;

  // Classes needed to reach comfortPct (e.g. 80%)
  const neededForComfort =
    pct < comfortPct
      ? Math.max(1, Math.ceil((comfortPct * held - 100 * attended) / (100 - comfortPct)))
      : 0;

  let summary = "";
  if (pct < cutoffPct) {
    summary = `Attend next ${neededForCutoff} class${neededForCutoff > 1 ? "es" : ""} consecutively to reach ${cutoffPct}%`;
  } else if (canSkip === 0) {
    summary = `0 skips available — missing next class drops to ${ifMissOne.toFixed(1)}%`;
  } else if (pct < comfortPct) {
    summary = `Can skip ${canSkip} class${canSkip > 1 ? "es" : ""} above 75%, or attend ${neededForComfort} for ${comfortPct}%`;
  } else {
    summary = `Can skip up to ${canSkip} class${canSkip > 1 ? "es" : ""} and stay ≥${cutoffPct}%`;
  }

  return {
    percentage: parseFloat(pct.toFixed(1)),
    ifMissOne: parseFloat(ifMissOne.toFixed(1)),
    ifAttendOne: parseFloat(ifAttendOne.toFixed(1)),
    canSkip,
    neededForCutoff,
    neededForComfort,
    summary,
  };
}

/**
 * Canonical status -> badge/dot variant mapping shared across all NIT Portal tables & cards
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
