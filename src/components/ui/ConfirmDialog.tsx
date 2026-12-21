"use client";

import React, { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, X } from "lucide-react";
import { Button } from "./Button";
import {
  MODAL_BACKDROP_VARIANTS,
  MODAL_PANEL_VARIANTS,
} from "@/lib/motion";

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  isDestructive?: boolean;
  isLoading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  isDestructive = true,
  isLoading = false,
}) => {
  const prefersReduced = useReducedMotion();
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, isLoading, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          initial={prefersReduced ? false : "hidden"}
          animate="visible"
          exit={prefersReduced ? undefined : "exit"}
          variants={MODAL_BACKDROP_VARIANTS}
          onClick={() => {
            if (!isLoading) onClose();
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/45 backdrop-blur-[2px]"
        >
          <motion.div
            variants={prefersReduced ? undefined : MODAL_PANEL_VARIANTS}
            className="w-full max-w-md bg-surface border border-neutral-200 rounded-t-[14px] sm:rounded-[14px] shadow-modal overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="w-10 h-1 rounded-full bg-neutral-300 mx-auto mt-2.5 sm:hidden shrink-0"
              aria-hidden="true"
            />
            <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200 bg-surface-subtle">
              <div className="flex items-center gap-2.5">
                {isDestructive && (
                  <div className="w-7 h-7 rounded-[6px] bg-danger-bg border border-danger-border flex items-center justify-center text-danger shrink-0">
                    <AlertTriangle className="w-4 h-4" strokeWidth={1.5} />
                  </div>
                )}
                <h3
                  id="confirm-dialog-title"
                  className="text-sm font-semibold text-neutral-900"
                >
                  {title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="p-1.5 text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100 rounded-[6px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="px-5 py-4 text-xs text-neutral-600 leading-relaxed">
              {description}
            </div>

            <div className="flex items-center justify-end gap-2 px-5 py-3 bg-surface-subtle border-t border-neutral-200">
              <Button
                size="sm"
                variant="secondary"
                onClick={onClose}
                disabled={isLoading}
                autoFocus
              >
                {cancelLabel}
              </Button>
              <Button
                size="sm"
                variant={isDestructive ? "danger" : "primary"}
                onClick={onConfirm}
                loading={isLoading}
              >
                {confirmLabel}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
