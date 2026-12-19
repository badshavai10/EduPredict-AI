'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts';
import { AlertTriangle, BookOpen, CalendarX, HelpCircle, Sparkles, TrendingDown } from 'lucide-react';
import { EASE_OUT_EXPO, fadeInUp, getReducedMotionVariants } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

export interface ShapItem {
  feature: string;
  value: number;
  contribution: number;
}

interface WhyThisPredictionProps {
  features: Record<string, number>;
  model?: string;
  confidence?: number;
}

const FEATURE_META: Record<string, { en: string; bn: string; desc: string }> = {
  quiz: {
    en: 'Quiz Marks (15)',
    bn: 'কুইজ নম্বর (১৫)',
    desc: 'Continuous assessment quizzes / ধারাবাহিক কুইজ পারফরম্যান্স',
  },
  assignment: {
    en: 'Assignment (5)',
    bn: 'অ্যাসাইনমেন্ট (৫)',
    desc: 'Homework & lab submissions / অ্যাসাইনমেন্ট ও ল্যাব জমা',
  },
  midterm: {
    en: 'Mid-term (25)',
    bn: 'মিডটার্ম (২৫)',
    desc: 'Mid-semester exam score / মিড-সেমিস্টার পরীক্ষার নম্বর',
  },
  final: {
    en: 'Final Exam (40)',
    bn: 'ফাইনাল পরীক্ষা (৪০)',
    desc: 'Semester final exam score / সেমিস্টার ফাইনাল পরীক্ষার নম্বর',
  },
  attendance: {
    en: 'Attendance (7)',
    bn: 'উপস্থিতি (৭)',
    desc: 'Class attendance rate / ক্লাসে উপস্থিতির হার',
  },
  presentation: {
    en: 'Presentation (8)',
    bn: 'প্রেজেন্টেশন (৮)',
    desc: 'Oral presentation & viva / প্রেজেন্টেশন ও ভাইভা',
  },
  studyHours: {
    en: 'Daily Study Hours',
    bn: 'দৈনিক পড়াশোনার ঘণ্টা',
    desc: 'Average self-study hours per day / প্রতিদিন গড় স্ব-অধ্যয়ন',
  },
  previousCgpa: {
    en: 'Previous CGPA',
    bn: 'পূর্ববর্তী সিজিপিএ',
    desc: 'Prior semester cumulative GPA / আগের সেমিস্টারের সিজিপিএ',
  },
};

function ConfidenceGauge({ score, reducedMotion }: { score: number; reducedMotion: boolean }) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center rounded-[12px] border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
      <div className="relative h-28 w-28">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-slate-200 dark:text-slate-800"
          />
          <motion.circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="url(#confidence-grad)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: reducedMotion ? strokeDashoffset : circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: reducedMotion ? 0.01 : 0.9, ease: EASE_OUT_EXPO }}
          />
          <defs>
            <linearGradient id="confidence-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-slate-900 dark:text-white">
            {clamped.toFixed(0)}%
          </span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
            Confidence
          </span>
        </div>
      </div>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 text-center">
        SHAP Model Certainty
      </p>
    </div>
  );
}

export function WhyThisPrediction({
  features,
  model = 'random_forest',
  confidence = 88,
}: WhyThisPredictionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [shapValues, setShapValues] = useState<ShapItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<string>('');

  useEffect(() => {
    let active = true;
    setLoading(true);

    fetch('/api/explain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ features, model }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.shap_values)) {
          setShapValues(data.shap_values);
        }
        setSource(data.source || 'fastapi-shap');
      })
      .catch(() => {
        if (!active) return;
        setShapValues([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [features, model]);

  const topRiskFactors = [...shapValues]
    .filter((s) => s.contribution < 0)
    .sort((a, b) => a.contribution - b.contribution)
    .slice(0, 3);

  const chartData = shapValues.map((item) => {
    const meta = FEATURE_META[item.feature];
    return {
      ...item,
      label: meta ? meta.en : item.feature,
      bn: meta ? meta.bn : item.feature,
      desc: meta ? meta.desc : '',
    };
  });

  const riskIcons = [AlertTriangle, CalendarX, BookOpen];

  return (
    <motion.div
      variants={getReducedMotionVariants(fadeInUp, prefersReducedMotion)}
      initial="hidden"
      animate="visible"
      className="space-y-6 rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900/60"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-violet-500" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Why This Prediction? (SHAP Explainability)
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Green bars push toward <strong className="text-emerald-600">Pass</strong>; red bars push toward{' '}
            <strong className="text-rose-600">Fail / Risk</strong>.
          </p>
        </div>
        {source && (
          <span className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[11px] font-medium text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300">
            Engine: {source}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Waterfall / Contribution Bar Chart */}
        <div className="lg:col-span-8 h-72 w-full">
          {loading ? (
            <div
              role="status"
              aria-live="polite"
              className="flex h-full items-center justify-center text-sm text-slate-500"
            >
              Computing SHAP feature contributions...
            </div>
          ) : chartData.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 p-6 text-center dark:border-white/10">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                No SHAP explanation available yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Enter student details and run a prediction to view feature contributions.
              </p>
            </div>
          ) : (
            <figure className="h-full w-full">
              <figcaption className="sr-only">
                Horizontal bar chart showing positive and negative SHAP feature contributions to the
                student&apos;s predicted academic outcome.
              </figcaption>
              <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 5, right: 24, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="label" width={130} tick={{ fontSize: 11 }} />
                <ReferenceLine x={0} stroke="#64748b" />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload;
                    return (
                      <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-900">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {d.label} ({d.bn})
                        </p>
                        <p className="text-slate-500 dark:text-slate-400 mt-0.5">{d.desc}</p>
                        <p className="mt-1.5 font-mono">
                          Value: <strong>{d.value}</strong> | SHAP:{' '}
                          <strong className={d.contribution >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                            {d.contribution >= 0 ? `+${d.contribution}` : d.contribution}
                          </strong>
                        </p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="contribution" radius={[4, 4, 4, 4]} isAnimationActive={!prefersReducedMotion}>
                  {chartData.map((entry, idx) => (
                    <Cell
                      key={`cell-${idx}`}
                      fill={entry.contribution >= 0 ? '#10b981' : '#ef4444'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            </figure>
          )}
        </div>

        {/* Right Column: Confidence Gauge + Top 3 Risk Factors */}
        <div className="lg:col-span-4 space-y-4">
          <ConfidenceGauge score={confidence} reducedMotion={prefersReducedMotion} />

          <div className="rounded-[12px] border border-rose-200/70 bg-rose-50/50 p-4 dark:border-rose-500/20 dark:bg-rose-950/20">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-300">
              <TrendingDown className="h-4 w-4" />
              <span>Top 3 Risk Factors</span>
            </div>

            {topRiskFactors.length === 0 ? (
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                No negative risk drivers detected for this student.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {topRiskFactors.map((rf, i) => {
                  const Icon = riskIcons[i % riskIcons.length];
                  const meta = FEATURE_META[rf.feature];
                  return (
                    <li
                      key={rf.feature}
                      title={meta ? `${meta.en} — ${meta.bn}` : rf.feature}
                      className="flex items-center justify-between rounded-lg bg-white/80 px-3 py-2 text-xs shadow-xs dark:bg-slate-900/70"
                    >
                      <span className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
                        <Icon className="h-3.5 w-3.5 text-rose-500" />
                        <span>{meta ? meta.en : rf.feature}</span>
                        <HelpCircle className="h-3 w-3 text-slate-400" />
                      </span>
                      <span className="font-mono font-semibold text-rose-600">
                        {rf.contribution}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
