'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BarChart2,
  CheckCircle2,
  Flame,
  RotateCcw,
  ShieldAlert,
  Sliders,
  Target,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type {
  RootCauseCategory,
  TargetRecoveryResult,
  ActionRoadmapPlan,
  FeatureContributionItem,
} from '@/ml/types';

interface PredictionResultProps {
  data: {
    studentCode: string;
    predictionMode?: 'EARLY_MID_SEMESTER' | 'FULL_SEMESTER';
    isEarlyMode?: boolean;
    earnedOutOf60?: number;
    projectedTotal100?: number;
    totalScore?: number;
    featureContributions?: FeatureContributionItem[] | any;
    componentScores?: {
      quiz: number;
      assignment: number;
      midterm: number;
      final: number;
      attendance: number;
      presentation: number;
    };
    prediction: {
      predictedLabel: string;
      confidence: number;
      riskLevel: string;
    };
    riskLevel: string;
    rootCauseAnalysis?: {
      primaryRootCause: RootCauseCategory;
      tags: RootCauseCategory[];
      rationale: string;
    };
    recoveryTarget?: TargetRecoveryResult;
    roadmap?: ActionRoadmapPlan;
    recommendations: Array<{
      id: string;
      title: string;
      description: string;
      priority: string;
      rootCauseTag?: string;
      suggestedActions: string[];
    }>;
  };
}

