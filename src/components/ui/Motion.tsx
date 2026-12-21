"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useInView as useFramerInView,
  useReducedMotion,
} from "framer-motion";
import {
  COLLAPSE_VARIANTS,
  MOTION_DISTANCES,
  MOTION_DURATIONS,
  MOTION_EASINGS,
  MOTION_STAGGER,
  MOTION_TRANSITIONS,
  MOTION_VIEWPORT,
  REVEAL_VARIANTS,
  staggerDelayForIndex,
} from "@/lib/motion";

/**
 * Global MotionConfig enforcing OS prefers-reduced-motion across every portal.
 */
export const MotionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
};

export const useInView = useFramerInView;

export interface UseCountUpOptions {
  value: number;
  durationMs?: number;
  enabled?: boolean;
}

/**
 * Reusable count-up hook with reduced-motion fallback and change detection.
 * - Counts 0 -> value once when `enabled` becomes true.
 * - Smoothly interpolates and sets `justChanged` when `value` updates afterward.
 */
export function useCountUp({
  value,
  durationMs = 520,
  enabled = true,
}: UseCountUpOptions) {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState<number>(prefersReduced ? value : 0);
  const [justChanged, setJustChanged] = useState(false);
  const hasAnimatedInitialRef = useRef(false);
  const prevTargetRef = useRef(value);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      hasAnimatedInitialRef.current = true;
      prevTargetRef.current = value;
      return;
    }

    if (!enabled) return;

    const isUpdate = hasAnimatedInitialRef.current && prevTargetRef.current !== value;
    const from = isUpdate ? prevTargetRef.current : hasAnimatedInitialRef.current ? value : 0;
    const effectiveDuration = isUpdate ? 240 : durationMs;

    if (isUpdate) {
      setJustChanged(true);
    }

    let frameId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / effectiveDuration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + (value - from) * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
        hasAnimatedInitialRef.current = true;
        prevTargetRef.current = value;
      }
    };

    frameId = requestAnimationFrame(tick);
    const resetHighlight = isUpdate
      ? setTimeout(() => setJustChanged(false), 550)
      : null;

    return () => {
      cancelAnimationFrame(frameId);
      if (resetHighlight) clearTimeout(resetHighlight);
    };
  }, [value, durationMs, enabled, prefersReduced]);

  return { display, justChanged, prefersReduced: Boolean(prefersReduced) };
}

function formatNumericDisplay(
  num: number,
  decimals: number,
  indianFormat: boolean
): string {
  const rounded = decimals > 0 ? Number(num.toFixed(decimals)) : Math.round(num);
  if (indianFormat) {
    return rounded.toLocaleString("en-IN", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }
  return decimals > 0 ? rounded.toFixed(decimals) : String(rounded);
}

export interface CountUpProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  indianFormat?: boolean;
  durationMs?: number;
  className?: string;
  highlightOnChange?: boolean;
}

export const CountUpNumber: React.FC<CountUpProps> = ({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  indianFormat = false,
  durationMs = 520,
  className = "",
  highlightOnChange = true,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useFramerInView(ref, { once: true, amount: "some" });
  const { display, justChanged, prefersReduced } = useCountUp({
    value,
    durationMs,
    enabled: inView,
  });

  const finalFormatted = `${prefix}${formatNumericDisplay(value, decimals, indianFormat)}${suffix}`;
  const animatedFormatted = `${prefix}${formatNumericDisplay(display, decimals, indianFormat)}${suffix}`;

  if (prefersReduced) {
    return <span className={`tabular-nums ${className}`}>{finalFormatted}</span>;
  }

  return (
    <span
      ref={ref}
      className={`tabular-nums inline-block rounded-[4px] transition-colors duration-300 ${
        highlightOnChange && justChanged ? "bg-brand-50 text-brand-800 px-1 -mx-1" : ""
      } ${className}`}
    >
      {/* Real target value stays present in the DOM for assistive tech */}
      <span className="sr-only">{finalFormatted}</span>
      <span aria-hidden="true">{animatedFormatted}</span>
    </span>
  );
};

export const AnimatedNumber = CountUpNumber;

export interface StaggerProps {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}

export const StaggerGroup: React.FC<StaggerProps> = ({
  children,
  className = "",
  staggerDelay = MOTION_STAGGER.interval,
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const StaggerItem: React.FC<{
  children: React.ReactNode;
  className?: string;
  index?: number;
}> = ({ children, className = "", index }) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  if (typeof index === "number") {
    return (
      <motion.div
        variants={{
          hidden: { opacity: 0, y: MOTION_DISTANCES.revealY },
          visible: {
            opacity: 1,
            y: 0,
            transition: {
              duration: MOTION_DURATIONS.base,
              ease: MOTION_EASINGS.easeOut,
              delay: staggerDelayForIndex(index),
            },
          },
        }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: MOTION_DISTANCES.revealY },
        visible: {
          opacity: 1,
          y: 0,
          transition: MOTION_TRANSITIONS.enter,
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export interface RevealProps {
  children: React.ReactNode;
  index?: number;
  className?: string;
  once?: boolean;
}

/**
 * Single lightweight scroll/mount reveal capped at max 8 staggered siblings.
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  index = 0,
  className = "",
  once = true,
}) => {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ ...MOTION_VIEWPORT, once }}
      custom={index}
      variants={REVEAL_VARIANTS}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * Route-level enter transition (fade + 8px upward shift, 200ms ease-out).
 * Skips entrance offset on initial SSR/hydration mount so LCP isn't delayed,
 * and never delays subsequent navigation.
 */
export const PageTransition: React.FC<{
  routeKey: string;
  children: React.ReactNode;
  className?: string;
}> = ({ routeKey, children, className = "" }) => {
  const prefersReduced = useReducedMotion();
  const isFirstMountRef = useRef(true);

  useEffect(() => {
    isFirstMountRef.current = false;
  }, []);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      key={routeKey}
      initial={
        isFirstMountRef.current
          ? false
          : { opacity: 0, y: MOTION_DISTANCES.revealY }
      }
      animate={{ opacity: 1, y: 0 }}
      transition={MOTION_TRANSITIONS.pageEnter}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * Smooth vertical height + opacity Presence wrapper for banners, filters, and queues.
 */
export const PresenceCollapse: React.FC<{
  show: boolean;
  children: React.ReactNode;
  className?: string;
}> = ({ show, children, className = "" }) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return show ? <div className={className}>{children}</div> : null;
  }

  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={COLLAPSE_VARIANTS}
          className={className}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/**
 * Interactive clickable card surface (2px hover lift + gentle press scale).
 * Static cards should NOT use this component.
 */
export const InteractiveCard: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}> = ({ children, onClick, className = "" }) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <div onClick={onClick} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      onClick={onClick}
      whileHover={{ y: MOTION_DISTANCES.hoverCardY }}
      whileTap={{ scale: 0.99 }}
      transition={MOTION_TRANSITIONS.fastEnter}
      className={className}
    >
      {children}
    </motion.div>
  );
};
