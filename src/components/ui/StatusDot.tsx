"use client";

import React from "react";
import { useReducedMotion } from "framer-motion";
import { SemanticVariant, getStatusVariant } from "@/lib/tokens";

export interface StatusDotProps {
  status?: string;
  label?: string;
  variant?: SemanticVariant;
  pulse?: boolean;
  size?: "sm" | "md";
  className?: string;
}

const dotBg: Record<SemanticVariant, string> = {
  neutral: "bg-neutral-400",
  success: "bg-success-solid",
  warning: "bg-warning-solid",
  danger: "bg-danger-solid",
  info: "bg-info-solid",
  brand: "bg-brand-500",
  accent: "bg-accent-500",
};

const textTone: Record<SemanticVariant, string> = {
  neutral: "text-neutral-600",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  info: "text-info",
  brand: "text-brand-700",
  accent: "text-accent-700",
};

export const StatusDot: React.FC<StatusDotProps> = ({
  status,
  label,
  variant,
  pulse = false,
  size = "sm",
  className = "",
}) => {
  const prefersReduced = useReducedMotion();
  const resolvedVariant = variant || (status ? getStatusVariant(status) : "neutral");
  const displayLabel = label || status || "";

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums transition-colors duration-200 ${
        size === "sm" ? "text-xs" : "text-[13px]"
      } font-medium ${textTone[resolvedVariant]} ${className}`}
    >
      <span className="relative flex h-2 w-2 shrink-0 items-center justify-center">
        {pulse && !prefersReduced && (
          <span
            className={`absolute inline-flex h-full w-full rounded-full opacity-55 animate-ping [animation-duration:2s] ${dotBg[resolvedVariant]}`}
          />
        )}
        <span
          className={`relative inline-flex h-1.5 w-1.5 rounded-full transition-colors duration-200 ${dotBg[resolvedVariant]}`}
        />
      </span>
      <span>{displayLabel}</span>
    </span>
  );
};
