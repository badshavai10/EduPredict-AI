'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { EASE_OUT_EXPO, MOTION_DURATION } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
        animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
        transition={{
          duration: prefersReducedMotion ? 0.01 : MOTION_DURATION.normal,
          ease: EASE_OUT_EXPO,
        }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
