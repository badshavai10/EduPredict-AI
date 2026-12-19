'use client';

import { useEffect, useMemo, useState } from 'react';
import CountUp from 'react-countup';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CalendarCheck,
  CheckSquare,
  FileText,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { REAL_STUDENT_COHORT } from '@/data/real-cohort-data';
import { ShapExplanation } from '@/components/ml/ShapExplanation';
import { EASE_OUT_EXPO } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

export interface SimFeatures {
  attendance: number;
  studyHours: number;
  assignmentCompletion: number;
  cgpa: number;
  previousExamScore: number;
}

const SCRATCH_DEFAULTS: SimFeatures = {
  attendance: 50,
  studyHours: 10,
  assignmentCompletion: 50,
  cgpa: 2.5,
  previousExamScore: 55,
};

export function mapStudentToSimFeatures(student: (typeof REAL_STUDENT_COHORT)[number]): SimFeatures {
  return {
    attendance: Math.min(100, Math.max(0, Math.round(student.attendanceRate ?? 75))),
    studyHours: 16,
    assignmentCompletion: 78,
    cgpa: Math.min(4, Math.max(0, Number((student.gpa ?? 3.0).toFixed(2)))),
    previousExamScore: Math.min(100, Math.max(0, Math.round(100 - (student.riskScore ?? 30)))),
  };
}

