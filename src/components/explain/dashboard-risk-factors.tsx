'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { ShieldAlert } from 'lucide-react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

const AGGREGATED_RISK_FACTORS = [
  { factor: 'Low Attendance (<75%)', en: 'Class Attendance', bn: 'ক্লাসে কম উপস্থিতি', impact: 34 },
  { factor: 'Mid-term Deficit', en: 'Mid-term Exam', bn: 'মিডটার্মে কম নম্বর', impact: 28 },
  { factor: 'Low Self-Study Hours', en: 'Study Hours', bn: 'কম পড়াশোনা', impact: 21 },
  { factor: 'Missed Quizzes', en: 'Quiz Consistency', bn: 'কুইজ মিস করা', impact: 17 },
];

export function DashboardRiskFactors() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900/60">
      <div className="mb-4 flex items-center gap-2">
        <ShieldAlert className="h-5 w-5 text-rose-500" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Top Risk Factors Across All Students (SHAP Aggregated)
        </h3>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={AGGREGATED_RISK_FACTORS}
            layout="vertical"
            margin={{ top: 4, right: 20, left: 20, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
            <XAxis type="number" unit="%" tick={{ fontSize: 11 }} />
            <YAxis type="category" dataKey="factor" width={155} tick={{ fontSize: 11 }} />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs shadow-md dark:border-slate-700 dark:bg-slate-900">
                    <p className="font-semibold">{d.en} ({d.bn})</p>
                    <p className="text-rose-600 font-mono mt-1">Risk Weight: {d.impact}%</p>
                  </div>
                );
              }}
            />
            <Bar
              dataKey="impact"
              fill="#8b5cf6"
              radius={[0, 6, 6, 0]}
              isAnimationActive={!prefersReducedMotion}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
