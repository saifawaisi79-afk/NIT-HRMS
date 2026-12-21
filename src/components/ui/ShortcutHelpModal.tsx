"use client";

import React, { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Keyboard, X } from "lucide-react";
import {
  MODAL_BACKDROP_VARIANTS,
  MODAL_PANEL_VARIANTS,
} from "@/lib/motion";

export interface ShortcutHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const shortcuts = [
  { group: "Global Navigation", items: [
    { keys: ["⌘", "K"], desc: "Open Command Palette (search pages, people, courses, actions)" },
    { keys: ["G", "D"], desc: "Go to Dashboard" },
    { keys: ["G", "A"], desc: "Go to Attendance" },
    { keys: ["G", "T"], desc: "Go to Timetable" },
    { keys: ["G", "S"], desc: "Go to Subjects / Courses" },
    { keys: ["G", "F"], desc: "Go to Fees & Payments" },
    { keys: ["G", "M"], desc: "Go to Messages" },
    { keys: ["?"], desc: "Show or hide keyboard shortcuts" },
  ]},
  { group: "Attendance Register (Faculty / HOD)", items: [
    { keys: ["P"], desc: "Mark active student Present" },
    { keys: ["A"], desc: "Mark active student Absent" },
    { keys: ["L"], desc: "Mark active student Late" },
    { keys: ["O"], desc: "Mark active student On Duty" },
    { keys: ["↑", "↓"], desc: "Move to previous / next student row" },
  ]},
];

export const ShortcutHelpModal: React.FC<ShortcutHelpModalProps> = ({
  isOpen,
  onClose,
}) => {
  const prefersReduced = useReducedMotion();
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("keydown", handleKey);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Keyboard Shortcuts"
          initial={prefersReduced ? false : "hidden"}
          animate="visible"
          exit={prefersReduced ? undefined : "exit"}
          variants={MODAL_BACKDROP_VARIANTS}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
        >
          <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
          <motion.div
            variants={prefersReduced ? undefined : MODAL_PANEL_VARIANTS}
            className="relative z-10 w-full max-w-lg bg-surface rounded-[18px] shadow-modal border border-neutral-200 overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-border-subtle bg-surface-raised flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Keyboard className="w-4 h-4 text-brand-700" strokeWidth={1.6} />
                <h2 className="text-base font-serif font-medium text-neutral-900">
                  Keyboard Shortcuts
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close shortcuts dialog"
                className="p-1.5 rounded-[6px] text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors focus-visible:outline-none focus-ring"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto">
              {shortcuts.map((sec) => (
                <div key={sec.group} className="space-y-2.5">
                  <p className="overline-label">{sec.group}</p>
                  <div className="divide-y divide-border-subtle rounded-[10px] border border-border-subtle bg-surface-subtle">
                    {sec.items.map((item) => (
                      <div
                        key={item.desc}
                        className="flex items-center justify-between gap-4 px-3.5 py-2.5 text-xs"
                      >
                        <span className="text-neutral-700">{item.desc}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          {item.keys.map((k, idx) => (
                            <React.Fragment key={idx}>
                              <kbd className="min-w-[22px] h-5 px-1.5 inline-flex items-center justify-center font-mono text-[10px] font-semibold text-neutral-700 bg-surface border border-neutral-300 rounded-[4px] shadow-card">
                                {k}
                              </kbd>
                              {idx < item.keys.length - 1 && (
                                <span className="text-neutral-400 text-[10px]">+</span>
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
