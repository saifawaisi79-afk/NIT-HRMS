"use client";

import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MOTION_TRANSITIONS } from "@/lib/motion";

export interface FormFieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  htmlFor,
  required = false,
  error,
  hint,
  children,
  className = "",
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <div className={`space-y-1.5 ${className}`}>
      <label
        htmlFor={htmlFor}
        className="flex items-center justify-between text-xs font-medium text-neutral-700"
      >
        <span>
          {label}
          {required && <span className="text-danger ml-0.5">*</span>}
        </span>
      </label>
      <div className={error && !prefersReduced ? "motion-shake" : ""}>
        {children}
      </div>
      <AnimatePresence mode="wait">
        {error ? (
          <motion.p
            key="field-error"
            role="alert"
            initial={prefersReduced ? false : { opacity: 0, y: -2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -2 }}
            transition={MOTION_TRANSITIONS.fastEnter}
            className="text-[11px] font-medium text-danger"
          >
            {error}
          </motion.p>
        ) : hint ? (
          <motion.p
            key="field-hint"
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={MOTION_TRANSITIONS.fastEnter}
            className="text-[11px] text-neutral-500"
          >
            {hint}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
};
