"use client";

import React, { useState } from "react";

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  side?: "top" | "bottom" | "right";
  className?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  side = "top",
  className = "",
}) => {
  const [open, setOpen] = useState(false);

  const posCls =
    side === "bottom"
      ? "top-full left-1/2 -translate-x-1/2 mt-1.5"
      : side === "right"
        ? "left-full top-1/2 -translate-y-1/2 ml-2"
        : "bottom-full left-1/2 -translate-x-1/2 mb-1.5";

  return (
    <span
      className={`relative inline-flex ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      {open && (
        <span
          role="tooltip"
          className={`pointer-events-none absolute z-50 px-2 py-1 text-[11px] font-medium text-neutral-900 bg-surface rounded-[6px] shadow-popover border border-neutral-200 whitespace-nowrap animate-fade-in ${posCls}`}
        >
          {content}
        </span>
      )}
    </span>
  );
};
