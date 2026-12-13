'use client';

import CountUp from 'react-countup';
import { motion } from 'framer-motion';
import { Line, LineChart, ResponsiveContainer } from 'recharts';
import { AlertTriangle, Award, CheckCircle2, Users } from 'lucide-react';
import { fadeInUp, staggerContainer, getReducedMotionVariants } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

interface KpiCardsRowProps {
  totalStudents: number;
  atRiskCount: number;
  passRate: number;
  avgCgpa: number;
}

export function KpiCardsRow({
  totalStudents,
  atRiskCount,
  passRate,
  avgCgpa,
}: KpiCardsRowProps) {
  const prefersReducedMotion = useReducedMotion();

  const cards = [
    {
      label: 'Total Students',
      value: totalStudents,
      decimals: 0,
      suffix: '',
      icon: Users,
      color: '#3b82f6',
      spark: [42, 48, 55, 62, 70, 82, totalStudents || 90],
    },
    {
      label: 'At-Risk Count',
      value: atRiskCount,
      decimals: 0,
      suffix: '',
      icon: AlertTriangle,
      color: '#ef4444',
      spark: [28, 25, 29, 24, 22, 19, atRiskCount || 18],
    },
    {
      label: 'Pass Rate',
      value: passRate,
      decimals: 1,
      suffix: '%',
      icon: CheckCircle2,
      color: '#10b981',
      spark: [76, 78, 80, 81, 83, 84, passRate || 85],
    },
    {
      label: 'Avg CGPA',
      value: avgCgpa,
      decimals: 2,
      suffix: '',
      icon: Award,
      color: '#8b5cf6',
      spark: [2.9, 3.0, 3.05, 3.12, 3.18, 3.22, avgCgpa || 3.25],
    },
  ];

  return (
    <motion.div
      variants={getReducedMotionVariants(staggerContainer, prefersReducedMotion)}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        const sparkData = card.spark.map((v, idx) => ({ idx, v }));
        return (
          <motion.div
            key={card.label}
            variants={getReducedMotionVariants(fadeInUp, prefersReducedMotion)}
            className="card-motion rounded-[12px] border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/70"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {card.label}
              </span>
              <div
                className="flex h-8 w-8 items-center justify-center rounded-lg"
                style={{ backgroundColor: `${card.color}18`, color: card.color }}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>

            <div className="mt-3 flex items-end justify-between gap-3">
              <div className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {prefersReducedMotion ? (
                  <span>
                    {card.value.toFixed(card.decimals)}
                    {card.suffix}
                  </span>
                ) : (
                  <CountUp
                    end={card.value}
                    decimals={card.decimals}
                    suffix={card.suffix}
                    duration={1.4}
                  />
                )}
              </div>

              <div className="h-10 w-20">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sparkData}>
                    <Line
                      type="monotone"
                      dataKey="v"
                      stroke={card.color}
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={!prefersReducedMotion}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
