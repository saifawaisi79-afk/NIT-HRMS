"use client";

import React, { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import {
  DRAWER_PANEL_VARIANTS,
  MODAL_BACKDROP_VARIANTS,
} from "@/lib/motion";

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: "sm" | "md" | "lg";
}

const widthMap = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-xl",
};

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  width = "md",
}) => {
  const prefersReduced = useReducedMotion();
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          initial={prefersReduced ? false : "hidden"}
          animate="visible"
          exit={prefersReduced ? undefined : "exit"}
          variants={MODAL_BACKDROP_VARIANTS}
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
        >
          <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
          <motion.aside
            variants={prefersReduced ? undefined : DRAWER_PANEL_VARIANTS}
            className={`relative z-10 w-full ${widthMap[width]} h-full bg-surface shadow-modal border-l border-neutral-200 flex flex-col`}
          >
            <div className="px-5 py-4 border-b border-border-subtle flex items-start justify-between gap-3 bg-surface-raised">
              <div className="min-w-0">
                <h2 className="text-base font-serif font-medium text-neutral-900 truncate">
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-xs text-neutral-500 mt-0.5">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="p-1.5 rounded-[6px] text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors focus-visible:outline-none focus-ring"
              >
                <X className="w-4 h-4" strokeWidth={1.6} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">{children}</div>

            {footer && (
              <div className="px-5 py-3.5 border-t border-border-subtle bg-surface-subtle flex items-center justify-end gap-2">
                {footer}
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
