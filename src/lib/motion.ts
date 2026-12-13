import type { Transition, Variants } from 'framer-motion';

/**
 * Custom ease-out-expo curve for crisp, natural deceleration.
 */
export const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

export const MOTION_DURATION = {
  fast: 0.15,
  normal: 0.3,
  slow: 0.5,
} as const;

export const defaultTransition: Transition = {
  duration: MOTION_DURATION.normal,
  ease: EASE_OUT_EXPO,
};

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.normal,
      ease: EASE_OUT_EXPO,
    },
  },
};

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: MOTION_DURATION.normal,
      ease: EASE_OUT_EXPO,
    },
  },
};

export const slideInRight: Variants = {
  hidden: { opacity: 0, x: 20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: MOTION_DURATION.normal,
      ease: EASE_OUT_EXPO,
    },
  },
};

/**
 * Returns reduced-motion-safe props for Framer Motion elements.
 */
export function getReducedMotionVariants(
  variants: Variants,
  reducedMotion: boolean
): Variants {
  if (!reducedMotion) return variants;
  return {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.01 } },
  };
}
