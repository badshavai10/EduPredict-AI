'use client';

import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

interface AnalyticsChartsGridProps {
  riskCounts: { name: string; value: number; color: string }[];
  classComparison: { dept: string; safe: number; atRisk: number }[];
  filterKey: string;
}

const PERFORMANCE_TREND = [
  { month: 'Quiz 1', avgScore: 68 },
  { month: 'Mid-Term', avgScore: 72 },
  { month: 'Quiz 2', avgScore: 75 },
  { month: 'Assignment', avgScore: 79 },
  { month: 'Final', avgScore: 82 },
];

const FEATURE_IMPORTANCE = [
  { feature: 'Mid-Term', weight: 28 },
  { feature: 'Final Exam', weight: 25 },
  { feature: 'Attendance', weight: 20 },
  { feature: 'Quiz Avg', weight: 16 },
  { feature: 'Study Hours', weight: 11 },
];

export function AnalyticsChartsGrid({
  riskCounts,
  classComparison,
  filterKey,
}: AnalyticsChartsGridProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div key={filterKey} className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* 1. Risk Distribution Donut */}
      <div className="card-motion rounded-[12px] border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
          Risk Distribution
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={riskCounts}
                dataKey="value"
                nameKey="name"
                innerRadius={56}
                outerRadius={86}
                paddingAngle={3}
                isAnimationActive={!prefersReducedMotion}
              >
                {riskCounts.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Performance Trend Line */}
      <div className="card-motion rounded-[12px] border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
          Performance Trend Over Semester
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={PERFORMANCE_TREND}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis domain={[50, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="avgScore"
                stroke="#8b5cf6"
                strokeWidth={3}
                dot={{ r: 4 }}
                isAnimationActive={!prefersReducedMotion}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3. Feature Importance Horizontal Bar */}
      <div className="card-motion rounded-[12px] border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
          SHAP Feature Importance (%)
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={FEATURE_IMPORTANCE} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="feature" width={90} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar
                dataKey="weight"
                fill="#06b6d4"
                radius={[0, 6, 6, 0]}
                isAnimationActive={!prefersReducedMotion}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4. Class / Department Comparison Grouped Bar */}
      <div className="card-motion rounded-[12px] border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
          Department Comparison (Safe vs At-Risk)
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={classComparison}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
              <XAxis dataKey="dept" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar
                dataKey="safe"
                name="Safe"
                fill="#10b981"
                radius={[4, 4, 0, 0]}
                isAnimationActive={!prefersReducedMotion}
              />
              <Bar
                dataKey="atRisk"
                name="At-Risk"
                fill="#ef4444"
                radius={[4, 4, 0, 0]}
                isAnimationActive={!prefersReducedMotion}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
