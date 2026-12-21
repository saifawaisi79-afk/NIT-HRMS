"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MOTION_DISTANCES, MOTION_DURATIONS_MS, MOTION_TRANSITIONS } from "@/lib/motion";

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
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const scheduleOpen = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setOpen(true), MOTION_DURATIONS_MS.tooltipOpen);
  };

  const scheduleClose = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setOpen(false), MOTION_DURATIONS_MS.tooltipClose);
  };

  const posCls =
    side === "bottom"
      ? "top-full left-1/2 -translate-x-1/2 mt-1.5"
      : side === "right"
        ? "left-full top-1/2 -translate-y-1/2 ml-2"
        : "bottom-full left-1/2 -translate-x-1/2 mb-1.5";

  const shiftOffset =
    side === "bottom"
      ? { y: -MOTION_DISTANCES.tooltipY, x: 0 }
      : side === "right"
        ? { x: -MOTION_DISTANCES.tooltipY, y: 0 }
        : { y: MOTION_DISTANCES.tooltipY, x: 0 };

  return (
    <span
      className={`relative inline-flex ${className}`}
      onMouseEnter={scheduleOpen}
      onMouseLeave={scheduleClose}
      onFocus={() => {
        if (timerRef.current) clearTimeout(timerRef.current);
        setOpen(true);
      }}
      onBlur={() => {
        if (timerRef.current) clearTimeout(timerRef.current);
        setOpen(false);
      }}
    >
      {children}
      <AnimatePresence>
        {open && (
          <motion.span
            role="tooltip"
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, ...shiftOffset }
            }
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0 }}
            transition={
              open ? MOTION_TRANSITIONS.fastEnter : MOTION_TRANSITIONS.exit
            }
            className={`pointer-events-none absolute z-50 px-2 py-1 text-[11px] font-medium text-neutral-900 bg-surface rounded-[6px] shadow-popover border border-neutral-200 whitespace-nowrap ${posCls}`}
          >
            {content}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
};
