import type { Transition, Variants } from "framer-motion";

/**
 * CSE NEXUS — CENTRALIZED MOTION SYSTEM
 * Restraint & consistency tokens shared across Student, Faculty, HOD, Administration & IT portals.
 *
 * Rules:
 * - Instant feedback: 100ms
 * - Micro hover/focus: 150ms
 * - Standard UI transitions: 200ms
 * - Moderate reveals / drawers: 300ms
 * - Slow page / progress curves: 450ms–700ms (page/chart level only)
 * - Stagger capped at 8 siblings (35ms intervals; remaining appear together)
 * - Transform & opacity only for 60fps performance
 */

export const MOTION_DURATIONS = {
  instant: 0.1,
  fast: 0.15,
  base: 0.2,
  moderate: 0.3,
  slow: 0.45,
  chart: 0.68,
} as const;

export const MOTION_DURATIONS_MS = {
  instant: 100,
  fast: 150,
  base: 200,
  moderate: 300,
  slow: 450,
  tooltipOpen: 300,
  tooltipClose: 100,
  shake: 250,
  successMorph: 1000,
} as const;

export const MOTION_EASINGS = {
  easeOut: [0.16, 1, 0.3, 1] as const,
  easeIn: [0.7, 0, 0.84, 0] as const,
  easeInOut: [0.4, 0, 0.2, 1] as const,
} as const;

export const MOTION_SPRINGS = {
  gentle: {
    type: "spring" as const,
    stiffness: 300,
    damping: 30,
  },
  snappy: {
    type: "spring" as const,
    stiffness: 360,
    damping: 28,
  },
  badge: {
    type: "spring" as const,
    stiffness: 420,
    damping: 24,
  },
} as const;

export const MOTION_STAGGER = {
  interval: 0.035, // 35ms (30-50ms range)
  maxItems: 8,
} as const;

export const MOTION_DISTANCES = {
  revealY: 8,
  subtleY: 4,
  tooltipY: 2,
  hoverCardY: -2,
  pressScale: 0.97,
  hoverScale: 1.02,
  modalScale: 0.96,
  popoverScale: 0.96,
  drawerX: 24,
} as const;

export const MOTION_TRANSITIONS = {
  enter: {
    duration: MOTION_DURATIONS.base,
    ease: MOTION_EASINGS.easeOut,
  } satisfies Transition,
  fastEnter: {
    duration: MOTION_DURATIONS.fast,
    ease: MOTION_EASINGS.easeOut,
  } satisfies Transition,
  exit: {
    duration: MOTION_DURATIONS.instant,
    ease: MOTION_EASINGS.easeIn,
  } satisfies Transition,
  move: {
    duration: MOTION_DURATIONS.base,
    ease: MOTION_EASINGS.easeInOut,
  } satisfies Transition,
  moderate: {
    duration: MOTION_DURATIONS.moderate,
    ease: MOTION_EASINGS.easeOut,
  } satisfies Transition,
  pageEnter: {
    duration: MOTION_DURATIONS.base,
    ease: MOTION_EASINGS.easeOut,
  } satisfies Transition,
  spring: MOTION_SPRINGS.gentle satisfies Transition,
  snappySpring: MOTION_SPRINGS.snappy satisfies Transition,
  badgePop: MOTION_SPRINGS.badge satisfies Transition,
} as const;

/**
 * Computes staggered entrance delay clamped at 8 items (30-50ms interval).
 * Siblings at index >= 8 appear concurrently with the 8th item.
 */
export function staggerDelayForIndex(
  index: number,
  interval = MOTION_STAGGER.interval,
  maxItems = MOTION_STAGGER.maxItems
): number {
  const clamped = Math.max(0, Math.min(index, maxItems - 1));
  return Number((clamped * interval).toFixed(3));
}

export const MOTION_VIEWPORT = {
  once: true,
  amount: 0.12,
} as const;

export const REVEAL_VARIANTS: Variants = {
  hidden: {
    opacity: 0,
    y: MOTION_DISTANCES.revealY,
  },
  visible: (customIndex = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATIONS.base,
      ease: MOTION_EASINGS.easeOut,
      delay: staggerDelayForIndex(typeof customIndex === "number" ? customIndex : 0),
    },
  }),
};

export const POPOVER_VARIANTS: Variants = {
  hidden: {
    opacity: 0,
    scale: MOTION_DISTANCES.popoverScale,
    y: -MOTION_DISTANCES.subtleY,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: MOTION_TRANSITIONS.fastEnter,
  },
  exit: {
    opacity: 0,
    scale: MOTION_DISTANCES.popoverScale,
    y: -2,
    transition: MOTION_TRANSITIONS.exit,
  },
};

export const MODAL_BACKDROP_VARIANTS: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: MOTION_DURATIONS.fast, ease: MOTION_EASINGS.easeOut },
  },
  exit: {
    opacity: 0,
    transition: { duration: MOTION_DURATIONS.instant, ease: MOTION_EASINGS.easeIn },
  },
};

export const MODAL_PANEL_VARIANTS: Variants = {
  hidden: {
    opacity: 0,
    scale: MOTION_DISTANCES.modalScale,
    y: MOTION_DISTANCES.subtleY,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: MOTION_TRANSITIONS.enter,
  },
  exit: {
    opacity: 0,
    scale: 0.98,
    y: 4,
    transition: MOTION_TRANSITIONS.exit,
  },
};

export const DRAWER_PANEL_VARIANTS: Variants = {
  hidden: {
    x: "100%",
    opacity: 0.85,
  },
  visible: {
    x: 0,
    opacity: 1,
    transition: MOTION_TRANSITIONS.moderate,
  },
  exit: {
    x: "100%",
    opacity: 0.85,
    transition: {
      duration: MOTION_DURATIONS.fast,
      ease: MOTION_EASINGS.easeIn,
    },
  },
};

export const COLLAPSE_VARIANTS: Variants = {
  hidden: {
    opacity: 0,
    height: 0,
    overflow: "hidden",
  },
  visible: {
    opacity: 1,
    height: "auto",
    overflow: "hidden",
    transition: MOTION_TRANSITIONS.enter,
  },
  exit: {
    opacity: 0,
    height: 0,
    overflow: "hidden",
    transition: {
      duration: MOTION_DURATIONS.fast,
      ease: MOTION_EASINGS.easeIn,
    },
  },
};
