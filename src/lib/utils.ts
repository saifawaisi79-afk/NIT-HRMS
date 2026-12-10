import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 1,
  }).format(amount);
}

export function getAttendanceColor(rate: number) {
  if (rate >= 85) {
    return {
      bg: "bg-success-bg text-success border-success-border",
      badge: "text-success font-semibold",
      dot: "bg-success-solid",
      label: "Healthy",
    };
  }
  if (rate >= 75) {
    return {
      bg: "bg-warning-bg text-warning border-warning-border",
      badge: "text-warning font-semibold",
      dot: "bg-warning-solid",
      label: "Watch",
    };
  }
  return {
    bg: "bg-danger-bg text-danger border-danger-border",
    badge: "text-danger font-semibold",
    dot: "bg-danger-solid",
    label: "Shortage (<75%)",
  };
}

export function getGradeBadge(grade: string) {
  switch (grade) {
    case "O":
    case "A+":
      return "bg-success-bg text-success border-success-border";
    case "A":
    case "B+":
      return "bg-brand-50 text-brand-700 border-brand-200";
    case "B":
    case "C":
      return "bg-warning-bg text-warning border-warning-border";
    default:
      return "bg-danger-bg text-danger border-danger-border";
  }
}
