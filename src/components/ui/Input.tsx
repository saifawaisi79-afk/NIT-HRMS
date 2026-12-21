"use client";

import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { MOTION_SPRINGS, MOTION_TRANSITIONS } from "@/lib/motion";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ComponentType<{ className?: string }>;
  error?: string;
  helperText?: string;
  label?: string;
  isValid?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      icon: Icon,
      error,
      helperText,
      label,
      isValid = false,
      className = "",
      id,
      ...props
    },
    ref
  ) => {
    const prefersReduced = useReducedMotion();

    return (
      <div className="w-full space-y-1">
        {label && (
          <label htmlFor={id} className="block text-xs font-medium text-neutral-700">
            {label}
            {props.required && <span className="text-danger ml-0.5">*</span>}
          </label>
        )}
        <div className={`relative ${error && !prefersReduced ? "motion-shake" : ""}`}>
          {Icon && (
            <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-neutral-400">
              <Icon className="w-3.5 h-3.5" />
            </div>
          )}
          <input
            id={id}
            ref={ref}
            className={`w-full h-9 text-xs bg-surface text-neutral-900 border rounded-[6px] transition-[border-color,box-shadow,background-color] duration-150 ease-out placeholder:text-neutral-400 focus:outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] disabled:bg-surface-subtle disabled:text-neutral-500 ${
              Icon ? "pl-8" : "pl-3"
            } ${isValid && !error ? "pr-8" : "pr-3"} ${
              error
                ? "border-danger focus:border-danger focus:shadow-[var(--focus-ring-danger)]"
                : "border-neutral-300 hover:border-neutral-400"
            } ${className}`}
            {...props}
          />
          <AnimatePresence>
            {isValid && !error && (
              <motion.span
                initial={prefersReduced ? false : { opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={MOTION_TRANSITIONS.fastEnter}
                aria-hidden="true"
                className="absolute inset-y-0 right-2.5 flex items-center pointer-events-none text-success"
              >
                <Check className="w-3.5 h-3.5" strokeWidth={2} />
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <AnimatePresence mode="wait">
          {error ? (
            <motion.p
              key="error"
              initial={prefersReduced ? false : { opacity: 0, y: -2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -2 }}
              transition={MOTION_TRANSITIONS.fastEnter}
              className="text-[11px] text-danger"
              role="alert"
            >
              {error}
            </motion.p>
          ) : helperText ? (
            <motion.p
              key="helper"
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={MOTION_TRANSITIONS.fastEnter}
              className="text-[11px] text-neutral-500"
            >
              {helperText}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
    );
  }
);
Input.displayName = "Input";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, helperText, children, className = "", id, ...props }, ref) => {
    const prefersReduced = useReducedMotion();

    return (
      <div className="w-full space-y-1">
        {label && (
          <label htmlFor={id} className="block text-xs font-medium text-neutral-700">
            {label}
            {props.required && <span className="text-danger ml-0.5">*</span>}
          </label>
        )}
        <select
          id={id}
          ref={ref}
          className={`w-full h-9 text-xs bg-surface text-neutral-900 border rounded-[6px] transition-[border-color,box-shadow,background-color] duration-150 ease-out focus:outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] px-3 disabled:bg-surface-subtle disabled:text-neutral-500 ${
            error
              ? `border-danger focus:border-danger focus:shadow-[var(--focus-ring-danger)] ${!prefersReduced ? "motion-shake" : ""}`
              : "border-neutral-300 hover:border-neutral-400"
          } ${className}`}
          {...props}
        >
          {children}
        </select>
        {error ? (
          <p className="text-[11px] text-danger animate-fade-in" role="alert">
            {error}
          </p>
        ) : helperText ? (
          <p className="text-[11px] text-neutral-500">{helperText}</p>
        ) : null}
      </div>
    );
  }
);
Select.displayName = "Select";

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel?: string;
  disabled?: boolean;
}

export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  ariaLabel,
  disabled = false,
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)] disabled:opacity-50 ${
        checked
          ? "bg-brand-700 border-brand-800"
          : "bg-neutral-200 border-neutral-300"
      }`}
    >
      {prefersReduced ? (
        <span
          aria-hidden="true"
          className={`pointer-events-none inline-block h-3.5 w-3.5 rounded-full bg-surface ${
            checked ? "translate-x-4" : "translate-x-0.5"
          }`}
        />
      ) : (
        <motion.span
          aria-hidden="true"
          animate={{ x: checked ? 16 : 2 }}
          transition={MOTION_SPRINGS.snappy}
          className="pointer-events-none inline-block h-3.5 w-3.5 rounded-full bg-surface shadow-sm"
        />
      )}
    </button>
  );
};
