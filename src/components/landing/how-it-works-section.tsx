'use client';

import { motion } from 'framer-motion';
import { FileSpreadsheet, Cpu, ClipboardCheck } from 'lucide-react';
import { EASE_OUT_EXPO, fadeInUp, staggerContainer, getReducedMotionVariants } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

const STEPS = [
  {
    step: '01',
    title: 'Ingest Academic & Survey Data',
    description:
      'Upload 5,000+ student records or enter individual quiz, mid-term, attendance, and study-habit metrics.',
    icon: FileSpreadsheet,
  },
  {
    step: '02',
    title: 'Run Ensemble ML & XAI',
    description:
      'Five classifiers evaluate risk probability and compute per-feature contribution weights in real time.',
    icon: Cpu,
  },
  {
    step: '03',
    title: 'Trigger Early Interventions',
    description:
      'Advisors receive prioritized risk alerts, tailored recommendations, and printable counseling reports.',
    icon: ClipboardCheck,
  },
];

export function HowItWorksSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="how-it-works" className="border-t border-white/10 bg-slate-950 py-20 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
            Workflow
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            From Raw Marks to Actionable Insights
          </h2>
        </div>

        <div className="relative">
          {/* Connecting animated line (desktop) */}
          <div className="pointer-events-none absolute top-12 left-[16%] right-[16%] hidden h-px bg-white/10 lg:block">
            <motion.div
              initial={{ scaleX: prefersReducedMotion ? 1 : 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
              className="h-full w-full origin-left bg-gradient-to-r from-violet-500 via-indigo-400 to-cyan-400"
            />
          </div>

          <motion.div
            variants={getReducedMotionVariants(staggerContainer, prefersReducedMotion)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="grid grid-cols-1 gap-8 lg:grid-cols-3"
          >
            {STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  variants={getReducedMotionVariants(fadeInUp, prefersReducedMotion)}
                  className="relative rounded-[12px] border border-white/10 bg-white/[0.03] p-6 text-center backdrop-blur-md"
                >
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-violet-400/30 bg-slate-900 text-violet-300 shadow-lg shadow-violet-500/10">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-mono font-semibold text-violet-400">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-1.5 text-lg font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-400 leading-relaxed">{item.description}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
