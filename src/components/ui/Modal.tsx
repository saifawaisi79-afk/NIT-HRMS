"use client";

import React, { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import {
  MODAL_BACKDROP_VARIANTS,
  MODAL_PANEL_VARIANTS,
} from "@/lib/motion";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl";
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidth = "lg",
  size,
}) => {
  const prefersReduced = useReducedMotion();
  const effectiveSize = size || maxWidth;
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") onClose();
      };
      document.addEventListener("keydown", handleKeyDown);
      return () => {
        document.removeEventListener("keydown", handleKeyDown);
        previousFocusRef.current?.focus?.();
      };
    }
  }, [isOpen, onClose]);

  const maxWidthStyles = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
    "2xl": "max-w-2xl",
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          initial={prefersReduced ? false : "hidden"}
          animate="visible"
          exit={prefersReduced ? undefined : "exit"}
          variants={MODAL_BACKDROP_VARIANTS}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/45 backdrop-blur-[2px]"
        >
          <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
          <motion.div
            variants={prefersReduced ? undefined : MODAL_PANEL_VARIANTS}
            className={`relative w-full ${maxWidthStyles[effectiveSize]} bg-surface border border-neutral-200 rounded-t-[14px] sm:rounded-[14px] shadow-modal overflow-hidden flex flex-col max-h-[85vh] sm:max-h-[90vh] z-10`}
          >
            <div
              className="w-10 h-1 rounded-full bg-neutral-300 mx-auto mt-2.5 sm:hidden shrink-0"
              aria-hidden="true"
            />

            <div className="flex items-start justify-between px-5 py-4 border-b border-neutral-200 bg-surface-subtle">
              <div>
                <h2 id="modal-title" className="text-sm font-semibold text-neutral-900">
                  {title}
                </h2>
                {description && (
                  <p className="text-xs text-neutral-500 mt-0.5">{description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="p-1.5 text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100 rounded-[6px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1">{children}</div>

            {footer && (
              <div className="px-5 py-3 bg-surface-subtle border-t border-neutral-200 flex items-center justify-end gap-2">
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
