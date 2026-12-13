'use client';

import CountUp from 'react-countup';
import { motion } from 'framer-motion';
import { Award, CheckCircle2, Database, GraduationCap } from 'lucide-react';
import { fadeInUp, staggerContainer, getReducedMotionVariants } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

const STATS = [
  { label: 'ML Models', end: 5, suffix: '' },
  { label: 'Model Accuracy', end: 95, suffix: '%+' },
  { label: 'Predictions Run', end: 1000, suffix: '+' },
];

const BADGES = [
  { label: 'DIU 30-Department Schema', icon: GraduationCap },
  { label: '5,000+ Student Dataset', icon: Database },
  { label: 'Explainable AI (XAI)', icon: Award },
  { label: 'FERPA-Aligned Privacy', icon: CheckCircle2 },
];

export function StatsTrustSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="stats" className="border-t border-white/10 bg-slate-950 py-20 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Animated Stats */}
        <motion.div
          variants={getReducedMotionVariants(staggerContainer, prefersReducedMotion)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          className="grid grid-cols-1 gap-6 sm:grid-cols-3"
        >
          {STATS.map((stat) => (
            <motion.div
              key={stat.label}
              variants={getReducedMotionVariants(fadeInUp, prefersReducedMotion)}
              className="rounded-[12px] border border-white/10 bg-white/5 p-8 text-center backdrop-blur-xl"
            >
              <div className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-violet-300 to-cyan-300 bg-clip-text text-transparent">
                {prefersReducedMotion ? (
                  <span>
                    {stat.end}
                    {stat.suffix}
                  </span>
                ) : (
                  <CountUp
                    end={stat.end}
                    suffix={stat.suffix}
                    duration={2.2}
                    enableScrollSpy
                    scrollSpyOnce
                  />
                )}
              </div>
              <p className="mt-2 text-sm font-medium text-slate-400">{stat.label}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Trust / Academic Badges */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          {BADGES.map((badge) => {
            const Icon = badge.icon;
            return (
              <div
                key={badge.label}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-slate-300"
              >
                <Icon className="h-4 w-4 text-violet-400" />
                <span>{badge.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
