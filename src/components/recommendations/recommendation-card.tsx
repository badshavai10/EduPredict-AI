'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  CheckCircle2,
  Clock,
  Flame,
  Target,
  Zap,
} from 'lucide-react';
import type { RootCauseCategory, TargetRecoveryResult } from '@/ml/types';

interface RecommendationCardProps {
  id?: string;
  title: string;
  category: string;
  priority: string;
  description: string;
  rootCauseTag?: RootCauseCategory | string;
  roadmapGroup?: 'CRITICAL_IMMEDIATE' | 'ACADEMIC_RECOVERY' | 'HABIT_STUDY_ROUTINE';
  timeframe?: string;
  actions: string[];
  initialStatus?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  recoveryTarget?: TargetRecoveryResult;
  onStatusChange?: (id: string, newStatus: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED') => void;
}

export function RecommendationCard({
  id = 'rec-item',
  title,
  category,
  priority,
  description,
  rootCauseTag,
  roadmapGroup,
  timeframe = 'Next 7 Days',
  actions,
  initialStatus = 'PENDING',
  recoveryTarget,
  onStatusChange,
}: RecommendationCardProps) {
  const [status, setStatus] = useState<'PENDING' | 'IN_PROGRESS' | 'COMPLETED'>(initialStatus);

  const handleToggleStatus = () => {
    const nextStatus =
      status === 'PENDING' ? 'IN_PROGRESS' : status === 'IN_PROGRESS' ? 'COMPLETED' : 'PENDING';
    setStatus(nextStatus);
    if (onStatusChange) {
      onStatusChange(id, nextStatus);
    }
  };

  const isCritical = priority === 'CRITICAL' || roadmapGroup === 'CRITICAL_IMMEDIATE';
  const isCompleted = status === 'COMPLETED';

  // Root-cause badge styling
  const getRootCauseBadge = (tag: string) => {
    switch (tag) {
      case 'Academic Irregularity':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'Exam & Conceptual Gap':
        return 'bg-red-50 text-red-800 border-red-200';
      case 'Presentation & Communication Gap':
        return 'bg-purple-50 text-purple-800 border-purple-200';
      case 'High AI Dependency / Low Self-Study':
        return 'bg-orange-50 text-orange-800 border-orange-200';
      default:
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    }
  };

  return (
    <Card
      className={`transition-all border-l-4 ${
        isCompleted
          ? 'border-l-emerald-500 bg-emerald-50/10 opacity-80'
          : isCritical
          ? 'border-l-red-500 bg-white shadow-2xs hover:shadow-md'
          : 'border-l-blue-500 bg-white shadow-2xs hover:shadow-md'
      }`}
    >
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5">
        <div className="flex items-start gap-2.5">
          <div
            className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
              isCritical ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
            }`}
          >
            {isCritical ? <Flame className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              {category && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {category}
                </span>
              )}
              {rootCauseTag && (
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getRootCauseBadge(
                    rootCauseTag
                  )}`}
                >
                  {rootCauseTag}
                </span>
              )}
              {roadmapGroup && (
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {roadmapGroup === 'CRITICAL_IMMEDIATE'
                    ? 'Immediate Action (7 Days)'
                    : roadmapGroup === 'ACADEMIC_RECOVERY'
                    ? 'Academic Recovery'
                    : 'Habit Routine'}
                </span>
              )}
            </div>
            <CardTitle className="text-sm font-bold text-slate-900 tracking-tight">{title}</CardTitle>
          </div>
        </div>

        {/* Priority & Status Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
              priority === 'CRITICAL'
                ? 'bg-red-100 text-red-800'
                : priority === 'HIGH'
                ? 'bg-orange-100 text-orange-800'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            {priority}
          </span>

          <button
            type="button"
            onClick={handleToggleStatus}
            className={`text-xs font-bold px-2.5 py-1 rounded-lg border transition flex items-center gap-1.5 ${
              status === 'COMPLETED'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                : status === 'IN_PROGRESS'
                ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{status.replace('_', ' ')}</span>
          </button>
        </div>
      </CardHeader>

      <CardContent className="space-y-3.5 text-xs">
        <p className="text-slate-600 leading-relaxed">{description}</p>

        {/* Target Recovery Score Box if provided */}
        {recoveryTarget && (
          <div className="p-3 rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50/70 to-indigo-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-blue-600 text-white shrink-0">
                <Target className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-900 block">
                  Target Recovery Score (Final Exam)
                </span>
                <span className="text-xs font-bold text-slate-800">
                  Needs{' '}
                  <span className="text-blue-700 font-extrabold text-sm">
                    {recoveryTarget.requiredFinalForSafe}/40
                  </span>{' '}
                  in Final Exam to enter Safe Zone (&ge; 75/100)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border ${
                  recoveryTarget.feasibility === 'ACHIEVABLE'
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    : recoveryTarget.feasibility === 'CHALLENGING'
                    ? 'bg-amber-100 text-amber-800 border-amber-200'
                    : 'bg-red-100 text-red-800 border-red-200'
                }`}
              >
                {recoveryTarget.feasibility.replace(/_/g, ' ')}
              </span>
            </div>
          </div>
        )}

        {/* Action Items List */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">
              Step-by-Step Action Items:
            </span>
            <span className="text-[10px] text-slate-400 flex items-center gap-1 font-medium">
              <Clock className="w-3 h-3" />
              {timeframe}
            </span>
          </div>
          <ul className="space-y-1.5">
            {actions.map((act, i) => (
              <li
                key={i}
                className={`flex items-start gap-2 p-2 rounded-lg transition ${
                  isCompleted ? 'bg-emerald-50/40 text-emerald-900 line-through' : 'bg-slate-50 text-slate-700'
                }`}
              >
                <CheckCircle2
                  className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                    isCompleted ? 'text-emerald-600' : 'text-blue-500'
                  }`}
                />
                <span className="text-xs leading-tight">{act}</span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
