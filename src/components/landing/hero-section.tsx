'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { TypeAnimation } from 'react-type-animation';
import { ArrowRight, Sparkles, ShieldCheck, BrainCircuit, TrendingUp } from 'lucide-react';
import { EASE_OUT_EXPO, fadeInUp, staggerContainer, getReducedMotionVariants } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });
  const mockupY = useTransform(scrollYProgress, [0, 1], [0, prefersReducedMotion ? 0 : 48]);

  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rotateX: -y * 8, rotateY: x * 8 });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden bg-slate-950 text-white pt-28 pb-20 md:pt-36 md:pb-28"
    >
      {/* Animated Aurora / Mesh Gradient Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className={`absolute -top-32 -left-24 h-96 w-96 rounded-full bg-violet-600/30 blur-[120px] ${
            prefersReducedMotion ? '' : 'animate-aurora'
          }`}
        />
        <div
          className={`absolute top-1/4 -right-24 h-[28rem] w-[28rem] rounded-full bg-indigo-500/25 blur-[130px] ${
            prefersReducedMotion ? '' : 'animate-aurora'
          }`}
          style={{ animationDelay: '-4s' }}
        />
        <div
          className={`absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-cyan-500/20 blur-[120px] ${
            prefersReducedMotion ? '' : 'animate-aurora'
          }`}
          style={{ animationDelay: '-8s' }}
        />
      </div>

      {/* Subtle SVG Noise Texture Overlay */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.035]"
        aria-hidden="true"
      >
        <filter id="hero-noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#hero-noise)" />
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Column: Copy & CTAs */}
          <motion.div
            variants={getReducedMotionVariants(staggerContainer, prefersReducedMotion)}
            initial="hidden"
            animate="visible"
            className="lg:col-span-7 space-y-6"
          >
            <motion.div
              variants={getReducedMotionVariants(fadeInUp, prefersReducedMotion)}
              className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-3.5 py-1.5 text-xs font-medium text-violet-200 backdrop-blur-md"
            >
              <Sparkles className="h-3.5 w-3.5 text-violet-400" />
              <span>DIU Academic Risk &amp; Explainable AI Platform</span>
            </motion.div>

            <motion.h1
              variants={getReducedMotionVariants(fadeInUp, prefersReducedMotion)}
              className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl leading-[1.1]"
            >
              Predict Academic Risk{' '}
              <span
                className={`bg-gradient-to-r from-violet-400 via-indigo-300 to-cyan-300 bg-clip-text text-transparent ${
                  prefersReducedMotion ? '' : 'animate-gradient-text'
                }`}
              >
                Before It&apos;s Too Late
              </span>
            </motion.h1>

            <motion.div
              variants={getReducedMotionVariants(fadeInUp, prefersReducedMotion)}
              className="h-8 text-base sm:text-lg text-slate-300 font-medium"
            >
              {prefersReducedMotion ? (
                <span>Explainable ML for 5,000+ DIU Student Records</span>
              ) : (
                <TypeAnimation
                  sequence={[
                    'Explainable ML for 5,000+ DIU Student Records',
                    2200,
                    'Early Intervention with 4-Tier Risk Classification',
                    2200,
                    '5 Ensemble Classifiers + Real-Time XAI Insights',
                    2200,
                  ]}
                  wrapper="span"
                  speed={52}
                  repeat={Infinity}
                />
              )}
            </motion.div>

            <motion.p
              variants={getReducedMotionVariants(fadeInUp, prefersReducedMotion)}
              className="max-w-xl text-sm sm:text-base text-slate-400 leading-relaxed"
            >
              EduPredict-AI combines Random Forest, Gradient Boosting, and Logistic Regression
              with transparent feature-importance breakdowns—empowering advisors and faculty to
              identify at-risk students early.
            </motion.p>

            {/* CTAs */}
            <motion.div
              variants={getReducedMotionVariants(fadeInUp, prefersReducedMotion)}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <Link
                href="/dashboard"
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-[8px] bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition-all hover:shadow-violet-500/40"
              >
                {/* Shine sweep */}
                {!prefersReducedMotion && (
                  <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                )}
                <span className="relative">Launch Dashboard</span>
                <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>

              <Link
                href="/prediction"
                className="inline-flex items-center gap-2 rounded-[8px] border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-slate-200 backdrop-blur-md transition-colors hover:bg-white/10 hover:text-white"
              >
                <BrainCircuit className="h-4 w-4 text-violet-400" />
                <span>Try Live Prediction</span>
              </Link>
            </motion.div>
          </motion.div>

          {/* Right Column: Floating Dashboard Mockup with Parallax + 3D Tilt */}
          <motion.div
            style={{ y: mockupY }}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="lg:col-span-5 perspective-[1200px]"
          >
            <motion.div
              animate={{ rotateX: tilt.rotateX, rotateY: tilt.rotateY }}
              transition={{ type: 'spring', stiffness: 220, damping: 24 }}
              className="rounded-[12px] border border-white/15 bg-slate-900/80 p-5 shadow-2xl shadow-violet-950/50 backdrop-blur-xl"
            >
              {/* Mockup Window Header */}
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <span className="text-[11px] font-medium text-slate-400">
                  EduPredict-AI • Live XAI Preview
                </span>
              </div>

              {/* Mockup Metrics */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Ensemble Score</span>
                    <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                  </div>
                  <p className="mt-1 text-2xl font-bold text-white">84.6%</p>
                  <span className="text-[11px] text-emerald-400">Tier 1 • Safe</span>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Model Confidence</span>
                    <ShieldCheck className="h-3.5 w-3.5 text-violet-400" />
                  </div>
                  <p className="mt-1 text-2xl font-bold text-white">95.4%</p>
                  <span className="text-[11px] text-violet-300">5 Classifiers</span>
                </div>
              </div>

              {/* XAI Feature Importance Bars */}
              <div className="space-y-2.5 rounded-lg border border-white/10 bg-white/5 p-3.5">
                <p className="text-xs font-semibold text-slate-300">
                  XAI Feature Contributions
                </p>
                {[
                  { label: 'Mid-term & Quiz Marks', pct: '88%', color: 'bg-violet-500' },
                  { label: 'Class Attendance Rate', pct: '76%', color: 'bg-indigo-400' },
                  { label: 'Daily Self-Study Hours', pct: '64%', color: 'bg-cyan-400' },
                ].map((item) => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>{item.label}</span>
                      <span className="text-slate-200">{item.pct}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className={`h-full rounded-full ${item.color}`} style={{ width: item.pct }} />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
