"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { MOTION_SPRINGS, MOTION_TRANSITIONS } from "@/lib/motion";

interface ToastEntry {
  id: string;
  title: string;
  message: string;
  type: "success" | "info" | "warning" | "error";
  undo?: {
    label?: string;
    onUndo: () => void;
  };
}

const barColors: Record<ToastEntry["type"], string> = {
  success: "bg-success-solid/75",
  warning: "bg-warning-solid/75",
  info: "bg-info-solid/75",
  error: "bg-danger-solid/75",
};

const ToastCard: React.FC<{
  toast: ToastEntry;
  onDismiss: (id: string) => void;
}> = ({ toast, onDismiss }) => {
  const prefersReduced = useReducedMotion();
  const totalDuration = toast.undo ? 8000 : 4000;
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef(totalDuration);
  const startedAtRef = useRef(Date.now());
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (paused) {
      if (timerRef.current) clearTimeout(timerRef.current);
      const elapsed = Date.now() - startedAtRef.current;
      remainingRef.current = Math.max(200, remainingRef.current - elapsed);
      return;
    }

    startedAtRef.current = Date.now();
    timerRef.current = setTimeout(() => {
      onDismiss(toast.id);
    }, remainingRef.current);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [paused, toast.id, onDismiss]);

  const icons = {
    success: (
      <CheckCircle2 strokeWidth={1.5} className="w-4 h-4 text-success shrink-0 mt-0.5" />
    ),
    warning: (
      <AlertTriangle strokeWidth={1.5} className="w-4 h-4 text-warning shrink-0 mt-0.5" />
    ),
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
    <motion.div
      layout={!prefersReduced}
      role="status"
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 24, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={
        prefersReduced
          ? { opacity: 0 }
          : { opacity: 0, x: 28, scale: 0.95, transition: MOTION_TRANSITIONS.exit }
      }
      transition={prefersReduced ? { duration: 0.1 } : MOTION_SPRINGS.gentle}
      drag={prefersReduced ? false : "x"}
      dragConstraints={{ left: 0, right: 160 }}
      dragElastic={0.25}
      onDragEnd={(_, info) => {
        if (info.offset.x > 64 || info.velocity.x > 300) {
          onDismiss(toast.id);
        }
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`group/toast relative overflow-hidden pointer-events-auto flex items-start gap-2.5 p-3 pb-3.5 rounded-[10px] border shadow-popover ${borders[toast.type]} ${accentBars[toast.type]}`}
    >
      {icons[toast.type]}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs font-semibold text-neutral-900">{toast.title}</p>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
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
              onDismiss(toast.id);
            }}
            className="mt-1.5 text-xs font-semibold underline text-brand-600 hover:text-brand-700 focus-visible:outline-none focus-ring rounded transition-colors"
          >
            {toast.undo.label || "Undo"}
          </button>
        )}
      </div>

      {/* Auto-dismiss countdown hairline (pauses on hover/focus, static under reduced motion) */}
      {!prefersReduced && (
        <span
          aria-hidden="true"
          style={{
            animationDuration: `${totalDuration}ms`,
            animationPlayState: paused ? "paused" : "running",
          }}
          className={`toast-progress-bar absolute bottom-0 left-0 right-0 h-[2px] ${barColors[toast.type]}`}
        />
      )}
    </motion.div>
  );
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useDepartment();

  return (
    <div
      role="region"
      aria-label="Notifications"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-5 sm:right-5 z-50 flex flex-col gap-2 sm:max-w-sm sm:w-full pointer-events-none font-sans print-hidden"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {toasts.map((toast) => (
          <ToastCard key={toast.id} toast={toast} onDismiss={dismissToast} />
        ))}
      </AnimatePresence>
    </div>
  );
}
