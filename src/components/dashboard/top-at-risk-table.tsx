'use client';

import Link from 'next/link';
import { BellRing } from 'lucide-react';
import { toast } from 'sonner';
import type { AnalyticsStudent } from './risk-heatmap';

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('');
}

export function TopAtRiskTable({ students }: { students: AnalyticsStudent[] }) {
  const topRisk = [...students]
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 6);

  const handleSendAlert = (student: AnalyticsStudent) => {
    toast.success(`Early intervention alert sent for ${student.name}`, {
      description: `Advisor notified (${student.department} • ${student.studentId})`,
    });
  };

  return (
    <div className="card-motion rounded-[12px] border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Top At-Risk Students
        </h3>
        <Link
          href="/student-risk-list"
          className="text-xs font-semibold text-violet-600 hover:text-violet-500 dark:text-violet-400"
        >
          View All →
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 dark:border-white/10 dark:text-slate-400">
              <th className="pb-2.5 font-semibold">Student</th>
              <th className="pb-2.5 font-semibold">Dept</th>
              <th className="pb-2.5 font-semibold">Risk Score</th>
              <th className="pb-2.5 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/5">
            {topRisk.map((s) => {
              const pct = Math.min(100, Math.max(0, Math.round(s.riskScore)));
              return (
                <tr key={s.id} className="hover:bg-slate-50/80 dark:hover:bg-white/[0.03]">
                  <td className="py-3 pr-3">
                    <Link href={`/students/${s.id}`} className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-100 text-[11px] font-bold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                        {getInitials(s.name)}
                      </span>
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{s.name}</p>
                        <p className="text-[11px] text-slate-500">{s.studentId}</p>
                      </div>
                    </Link>
                  </td>
                  <td className="py-3 pr-3 font-medium text-slate-600 dark:text-slate-300">
                    {s.department}
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-rose-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="font-mono font-semibold text-rose-600 dark:text-rose-400">
                        {pct}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleSendAlert(s)}
                      className="inline-flex items-center gap-1.5 rounded-[8px] border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 cursor-pointer"
                    >
                      <BellRing className="h-3 w-3" />
                      <span>Send Alert</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