export default function SimulatorPage() {
  const prefersReducedMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string>('scratch');
  const [features, setFeatures] = useState<SimFeatures>(SCRATCH_DEFAULTS);
  const [baselineProb, setBaselineProb] = useState<number>(58);
  const [passProb, setPassProb] = useState<number>(58);
  const [confidence, setConfidence] = useState<number>(85);
  const [riskLevel, setRiskLevel] = useState<string>('MEDIUM');
  const [compareMode, setCompareMode] = useState<boolean>(true);
  const [saving, setSaving] = useState(false);

  const selectedStudent = useMemo(
    () => REAL_STUDENT_COHORT.find((s) => s.id === selectedId) ?? null,
    [selectedId]
  );

  const handleSelectStudent = (id: string) => {
    setSelectedId(id);
    if (id === 'scratch') {
      setFeatures(SCRATCH_DEFAULTS);
      setBaselineProb(58);
    } else {
      const st = REAL_STUDENT_COHORT.find((s) => s.id === id);
      if (st) {
        const mapped = mapStudentToSimFeatures(st);
        setFeatures(mapped);
        setBaselineProb(Math.max(10, Math.min(95, Math.round(100 - st.riskScore))));
      }
    }
  };

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/predict', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(features),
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
  }, [features]);

  const handleSaveScenario = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/simulator/scenarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: selectedStudent ? `${selectedStudent.name} (${selectedStudent.id})` : 'Custom Simulation',
          features,
          result: { passProbability: passProb, confidence, riskLevel },
        }),
      });
      if (res.ok) {
        toast.success('Scenario saved', {
          description: `Pass Probability: ${passProb}% (${riskLevel})`,
        });
      }
    } catch {
      toast.error('Failed to save scenario');
    } finally {
      setSaving(false);
    }
  };

  const delta = passProb - baselineProb;

  const sliders: {
    key: keyof SimFeatures;
    label: string;
    min: number;
    max: number;
    step: number;
    unit: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { key: 'attendance', label: 'Attendance', min: 0, max: 100, step: 1, unit: '%', icon: CalendarCheck },
    { key: 'studyHours', label: 'Study Hours / Week', min: 0, max: 40, step: 1, unit: ' hrs', icon: BookOpen },
    { key: 'assignmentCompletion', label: 'Assignment Completion', min: 0, max: 100, step: 1, unit: '%', icon: CheckSquare },
    { key: 'cgpa', label: 'Current CGPA', min: 0, max: 4, step: 0.05, unit: '', icon: Award },
    { key: 'previousExamScore', label: 'Previous Exam Score', min: 0, max: 100, step: 1, unit: '%', icon: FileText },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            What-If Academic Simulator
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Simulate habit and grade improvements to see real-time pass probability &amp; SHAP impact
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select student"
            value={selectedId}
            onChange={(e) => handleSelectStudent(e.target.value)}
            className="rounded-[8px] border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 dark:border-white/10 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="scratch">Simulate from scratch</option>
            {REAL_STUDENT_COHORT.slice(0, 20).map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.id}) — {s.department}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => handleSelectStudent(selectedId)}
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset to Current Student Data</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handleSaveScenario}
            className="inline-flex items-center gap-1.5 rounded-[8px] bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? 'Saving...' : 'Save this scenario'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Panel: Sliders */}
        <div className="lg:col-span-6 rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900/70 space-y-5">
          {sliders.map((s) => {
            const Icon = s.icon;
            const val = features[s.key];
            return (
              <div key={s.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor={`page-sim-${s.key}`}
                    className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200"
                  >
                    <Icon className="h-4 w-4 text-violet-500" />
                    <span>{s.label}</span>
                  </label>
                  <span className="font-mono font-bold text-violet-600 dark:text-violet-400">
                    {s.key === 'cgpa' ? val.toFixed(2) : val}
                    {s.unit}
                  </span>
                </div>
                <input
                  id={`page-sim-${s.key}`}
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={val}
                  onChange={(e) =>
                    setFeatures((prev) => ({ ...prev, [s.key]: Number(e.target.value) }))
                  }
                  className="w-full accent-violet-600 cursor-pointer"
                />
              </div>
            );
          })}
        </div>

        {/* Right Panel: Live Prediction */}
        <motion.div
          layout
          className="lg:col-span-6 flex flex-col justify-between rounded-[12px] border border-violet-200/70 bg-gradient-to-br from-violet-50/70 to-cyan-50/40 p-6 dark:border-violet-500/20 dark:from-violet-950/30 dark:to-slate-900"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              <Sparkles className="h-4 w-4 text-violet-500" />
              Live Pass Probability
            </span>
            <button
              type="button"
              onClick={() => setCompareMode((v) => !v)}
              className="rounded-full border border-violet-300 bg-white/80 px-3 py-1 text-[11px] font-semibold text-violet-700 dark:border-violet-500/30 dark:bg-slate-800 dark:text-violet-300 cursor-pointer"
            >
              Compare Before vs After: {compareMode ? 'On' : 'Off'}
            </button>
          </div>

          <div className="my-6 text-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={passProb}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.04 }}
                transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                className="text-6xl font-black tracking-tight text-slate-900 dark:text-white"
              >
                {prefersReducedMotion ? (
                  `${passProb}%`
                ) : (
                  <CountUp end={passProb} suffix="%" duration={0.45} preserveValue />
                )}
              </motion.div>
            </AnimatePresence>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
              Risk Level: <strong className="text-slate-900 dark:text-white">{riskLevel}</strong> •
              Confidence: <strong>{confidence}%</strong>
            </p>
          </div>

          {compareMode && (
            <div className="flex items-center justify-between rounded-lg border border-white/60 bg-white/80 px-4 py-3 text-xs dark:border-white/10 dark:bg-slate-900/70">
              <div>
                <p className="text-slate-500">Before</p>
                <p className="font-mono font-bold">{baselineProb}%</p>
              </div>
              <div
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono font-bold ${
                  delta >= 0
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                }`}
              >
                {delta >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                <span>{delta >= 0 ? `+${delta}%` : `${delta}%`} chance of passing</span>
              </div>
              <div className="text-right">
                <p className="text-slate-500">After</p>
                <p className="font-mono font-bold text-violet-600 dark:text-violet-400">{passProb}%</p>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Real-time SHAP Explanation */}
      <ShapExplanation
        features={{
          attendance: (features.attendance / 100) * 7,
          studyHours: features.studyHours / 5,
          assignment: (features.assignmentCompletion / 100) * 5,
          previousCgpa: features.cgpa,
          final: (features.previousExamScore / 100) * 40,
        }}
        model="random_forest"
        confidence={confidence}
      />
    </div>
  );
}
