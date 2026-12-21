"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, AlertCircle } from "lucide-react";
import {
  MOTION_DISTANCES,
  MOTION_DURATIONS_MS,
  MOTION_SPRINGS,
} from "@/lib/motion";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "xs" | "sm" | "md" | "lg";
  icon?: React.ComponentType<{ className?: string }>;
  iconPosition?: "left" | "right";
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  loading?: boolean;
  asyncState?: "idle" | "loading" | "success" | "error";
  disabledReason?: string;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "secondary",
      size = "sm",
      icon: Icon,
      iconPosition = "left",
      leftIcon,
      rightIcon,
      loading = false,
      asyncState,
      disabledReason,
      children,
      className = "",
      disabled,
      onClick,
      title,
      ...props
    },
    ref
  ) => {
    const prefersReduced = useReducedMotion();
    const [internalAsync, setInternalAsync] = useState<
      "idle" | "loading" | "success" | "error"
    >("idle");
    const wasExternalLoading = useRef(false);
    const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const mountedRef = useRef(true);

    useEffect(() => {
      mountedRef.current = true;
      return () => {
        mountedRef.current = false;
        if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      };
    }, []);

    // Track external loading -> done transition to briefly confirm with a check morph
    useEffect(() => {
      if (loading) {
        wasExternalLoading.current = true;
      } else if (wasExternalLoading.current && !asyncState) {
        wasExternalLoading.current = false;
        setInternalAsync("success");
        if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
        resetTimerRef.current = setTimeout(() => {
          if (mountedRef.current) setInternalAsync("idle");
        }, MOTION_DURATIONS_MS.successMorph);
      }
    }, [loading, asyncState]);

    const effectiveState: "idle" | "loading" | "success" | "error" =
      asyncState ?? (loading ? "loading" : internalAsync);

    const isPending = effectiveState === "loading";
    const isDisabled = Boolean(disabled || isPending);

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!onClick || isDisabled) return;

      const result = onClick(e) as unknown;
      // Derive pending/success/error state when onClick returns a Promise without changing execution timing
      if (
        result &&
        typeof result === "object" &&
        "then" in result &&
        typeof (result as Promise<unknown>).then === "function" &&
        asyncState === undefined &&
        !loading
      ) {
        setInternalAsync("loading");
        if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
        (result as Promise<unknown>).then(
          () => {
            if (!mountedRef.current) return;
            setInternalAsync("success");
            resetTimerRef.current = setTimeout(() => {
              if (mountedRef.current) setInternalAsync("idle");
            }, MOTION_DURATIONS_MS.successMorph);
          },
          () => {
            if (!mountedRef.current) return;
            setInternalAsync("error");
            resetTimerRef.current = setTimeout(() => {
              if (mountedRef.current) setInternalAsync("idle");
            }, MOTION_DURATIONS_MS.successMorph);
          }
        );
      }
    };

    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-[background-color,border-color,color,box-shadow,opacity] duration-150 ease-out select-none whitespace-nowrap focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)] disabled:opacity-50 disabled:cursor-not-allowed rounded-[6px]";

    const variantStyles = {
      primary:
        "bg-brand-cta text-white hover:bg-brand-cta-hover active:bg-brand-cta-active border border-brand-cta-hover shadow-card",
      secondary:
        "bg-surface text-neutral-900 hover:bg-surface-subtle active:bg-neutral-100 border border-neutral-300 shadow-card",
      outline:
        "bg-surface text-neutral-900 hover:bg-surface-subtle active:bg-neutral-100 border border-neutral-300 shadow-card",
      ghost:
        "bg-transparent text-neutral-700 hover:text-brand-700 hover:bg-brand-50 active:bg-brand-100 border border-transparent",
      danger:
        "bg-danger-solid text-white hover:bg-danger border border-danger shadow-card focus-visible:shadow-[var(--focus-ring-danger)]",
    };

    const sizeStyles = {
      xs: "h-7 px-2.5 text-[11px] gap-1.5",
      sm: "h-8 px-3 text-xs gap-1.5",
      md: "h-9 px-3.5 text-xs gap-2",
      lg: "h-10 px-4 text-sm gap-2",
    };

    const errorClass =
      effectiveState === "error"
        ? `ring-2 ring-danger/40 ${!prefersReduced ? "motion-shake" : ""}`
        : "";

    const resolvedTitle =
      isDisabled && disabledReason ? disabledReason : title;

    return (
      <motion.button
        ref={ref}
        disabled={isDisabled}
        aria-busy={isPending || undefined}
        title={resolvedTitle}
        onClick={handleClick}
        whileTap={
          !isDisabled && !prefersReduced
            ? { scale: MOTION_DISTANCES.pressScale }
            : undefined
        }
        transition={MOTION_SPRINGS.snappy}
        className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${errorClass} ${className}`}
        {...(props as Record<string, unknown>)}
      >
        {effectiveState === "loading" ? (
          <span
            aria-hidden="true"
            className="w-3.5 h-3.5 inline-flex items-center justify-center shrink-0"
          >
            <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
          </span>
        ) : effectiveState === "success" ? (
          <span
            aria-hidden="true"
            className="w-3.5 h-3.5 inline-flex items-center justify-center shrink-0 animate-fade-in"
          >
            <Check className="w-3.5 h-3.5" strokeWidth={2.2} />
          </span>
        ) : effectiveState === "error" ? (
          <span
            aria-hidden="true"
            className="w-3.5 h-3.5 inline-flex items-center justify-center shrink-0"
          >
            <AlertCircle className="w-3.5 h-3.5" strokeWidth={2} />
          </span>
        ) : leftIcon ? (
          <span className="shrink-0">{leftIcon}</span>
        ) : Icon && iconPosition === "left" ? (
          <Icon className="w-3.5 h-3.5 shrink-0" />
        ) : null}

        {children}

        {effectiveState === "idle" &&
          (rightIcon ? (
            <span className="shrink-0">{rightIcon}</span>
          ) : Icon && iconPosition === "right" ? (
            <Icon className="w-3.5 h-3.5 shrink-0" />
          ) : null)}

        {effectiveState !== "idle" && (
          <span className="sr-only" aria-live="polite">
            {effectiveState === "loading"
              ? "Processing"
              : effectiveState === "success"
                ? "Done"
                : "Action failed"}
          </span>
        )}
      </motion.button>
    );
  }
);
Button.displayName = "Button";
