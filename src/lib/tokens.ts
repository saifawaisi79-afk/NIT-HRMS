/**
 * CSE Nexus Design Tokens & Institutional Constants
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
    600: "var(--brand-600)", // #0F766E
    700: "var(--brand-700)", // #115E59
    800: "var(--brand-800)",
    900: "var(--brand-900)",
    950: "var(--brand-950)",
  },
  neutral: {
    50: "var(--neutral-50)",   // #F7F8FA
    100: "var(--neutral-100)", // #F1F3F5
    200: "var(--neutral-200)", // #E5E7EB
    300: "var(--neutral-300)", // #D1D5DB
    400: "var(--neutral-400)", // #9CA3AF
    500: "var(--neutral-500)", // #5B6472
    600: "var(--neutral-600)", // #374151
    700: "var(--neutral-700)", // #1F2937
    800: "var(--neutral-800)", // #111827
    900: "var(--neutral-900)", // #0B1220
    surface: "var(--surface)", // #FFFFFF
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
    control: "var(--radius-control)",     // 8px
    container: "var(--radius-container)", // 12px
  },
  shadows: {
    card: "var(--shadow-card)",           // none
    popover: "var(--shadow-popover)",
    modal: "var(--shadow-modal)",
  },
  fonts: {
    sans: "var(--font-sans)",
    mono: "var(--font-mono)",
  },
  thresholds: {
    attendance: {
      cutoff: 75.0, // AICTE / VTU Mandatory Minimum Cutoff %
      healthy: 85.0, // Healthy threshold %
    },
  },
} as const;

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
      colorClass: "text-[#B91C1C]",
      bgClass: "bg-[#FEF2F2]",
      borderClass: "border-[#FECACA]",
    };
  }
  if (percentage < TOKENS.thresholds.attendance.healthy) {
    return {
      status: "Watch",
      variant: "warning",
      colorClass: "text-[#B45309]",
      bgClass: "bg-[#FFFBEB]",
      borderClass: "border-[#FDE68A]",
    };
  }
  return {
    status: "Healthy",
    variant: "success",
    colorClass: "text-[#15803D]",
    bgClass: "bg-[#F0FDF4]",
    borderClass: "border-[#BBF7D0]",
  };
}
