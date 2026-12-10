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
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none font-sans"
    >
      {toasts.map((toast) => {
        const icons = {
          success: <CheckCircle2 strokeWidth={1.5} className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />,
          warning: <AlertTriangle strokeWidth={1.5} className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />,
          info: <Info strokeWidth={1.5} className="w-4 h-4 text-[#0369A1] shrink-0 mt-0.5" />,
          error: <XCircle strokeWidth={1.5} className="w-4 h-4 text-[#B91C1C] shrink-0 mt-0.5" />,
        };

        const borders = {
          success: "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]",
          warning: "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]",
          info: "border-[#BAE6FD] bg-[#F0F9FF] text-[#0369A1]",
          error: "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]",
        };

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-2.5 p-3 rounded-[8px] border shadow-popover transition-all duration-150 animate-fade-in ${borders[toast.type]}`}
          >
            {icons[toast.type]}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-1">
                <p className="text-xs font-semibold">{toast.title}</p>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  className="text-neutral-400 hover:text-neutral-700 p-0.5 rounded transition-colors focus:outline-none"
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
                  className="mt-1.5 text-xs font-semibold underline text-neutral-900 hover:text-brand-700 focus:outline-none transition-colors"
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
