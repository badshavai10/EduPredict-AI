'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, LineChart, ShieldAlert, Users } from 'lucide-react';
import { fadeInUp, staggerContainer, getReducedMotionVariants } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

const FEATURES = [
  {
    title: '5-Model ML Ensemble',
    description:
      'Combines Random Forest, Gradient Boosting, Logistic Regression, Decision Tree, and SVM for high-precision academic risk scoring.',
    icon: Brain,
  },
  {
    title: 'Explainable AI (XAI)',
    description:
      'Transparent feature-importance breakdowns show exactly how attendance, quiz marks, and study habits drive each prediction.',
    icon: LineChart,
  },
  {
    title: '4-Tier Early Warning',
    description:
      'Automatically classifies students into Safe, Moderate, High, and Critical risk tiers based on the 100-mark DIU assessment schema.',
    icon: ShieldAlert,
  },
  {
    title: 'Role-Based Interventions',
    description:
      'Dedicated portals for Advisors, Faculty, Department Chairmen, and Students with printable counseling reports.',
    icon: Users,
  },
];

function SpotlightCard({
  title,
  description,
  icon: Icon,
  reducedMotion,
}: {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  reducedMotion: boolean;
}) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      variants={getReducedMotionVariants(fadeInUp, reducedMotion)}
      onMouseMove={(e) => {
        if (reducedMotion) return;
        const rect = e.currentTarget.getBoundingClientRect();
        setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative overflow-hidden rounded-[12px] border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition-colors hover:border-violet-400/40"
    >
      {/* Cursor-following spotlight glow */}
      {!reducedMotion && (
        <div
          className="pointer-events-none absolute -inset-px rounded-[12px] transition-opacity duration-300"
          style={{
            opacity: isHovered ? 1 : 0,
            background: `radial-gradient(280px circle at ${mousePos.x}px ${mousePos.y}px, rgba(139, 92, 246, 0.18), transparent 70%)`,
          }}
        />
      )}

      <div className="relative z-10 space-y-3">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-violet-400/25 bg-violet-500/15 text-violet-300">
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        <p className="text-sm leading-relaxed text-slate-400">{description}</p>
      </div>
    </motion.div>
  );
}

export function FeaturesSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="features" className="bg-slate-950 py-20 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-14">
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">
            Capabilities
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Built for Proactive Academic Advising
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-400">
            Every prediction is backed by interpretable ML metrics and actionable intervention workflows.
          </p>
        </div>

        <motion.div
          variants={getReducedMotionVariants(staggerContainer, prefersReducedMotion)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {FEATURES.map((feature) => (
            <SpotlightCard
              key={feature.title}
              {...feature}
              reducedMotion={prefersReducedMotion}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
