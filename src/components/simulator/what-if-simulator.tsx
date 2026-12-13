'use client';

import { useEffect, useState } from 'react';
import CountUp from 'react-countup';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, RotateCcw, Save, Sliders, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { EASE_OUT_EXPO } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

interface SimulatorState {
  attendance: number;
  studyHours: number;
  assignmentCompletion: number;
  cgpa: number;
  previousExamScore: number;
}

const INITIAL_STATE: SimulatorState = {
  attendance: 72,
  studyHours: 14,
  assignmentCompletion: 75,
  cgpa: 2.95,
  previousExamScore: 66,
};

function getRiskBadgeClass(level: string) {
  if (level === 'CRITICAL') return 'bg-rose-500/15 text-rose-600 border-rose-500/30 dark:text-rose-300';
  if (level === 'HIGH') return 'bg-orange-500/15 text-orange-600 border-orange-500/30 dark:text-orange-300';
  if (level === 'MEDIUM') return 'bg-amber-500/15 text-amber-600 border-amber-500/30 dark:text-amber-300';
  return 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30 dark:text-emerald-300';
}

export function WhatIfSimulator() {
  const prefersReducedMotion = useReducedMotion();
  const [params, setParams] = useState<SimulatorState>(INITIAL_STATE);
  const [baselineProb] = useState<number>(68);
  const [passProb, setPassProb] = useState<number>(68);
  const [confidence, setConfidence] = useState<number>(88);
  const [riskLevel, setRiskLevel] = useState<string>('MEDIUM');
  const [draggingKey, setDraggingKey] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/predict', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(params),
        });
        if (res.ok) {
          const data = await res.json();
          setPassProb(data.passProbability);
          setConfidence(data.confidence);
          setRiskLevel(data.riskLevel);
        }
      } catch {
        // Keep optimistic UI
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [params]);

  const delta = passProb - baselineProb;

  const sliders: {
    key: keyof SimulatorState;
    label: string;
    min: number;
    max: number;
    step: number;
    unit: string;
  }[] = [
    { key: 'attendance', label: 'Attendance', min: 0, max: 100, step: 1, unit: '%' },
    { key: 'studyHours', label: 'Study Hours / Week', min: 0, max: 50, step: 1, unit: 'h' },
    { key: 'assignmentCompletion', label: 'Assignment Completion', min: 0, max: 100, step: 1, unit: '%' },
    { key: 'cgpa', label: 'Current CGPA', min: 0, max: 4, step: 0.05, unit: '' },
    { key: 'previousExamScore', label: 'Previous Exam Score', min: 0, max: 100, step: 1, unit: '%' },
  ];

  return (
    <div className="rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-violet-500" />
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              What-If Score Simulator
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Adjust habits &amp; marks to see real-time pass probability impact
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setParams(INITIAL_STATE)}
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset to current</span>
          </button>
          <button
            type="button"
            onClick={() =>
              toast.success('Scenario saved', {
                description: `Projected Pass Probability: ${passProb}% (${riskLevel})`,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-[8px] bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-500 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save scenario</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Panel: Interactive Sliders */}
        <div className="lg:col-span-7 space-y-5">
          {sliders.map((s) => {
            const val = params[s.key];
            const isDragging = draggingKey === s.key;
            return (
              <div key={s.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                    <Sliders className="h-3.5 w-3.5 text-violet-500" />
                    {s.label}
                  </span>
                  <span className="font-mono font-bold text-violet-600 dark:text-violet-400">
                    {s.key === 'cgpa' ? val.toFixed(2) : val}
                    {s.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={val}
                  onMouseDown={() => setDraggingKey(s.key)}
                  onMouseUp={() => setDraggingKey(null)}
                  onTouchStart={() => setDraggingKey(s.key)}
                  onTouchEnd={() => setDraggingKey(null)}
                  onChange={(e) =>
                    setParams((prev) => ({ ...prev, [s.key]: Number(e.target.value) }))
                  }
                  className={`w-full accent-violet-600 cursor-pointer transition-shadow ${
                    isDragging ? 'drop-shadow-[0_0_8px_rgba(139,92,246,0.65)]' : ''
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Right Panel: Live Prediction & Before/After */}
        <motion.div
          layout
          className="lg:col-span-5 flex flex-col justify-between rounded-[12px] border border-violet-200/70 bg-gradient-to-br from-violet-50/70 to-cyan-50/40 p-6 dark:border-violet-500/20 dark:from-violet-950/30 dark:to-slate-900"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Projected Pass Probability
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition-colors ${getRiskBadgeClass(
                riskLevel
              )}`}
            >
              {riskLevel}
            </span>
          </div>

          <div className="my-6 text-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={passProb}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.05 }}
                transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                className="text-5xl font-black tracking-tight text-slate-900 dark:text-white"
              >
                {prefersReducedMotion ? (
                  `${passProb}%`
                ) : (
                  <CountUp end={passProb} suffix="%" duration={0.45} preserveValue />
                )}
              </motion.div>
            </AnimatePresence>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Model Confidence: <strong>{confidence}%</strong>
            </p>
          </div>

          {/* Before vs After Comparison */}
          <div className="flex items-center justify-between rounded-lg border border-white/60 bg-white/80 px-4 py-3 text-xs dark:border-white/10 dark:bg-slate-900/70">
            <div>
              <p className="text-slate-500">Before</p>
              <p className="font-mono font-bold text-slate-800 dark:text-slate-200">
                {baselineProb}%
              </p>
            </div>
            <div
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono font-bold ${
                delta >= 0
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
              }`}
            >
              {delta >= 0 ? (
                <ArrowUpRight className="h-3.5 w-3.5" />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5" />
              )}
              <span>{delta >= 0 ? `+${delta}%` : `${delta}%`}</span>
            </div>
            <div className="text-right">
              <p className="text-slate-500">After</p>
              <p className="font-mono font-bold text-violet-600 dark:text-violet-400">
                {passProb}%
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
