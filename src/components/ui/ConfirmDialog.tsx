"use client";

import React, { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";
import { Button } from "./Button";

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
  // Accessible ESC key listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isLoading) {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-[2px] animate-fade-in"
    >
      <div
        className="w-full max-w-md bg-surface border border-neutral-200/90 rounded-t-[16px] sm:rounded-[12px] shadow-modal overflow-hidden transition-transform duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-neutral-300 mx-auto mt-2.5 sm:hidden shrink-0" aria-hidden="true" />
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200/70">
          <div className="flex items-center gap-2.5">
            {isDestructive && (
              <div className="w-7 h-7 rounded-[8px] bg-danger-50 border border-danger-200 flex items-center justify-center text-danger-600">
                <AlertTriangle className="w-4 h-4" strokeWidth={1.5} />
              </div>
            )}
            <h3 id="confirm-dialog-title" className="text-sm font-semibold text-neutral-900">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="p-1 text-neutral-400 hover:text-neutral-700 rounded-[6px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 text-xs text-neutral-600 leading-relaxed">
          {description}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 bg-neutral-50/80 border-t border-neutral-200/70">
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
      </div>
    </div>
  );
};
