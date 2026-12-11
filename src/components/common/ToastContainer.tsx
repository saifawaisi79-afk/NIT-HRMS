"use client";

import React from "react";
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";

export default function ToastContainer() {
  const { toasts, dismissToast } = useDepartment();

  if (toasts.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="Notifications"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-5 sm:right-5 z-50 flex flex-col gap-2 sm:max-w-sm sm:w-full pointer-events-none font-sans"
    >
      {toasts.map((toast) => {
        const icons = {
          success: <CheckCircle2 strokeWidth={1.5} className="w-4 h-4 text-success shrink-0 mt-0.5" />,
          warning: <AlertTriangle strokeWidth={1.5} className="w-4 h-4 text-warning shrink-0 mt-0.5" />,
          info: <Info strokeWidth={1.5} className="w-4 h-4 text-info shrink-0 mt-0.5" />,
          error: <XCircle strokeWidth={1.5} className="w-4 h-4 text-danger shrink-0 mt-0.5" />,
        };

        const borders = {
          success: "border-success-border bg-surface text-neutral-900",
          warning: "border-warning-border bg-surface text-neutral-900",
          info: "border-info-border bg-surface text-neutral-900",
          error: "border-danger-border bg-surface text-neutral-900",
        };

        const accentBars = {
          success: "border-l-[3px] border-l-success-solid",
          warning: "border-l-[3px] border-l-warning-solid",
          info: "border-l-[3px] border-l-info-solid",
          error: "border-l-[3px] border-l-danger-solid",
        };

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-2.5 p-3 rounded-[10px] border shadow-popover transition-all duration-150 ease-out animate-fade-in ${borders[toast.type]} ${accentBars[toast.type]}`}
          >
            {icons[toast.type]}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold text-neutral-900">{toast.title}</p>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  className="text-neutral-400 hover:text-neutral-700 p-0.5 rounded-[6px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                  aria-label="Dismiss toast"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
              <p className="text-[11px] text-neutral-600 mt-0.5 leading-normal">{toast.message}</p>
              {toast.undo && (
                <button
                  type="button"
                  onClick={() => {
                    toast.undo?.onUndo();
                    dismissToast(toast.id);
                  }}
                  className="mt-1.5 text-xs font-semibold underline text-brand-600 hover:text-brand-700 focus-visible:outline-none focus-ring rounded transition-colors"
                >
                  {toast.undo.label || "Undo"}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
