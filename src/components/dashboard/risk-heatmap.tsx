'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

export interface AnalyticsStudent {
  id: string;
  studentId: string;
  name: string;
  department: string;
  semester: string;
  cgpa: number;
  riskScore: number;
  riskLevel: string;
}

function getRiskColorClass(level: string, score: number) {
  if (level === 'CRITICAL' || score >= 75) return 'bg-rose-500/90 hover:bg-rose-500';
  if (level === 'HIGH' || score >= 55) return 'bg-orange-500/90 hover:bg-orange-500';
  if (level === 'MEDIUM' || score >= 35) return 'bg-amber-400/90 hover:bg-amber-400';
  return 'bg-emerald-500/85 hover:bg-emerald-500';
}

export function RiskHeatmap({ students }: { students: AnalyticsStudent[] }) {
  const router = useRouter();
  const sample = students.slice(0, 48);

  return (
    <div className="card-motion rounded-[12px] border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Student Risk Heatmap
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Click any cell to inspect student SHAP details
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" /> Safe
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-xs bg-amber-400" /> Moderate
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-xs bg-rose-500" /> High/Critical
          </span>
        </div>
      </div>

      <div className="grid grid-cols-6 gap-2 sm:grid-cols-12">
        {sample.map((s) => (
          <motion.button
            key={s.id}
            type="button"
            whileHover={{ scale: 1.12 }}
            onClick={() => router.push(`/students/${s.id}`)}
            title={`${s.name} (${s.studentId}) • ${s.department} • Risk: ${Math.round(s.riskScore)}%`}
            className={`h-8 w-full rounded-md transition-colors cursor-pointer ${getRiskColorClass(
              s.riskLevel,
              s.riskScore
            )}`}
          />
        ))}
      </div>
    </div>
  );
}
