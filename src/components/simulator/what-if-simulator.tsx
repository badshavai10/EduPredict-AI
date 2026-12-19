'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import CountUp from 'react-countup';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Info,
  Loader2,
  RefreshCw,
  RotateCcw,
  Save,
  Sliders,
  Sparkles,
} from 'lucide-react';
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
  if (level === 'CRITICAL')
    return 'bg-rose-500/15 text-rose-700 border-rose-500/30 dark:text-rose-300';
  if (level === 'HIGH')
    return 'bg-orange-500/15 text-orange-700 border-orange-500/30 dark:text-orange-300';
  if (level === 'MEDIUM')
    return 'bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-300';
  return 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300';
}

export function WhatIfSimulator() {
  const prefersReducedMotion = useReducedMotion();
  const [params, setParams] = useState<SimulatorState>(INITIAL_STATE);
  const [autoPredict, setAutoPredict] = useState(true);
  const [hasPredicted, setHasPredicted] = useState(false);
  const [isStale, setIsStale] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [baselineProb] = useState<number>(68);
  const [passProb, setPassProb] = useState<number | null>(null);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [riskLevel, setRiskLevel] = useState<string | null>(null);
  const [draggingKey, setDraggingKey] = useState<string | null>(null);

  const inFlightRef = useRef(false);

  const runPrediction = useCallback(async (input: SimulatorState) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Prediction request failed');
      }
      const data = await res.json();
      setPassProb(data.passProbability);
      setConfidence(data.confidence);
      setRiskLevel(data.riskLevel);
      setHasPredicted(true);
      setIsStale(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to calculate prediction.');
    } finally {
      inFlightRef.current = false;
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!autoPredict) return;
    const timer = setTimeout(() => {
      runPrediction(params);
    }, 300);
    return () => clearTimeout(timer);
  }, [params, autoPredict, runPrediction]);

  const handleParamChange = (key: keyof SimulatorState, value: number) => {
    setParams((prev) => ({ ...prev, [key]: value }));
    if (hasPredicted && !autoPredict) {
      setIsStale(true);
    }
  };

  const delta = passProb !== null ? passProb - baselineProb : 0;

  const sliders: {
    key: keyof SimulatorState;
    label: string;
    helper: string;
    min: number;
    max: number;
    step: number;
    unit: string;
  }[] = [
    {
      key: 'attendance',
      label: 'Class Attendance',
      helper: 'Accepted range: 0–100%',
      min: 0,
      max: 100,
      step: 1,
      unit: '%',
    },
    {
      key: 'studyHours',
      label: 'Weekly Self-Study Hours',
      helper: 'Accepted range: 0–50 hrs/wk',
      min: 0,
      max: 50,
      step: 1,
      unit: ' hrs/wk',
    },
    {
      key: 'assignmentCompletion',
      label: 'Assignment Completion',
      helper: 'Accepted range: 0–100%',
      min: 0,
      max: 100,
      step: 1,
      unit: '%',
    },
    {
      key: 'cgpa',
      label: 'Current CGPA',
      helper: 'Accepted range: 0.00–4.00',
      min: 0,
      max: 4,
      step: 0.05,
      unit: ' / 4.00',
    },
    {
      key: 'previousExamScore',
      label: 'Previous Exam Score',
      helper: 'Accepted range: 0–100%',
      min: 0,
      max: 100,
      step: 1,
      unit: '%',
    },
  ];

  return (
    <section
      aria-labelledby="what-if-heading"
      className="rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900/70"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-violet-500" aria-hidden="true" />
          <div>
            <h3 id="what-if-heading" className="text-lg font-bold text-slate-900 dark:text-white">
              What-If Score Simulator
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Adjust habits and marks to estimate how changes may affect pass probability.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoPredict((v) => !v)}
            aria-pressed={autoPredict}
            className={`rounded-[8px] border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 cursor-pointer ${
              autoPredict
                ? 'border-violet-300 bg-violet-50 text-violet-700 dark:border-violet-500/40 dark:bg-violet-500/15 dark:text-violet-300'
                : 'border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300'
            }`}
          >
            Auto-Predict: {autoPredict ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={() => runPrediction(params)}
            className="inline-flex items-center gap-1.5 rounded-[8px] bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 cursor-pointer"
          >
            {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
            <span>{isLoading ? 'Predicting...' : 'Predict'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setParams(INITIAL_STATE);
              if (!autoPredict && hasPredicted) setIsStale(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            disabled={passProb === null}
            onClick={() =>
              toast.success('Scenario saved', {
                description: `Projected Pass Probability: ${passProb}% (${riskLevel})`,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-white/10 dark:text-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Panel: Accessible Sliders */}
        <div className="lg:col-span-7 space-y-5">
          {sliders.map((s) => {
            const val = params[s.key];
            const isDragging = draggingKey === s.key;
            const inputId = `sim-${s.key}`;
            return (
              <div key={s.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor={inputId}
                    className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200"
                  >
                    <Sliders className="h-3.5 w-3.5 text-violet-500" aria-hidden="true" />
                    <span>{s.label}</span>
                  </label>
                  <span className="font-mono font-bold text-violet-700 dark:text-violet-400">
                    {s.key === 'cgpa' ? val.toFixed(2) : val}
                    {s.unit}
                  </span>
                </div>
                <input
                  id={inputId}
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={val}
                  aria-describedby={`${inputId}-help`}
                  onMouseDown={() => setDraggingKey(s.key)}
                  onMouseUp={() => setDraggingKey(null)}
                  onTouchStart={() => setDraggingKey(s.key)}
                  onTouchEnd={() => setDraggingKey(null)}
                  onChange={(e) => handleParamChange(s.key, Number(e.target.value))}
                  className={`w-full accent-violet-600 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded ${
                    isDragging ? 'drop-shadow-[0_0_6px_rgba(139,92,246,0.45)]' : ''
                  }`}
                />
                <p id={`${inputId}-help`} className="text-[11px] text-slate-500 dark:text-slate-400">
                  {s.helper}
                </p>
              </div>
            );
          })}
        </div>

        {/* Right Panel: Live Prediction & Responsible Messaging */}
        <motion.div
          layout
          aria-live="polite"
          className="lg:col-span-5 flex flex-col justify-between rounded-[12px] border border-violet-200/70 bg-gradient-to-br from-violet-50/70 to-cyan-50/40 p-6 dark:border-violet-500/20 dark:from-violet-950/30 dark:to-slate-900"
        >
          {errorMsg ? (
            <div className="flex flex-col items-center justify-center text-center py-6 space-y-3">
              <AlertCircle className="h-8 w-8 text-rose-500" aria-hidden="true" />
              <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">{errorMsg}</p>
              <button
                type="button"
                onClick={() => runPrediction(params)}
                className="inline-flex items-center gap-1.5 rounded-[8px] bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Retry</span>
              </button>
            </div>
          ) : passProb === null ? (
            <div className="flex flex-col items-center justify-center text-center py-8 space-y-2">
              <Info className="h-7 w-7 text-violet-500" aria-hidden="true" />
              <p className="text-sm font-semibold text-slate-800 dark:text-white">
                No prediction calculated yet
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Adjust the sliders on the left, then select <strong>Predict</strong>.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  Estimated Pass Probability
                </span>
                {riskLevel && (
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${getRiskBadgeClass(
                      riskLevel
                    )}`}
                  >
                    Risk: {riskLevel}
                  </span>
                )}
              </div>

              {isStale && (
                <p className="mt-2 rounded-md bg-amber-500/15 px-2.5 py-1 text-[11px] font-medium text-amber-800 dark:text-amber-300">
                  Inputs changed — select Predict to refresh this estimate.
                </p>
              )}

              <div className="my-5 text-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={passProb}
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.04 }}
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
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Model Confidence: <strong>{confidence}%</strong>
                </p>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-white/60 bg-white/80 px-4 py-3 text-xs dark:border-white/10 dark:bg-slate-900/70">
                <div>
                  <p className="text-slate-500">Baseline</p>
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
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{delta >= 0 ? `+${delta}%` : `${delta}%`}</span>
                </div>
                <div className="text-right">
                  <p className="text-slate-500">Simulated</p>
                  <p className="font-mono font-bold text-violet-700 dark:text-violet-400">
                    {passProb}%
                  </p>
                </div>
              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                Note: This prediction is an estimate based on the information provided—not a
                guaranteed outcome or a substitute for academic advising.
              </p>
            </>
          )}
        </motion.div>
      </div>
    </section>
  );
}