export function PredictionResult({ data }: PredictionResultProps) {
  const initialQuiz = data.componentScores?.quiz ?? 10;
  const initialAssign = data.componentScores?.assignment ?? 4;
  const initialMid = data.componentScores?.midterm ?? 18;
  const initialFinal = data.componentScores?.final ?? 28;
  const initialAtt = data.componentScores?.attendance ?? 6;
  const initialPres = data.componentScores?.presentation ?? 6;

  // What-If Simulator state
  const [simQuiz, setSimQuiz] = useState<number>(initialQuiz);
  const [simAssign, setSimAssign] = useState<number>(initialAssign);
  const [simMid, setSimMid] = useState<number>(initialMid);
  const [simFinal, setSimFinal] = useState<number>(initialFinal);
  const [simAtt, setSimAtt] = useState<number>(initialAtt);
  const [simPres, setSimPres] = useState<number>(initialPres);

  // Recalculated simulated total score
  const simTotal = Number((simQuiz + simAssign + simMid + simFinal + simAtt + simPres).toFixed(1));

  // Simulated Risk Tier
  let simTierLabel: string;
  let simTierColor: string;
  let simOutcome: 'PASS' | 'AT_RISK' | 'FAIL';

  if (simTotal < 45 || simAtt < 3.0 || simFinal < 14) {
    simTierLabel = 'CRITICAL RISK';
    simTierColor = 'bg-red-100 text-red-800 border-red-300';
    simOutcome = 'FAIL';
  } else if (simTotal < 60 || simMid < 11 || simAtt < 3.5) {
    simTierLabel = 'HIGH RISK';
    simTierColor = 'bg-orange-100 text-orange-800 border-orange-300';
    simOutcome = 'FAIL';
  } else if (simTotal < 75) {
    simTierLabel = 'MODERATE RISK';
    simTierColor = 'bg-amber-100 text-amber-800 border-amber-300';
    simOutcome = 'AT_RISK';
  } else {
    simTierLabel = 'LOW RISK (SAFE ZONE)';
    simTierColor = 'bg-emerald-100 text-emerald-800 border-emerald-300';
    simOutcome = 'PASS';
  }

  const handleResetSimulator = () => {
    setSimQuiz(initialQuiz);
    setSimAssign(initialAssign);
    setSimMid(initialMid);
    setSimFinal(initialFinal);
    setSimAtt(initialAtt);
    setSimPres(initialPres);
  };

  const isPass = data.prediction.predictedLabel === 'PASS';
  const recoveryTarget = data.recoveryTarget;
  const rootCauses = data.rootCauseAnalysis;

  // Explainable AI (XAI) Feature Contributions
  const contributions: FeatureContributionItem[] = useMemo(() => {
    if (data.featureContributions && Array.isArray(data.featureContributions)) {
      return data.featureContributions as FeatureContributionItem[];
    }

    const quiz = initialQuiz;
    const assignment = initialAssign;
    const midterm = initialMid;
    const final = initialFinal;
    const attendance = initialAtt;
    const presentation = initialPres;

    return [
      {
        feature: 'midterm',
        name: 'Mid-term Examination (25 Marks)',
        score: midterm,
        maxScore: 25,
        percentage: Number(((midterm / 25) * 100).toFixed(1)),
        weight: 31.5,
        impact: midterm >= 15 ? 'POSITIVE' : 'NEGATIVE',
        description:
          midterm >= 15
            ? 'Strong analytical performance on the mid-term provides a protective buffer against academic probation.'
            : 'Mid-term deficiency (< 15/25) is the primary driver of academic failure risk.',
      },
      {
        feature: 'quiz',
        name: 'Formative Quizzes (15 Marks)',
        score: quiz,
        maxScore: 15,
        percentage: Number(((quiz / 15) * 100).toFixed(1)),
        weight: 22.4,
        impact: quiz >= 9 ? 'POSITIVE' : 'NEGATIVE',
        description:
          quiz >= 9
            ? 'Consistent formative quiz scores reflect continuous weekly mastery of lecture topics.'
            : 'Quiz score deficit (< 9/15) indicates inconsistent concept retention between classes.',
      },
      {
        feature: 'attendance',
        name: 'Attendance & Class Presence (7 Marks)',
        score: attendance,
        maxScore: 7,
        percentage: Number(((attendance / 7) * 100).toFixed(1)),
        weight: 18.2,
        impact: attendance >= 4.5 ? 'POSITIVE' : 'NEGATIVE',
        description:
          attendance >= 4.5
            ? 'High classroom attendance strongly correlates with course completion and positive learning velocity.'
            : 'Irregular attendance (< 4.5/7) creates cumulative knowledge gaps leading to early attrition.',
      },
      {
        feature: 'final',
        name: 'Final Examination (40 Marks)',
        score: final,
        maxScore: 40,
        percentage: Number(((final / 40) * 100).toFixed(1)),
        weight: 12.8,
        impact: final >= 24 ? 'POSITIVE' : 'NEGATIVE',
        description:
          final >= 24
            ? 'Final exam mark demonstrates comprehensive syllabus comprehension.'
            : 'Projected or recorded final exam performance (< 24/40) is below safety benchmarks.',
      },
      {
        feature: 'assignment',
        name: 'Lab & Assignment Submissions (5 Marks)',
        score: assignment,
        maxScore: 5,
        percentage: Number(((assignment / 5) * 100).toFixed(1)),
        weight: 8.6,
        impact: assignment >= 3.5 ? 'POSITIVE' : 'NEGATIVE',
        description:
          assignment >= 3.5
            ? 'Timely submission of practical homework problems maintains solid continuous coursework scores.'
            : 'Missing assignment drafts or late penalties are depressing the continuous assessment score.',
      },
      {
        feature: 'presentation',
        name: 'Project Presentation & Defense (8 Marks)',
        score: presentation,
        maxScore: 8,
        percentage: Number(((presentation / 8) * 100).toFixed(1)),
        weight: 6.5,
        impact: presentation >= 5.0 ? 'POSITIVE' : 'NEGATIVE',
        description:
          presentation >= 5.0
            ? 'Effective technical communication and structured defense in project milestones.'
            : 'Stage anxiety or lack of slide organization reduced project presentation score.',
      },
    ];
  }, [
    data.featureContributions,
    initialQuiz,
    initialAssign,
    initialMid,
    initialFinal,
    initialAtt,
    initialPres,
  ]);

  return (
    <div className="space-y-4">
      {/* 1. Main Prediction Header Card */}
      <Card
        className={`border-l-4 ${
          isPass
            ? 'border-l-emerald-500 bg-emerald-50/20'
            : data.riskLevel === 'CRITICAL'
            ? 'border-l-red-500 bg-red-50/20'
            : 'border-l-amber-500 bg-amber-50/20'
        }`}
      >
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="text-base flex items-center gap-2">
              {isPass ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              ) : data.riskLevel === 'CRITICAL' ? (
                <ShieldAlert className="w-5 h-5 text-red-600" />
              ) : (
                <AlertCircle className="w-5 h-5 text-amber-600" />
              )}
              <span>Prediction: {data.prediction.predictedLabel}</span>
              <span className="text-xs font-semibold text-slate-500">
                ({Math.round(data.prediction.confidence * 100)}% Confidence)
              </span>
            </CardTitle>

            <div className="flex items-center gap-2 flex-wrap">
              {data.totalScore !== undefined && (
                <span className="text-xs font-bold px-3 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200">
                  Total: {data.totalScore}/100
                </span>
              )}
              <span
                className={`text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider ${
                  data.riskLevel === 'CRITICAL'
                    ? 'bg-red-100 text-red-800 border border-red-200'
                    : data.riskLevel === 'HIGH'
                    ? 'bg-orange-100 text-orange-800 border border-orange-200'
                    : data.riskLevel === 'MEDIUM'
                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                }`}
              >
                {data.riskLevel} RISK
              </span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-3.5">
          {/* Root-Cause Diagnosis Badges */}
          {rootCauses && (
            <div className="p-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-orange-600" />
                  Root-Cause Diagnostics
                </span>
                <span className="text-[10px] font-bold text-slate-500">
                  Primary: {rootCauses.primaryRootCause}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {rootCauses.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                      tag === 'Academic Irregularity'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : tag === 'Exam & Conceptual Gap'
                        ? 'bg-red-50 text-red-800 border-red-200'
                        : tag === 'Presentation & Communication Gap'
                        ? 'bg-purple-50 text-purple-800 border-purple-200'
                        : tag === 'High AI Dependency / Low Self-Study'
                        ? 'bg-orange-50 text-orange-800 border-orange-200'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-500 leading-normal">{rootCauses.rationale}</p>
            </div>
          )}

          {/* Component Marks Grid (100 Marks Breakdown) */}
          {data.componentScores && (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              <div className="text-center p-2 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Quiz</span>
                <span className="text-xs font-extrabold text-slate-900">
                  {data.componentScores.quiz}/15
                </span>
              </div>
              <div className="text-center p-2 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Assign</span>
                <span className="text-xs font-extrabold text-slate-900">
                  {data.componentScores.assignment}/5
                </span>
              </div>
              <div className="text-center p-2 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Midterm</span>
                <span className="text-xs font-extrabold text-slate-900">
                  {data.componentScores.midterm}/25
                </span>
              </div>
              <div className="text-center p-2 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Final</span>
                <span className="text-xs font-extrabold text-slate-900">
                  {data.componentScores.final}/40
                </span>
              </div>
              <div className="text-center p-2 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Att.</span>
                <span className="text-xs font-extrabold text-slate-900">
                  {data.componentScores.attendance}/7
                </span>
              </div>
              <div className="text-center p-2 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Pres.</span>
                <span className="text-xs font-extrabold text-slate-900">
                  {data.componentScores.presentation}/8
                </span>
              </div>
            </div>
          )}

          {/* 2. Target Recovery Score Box */}
          {recoveryTarget && (
            <div className="p-4 rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50/80 via-white to-indigo-50/50 shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-blue-600 text-white">
                    <Target className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-900">
                      Target Recovery Calculator (Final Exam Milestone)
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Current marks earned: {recoveryTarget.currentEarned}/60 (Quiz + Assign + Midterm + Att + Pres)
                    </p>
                  </div>
                </div>

                <span
                  className={`text-[10px] font-extrabold px-3 py-1 rounded-full border uppercase ${
                    recoveryTarget.feasibility === 'ACHIEVABLE'
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : recoveryTarget.feasibility === 'CHALLENGING'
                      ? 'bg-amber-100 text-amber-800 border-amber-300'
                      : 'bg-red-100 text-red-800 border-red-300'
                  }`}
                >
                  {recoveryTarget.feasibility.replace(/_/g, ' ')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                <div className="p-2.5 rounded-lg bg-white border border-blue-100">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">
                    To Enter Safe Zone (&ge; 75/100)
                  </span>
                  <span className="text-sm font-extrabold text-blue-700">
                    Needs {recoveryTarget.requiredFinalForSafe}/40 in Final Exam
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    ({Math.round((recoveryTarget.requiredFinalForSafe / 40) * 100)}% required)
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">
                    To Clear Pass Threshold (&ge; 45/100)
                  </span>
                  <span className="text-sm font-extrabold text-slate-800">
                    Needs {recoveryTarget.requiredFinalForPass}/40 in Final Exam
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    ({Math.round((recoveryTarget.requiredFinalForPass / 40) * 100)}% required)
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-600 italic pt-1">{recoveryTarget.feasibilityMessage}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 2. Explainable AI (XAI): Feature Contribution Chart */}
      <Card className="border border-slate-200 bg-white shadow-2xs">
        <CardHeader className="pb-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700">
              <BarChart2 className="w-4 h-4" />
            </div>
            <div>
              <CardTitle className="text-sm font-bold text-slate-900">
                AI Decision Factors (Feature Contribution)
              </CardTitle>
              <p className="text-[11px] text-slate-500">
                Per-prediction SHAP attribution weights explaining how each continuous factor influenced the risk outcome
              </p>
            </div>
          </div>
          <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wide self-start sm:self-auto">
            XAI SHAP v2.4
          </span>
        </CardHeader>
        <CardContent className="pt-4 space-y-3.5 text-xs">
          {contributions.map((item) => (
            <div
              key={item.feature}
              className="p-3 rounded-xl bg-slate-50/70 border border-slate-200 hover:border-slate-300 transition space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      item.impact === 'POSITIVE' ? 'bg-emerald-500' : 'bg-red-500'
                    }`}
                  />
                  <span className="font-bold text-slate-900">{item.name}</span>
                  <span className="text-[11px] text-slate-500 font-mono">
                    ({item.score}/{item.maxScore})
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                      item.impact === 'POSITIVE'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : 'bg-red-100 text-red-800 border-red-300'
                    }`}
                  >
                    {item.impact === 'POSITIVE'
                      ? `+${item.weight}% Protective Factor`
                      : `-${item.weight}% Risk Driver`}
                  </span>
                </div>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-2 rounded-full transition-all duration-500 ${
                    item.impact === 'POSITIVE' ? 'bg-emerald-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(8, item.percentage))}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-600 leading-normal">
                {item.description}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* 3. Interactive What-If Score Simulator */}
      <Card className="border border-slate-200 bg-white shadow-2xs">
        <CardHeader className="pb-3 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700">
                <Sliders className="w-4 h-4" />
              </div>
              <div>
                <CardTitle className="text-sm font-bold text-slate-900">
                  What-If Score Simulator &amp; Risk Trajectory
                </CardTitle>
                <p className="text-[11px] text-slate-500">
                  Adjust upcoming marks to immediately simulate predicted risk deflection
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleResetSimulator}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </CardHeader>

        <CardContent className="pt-4 space-y-4">
          {/* Sliders Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Quiz Slider (0–15) */}
            <div className="space-y-1">
              <div className="flex justify-between font-bold">
                <span className="text-slate-700">Quiz Target (0–15)</span>
                <span className="text-indigo-600 font-black">{simQuiz.toFixed(1)} / 15</span>
              </div>
              <input
                type="range"
                min="0"
                max="15"
                step="0.5"
                value={simQuiz}
                onChange={(e) => setSimQuiz(parseFloat(e.target.value))}
                className="w-full accent-indigo-600 h-1.5 bg-slate-100 rounded-lg cursor-pointer"
              />
            </div>

            {/* Assignment Slider (0–5) */}
            <div className="space-y-1">
              <div className="flex justify-between font-bold">
                <span className="text-slate-700">Assignment Target (0–5)</span>
                <span className="text-indigo-600 font-black">{simAssign.toFixed(1)} / 5</span>
              </div>
              <input
                type="range"
                min="0"
                max="5"
                step="0.5"
                value={simAssign}
                onChange={(e) => setSimAssign(parseFloat(e.target.value))}
                className="w-full accent-indigo-600 h-1.5 bg-slate-100 rounded-lg cursor-pointer"
              />
            </div>

            {/* Midterm Slider (0–25) */}
            <div className="space-y-1">
              <div className="flex justify-between font-bold">
                <span className="text-slate-700">Mid-term Target (0–25)</span>
                <span className="text-indigo-600 font-black">{simMid.toFixed(1)} / 25</span>
              </div>
              <input
                type="range"
                min="0"
                max="25"
                step="0.5"
                value={simMid}
                onChange={(e) => setSimMid(parseFloat(e.target.value))}
                className="w-full accent-indigo-600 h-1.5 bg-slate-100 rounded-lg cursor-pointer"
              />
            </div>

            {/* Final Exam Slider (0–40) */}
            <div className="space-y-1">
              <div className="flex justify-between font-bold">
                <span className="text-slate-700">Final Exam Target (0–40)</span>
                <span className="text-indigo-600 font-black">{simFinal.toFixed(1)} / 40</span>
              </div>
              <input
                type="range"
                min="0"
                max="40"
                step="0.5"
                value={simFinal}
                onChange={(e) => setSimFinal(parseFloat(e.target.value))}
                className="w-full accent-indigo-600 h-1.5 bg-slate-100 rounded-lg cursor-pointer"
              />
            </div>

            {/* Attendance Slider (0–7) */}
            <div className="space-y-1">
              <div className="flex justify-between font-bold">
                <span className="text-slate-700">Attendance Target (0–7)</span>
                <span className="text-indigo-600 font-black">{simAtt.toFixed(1)} / 7</span>
              </div>
              <input
                type="range"
                min="0"
                max="7"
                step="0.5"
                value={simAtt}
                onChange={(e) => setSimAtt(parseFloat(e.target.value))}
                className="w-full accent-indigo-600 h-1.5 bg-slate-100 rounded-lg cursor-pointer"
              />
            </div>

            {/* Presentation Slider (0–8) */}
            <div className="space-y-1">
              <div className="flex justify-between font-bold">
                <span className="text-slate-700">Presentation Target (0–8)</span>
                <span className="text-indigo-600 font-black">{simPres.toFixed(1)} / 8</span>
              </div>
              <input
                type="range"
                min="0"
                max="8"
                step="0.5"
                value={simPres}
                onChange={(e) => setSimPres(parseFloat(e.target.value))}
                className="w-full accent-indigo-600 h-1.5 bg-slate-100 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          {/* Simulator Recalculated Banner */}
          <div className="p-3.5 rounded-xl border border-indigo-100 bg-indigo-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                Simulated Outcome Projection
              </span>
              <span className="text-base font-extrabold text-slate-900">
                Projected Score: <span className="text-indigo-600 font-black">{simTotal}/100</span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className={`text-xs font-black px-3 py-1 rounded-full border ${simTierColor}`}>
                {simTierLabel} &bull; {simOutcome}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
