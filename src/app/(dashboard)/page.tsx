'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { KpiCardsRow } from '@/components/dashboard/kpi-cards-row';
import { AnalyticsChartsGrid } from '@/components/dashboard/analytics-charts-grid';
import { RiskHeatmap, type AnalyticsStudent } from '@/components/dashboard/risk-heatmap';
import { TopAtRiskTable } from '@/components/dashboard/top-at-risk-table';
import { AnalyticsFiltersExport } from '@/components/dashboard/analytics-filters-export';

// Minimal inline Lottie pulse animation for empty states
const EMPTY_LOTTIE = {
  v: '5.5.7',
  fr: 30,
  ip: 0,
  op: 60,
  w: 120,
  h: 120,
  nm: 'EmptyPulse',
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: 'Circle',
      sr: 1,
      ks: {
        o: { a: 1, k: [{ t: 0, s: [80] }, { t: 30, s: [25] }, { t: 60, s: [80] }] },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [60, 60, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 1, k: [{ t: 0, s: [80, 80, 100] }, { t: 30, s: [105, 105, 100] }, { t: 60, s: [80, 80, 100] }] },
      },
      shapes: [
        {
          ty: 'el',
          p: { a: 0, k: [0, 0] },
          s: { a: 0, k: [64, 64] },
          nm: 'Ellipse',
        },
        {
          ty: 'fl',
          c: { a: 0, k: [0.545, 0.361, 0.965, 1] },
          o: { a: 0, k: 100 },
          nm: 'Fill',
        },
      ],
      ip: 0,
      op: 60,
      st: 0,
    },
  ],
};

export default function AnalyticsDashboardPage() {
  const [department, setDepartment] = useState('ALL');
  const [risk, setRisk] = useState('ALL');
  const [dateRange, setDateRange] = useState('Fall 2024');
  const [students, setStudents] = useState<AnalyticsStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/analytics?department=${encodeURIComponent(department)}&risk=${encodeURIComponent(risk)}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setStudents(Array.isArray(data.students) ? data.students : []);
      })
      .catch(() => {
        if (active) setStudents([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [department, risk, dateRange]);

  const metrics = useMemo(() => {
    const total = students.length;
    const atRisk = students.filter((s) => s.riskLevel === 'HIGH' || s.riskLevel === 'CRITICAL').length;
    const passRate = total > 0 ? ((total - atRisk) / total) * 100 : 0;
    const avgCgpa = total > 0 ? students.reduce((acc, s) => acc + (s.cgpa || 0), 0) / total : 0;

    const riskCounts = [
      { name: 'Low / Safe', value: students.filter((s) => s.riskLevel === 'LOW').length, color: '#10b981' },
      { name: 'Moderate', value: students.filter((s) => s.riskLevel === 'MEDIUM').length, color: '#f59e0b' },
      { name: 'High', value: students.filter((s) => s.riskLevel === 'HIGH').length, color: '#f97316' },
      { name: 'Critical', value: students.filter((s) => s.riskLevel === 'CRITICAL').length, color: '#ef4444' },
    ];

    const deptMap = new Map<string, { dept: string; safe: number; atRisk: number }>();
    for (const s of students) {
      const entry = deptMap.get(s.department) ?? { dept: s.department, safe: 0, atRisk: 0 };
      if (s.riskLevel === 'HIGH' || s.riskLevel === 'CRITICAL') {
        entry.atRisk += 1;
      } else {
        entry.safe += 1;
      }
      deptMap.set(s.department, entry);
    }

    return {
      total,
      atRisk,
      passRate,
      avgCgpa,
      riskCounts,
      classComparison: Array.from(deptMap.values()).slice(0, 6),
    };
  }, [students]);

  return (
    <div ref={reportRef} className="space-y-6">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
          Analytics Overview
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Real-time academic risk intelligence powered by Prisma &amp; Ensemble ML
        </p>
      </div>

      <AnalyticsFiltersExport
        department={department}
        setDepartment={setDepartment}
        risk={risk}
        setRisk={setRisk}
        dateRange={dateRange}
        setDateRange={setDateRange}
        students={students}
        targetRef={reportRef}
      />

      {!loading && students.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[12px] border border-slate-200 bg-white p-12 text-center dark:border-white/10 dark:bg-slate-900/60">
          <motion.div
            animate={{ scale: [0.95, 1.05, 0.95], opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 2.2, repeat: Infinity }}
            className="flex h-20 w-20 items-center justify-center rounded-full bg-violet-500/15 text-violet-500"
          >
            <span className="h-10 w-10 rounded-full bg-violet-500/40" />
          </motion.div>
          <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
            No matching student records
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Try resetting your department or risk-level filters.
          </p>
        </div>
      ) : (
        <>
          <KpiCardsRow
            totalStudents={metrics.total}
            atRiskCount={metrics.atRisk}
            passRate={metrics.passRate}
            avgCgpa={metrics.avgCgpa}
          />

          <AnalyticsChartsGrid
            riskCounts={metrics.riskCounts}
            classComparison={metrics.classComparison}
            filterKey={`${department}-${risk}-${dateRange}`}
          />

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <RiskHeatmap students={students} />
            </div>
            <div className="lg:col-span-7">
              <TopAtRiskTable students={students} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
