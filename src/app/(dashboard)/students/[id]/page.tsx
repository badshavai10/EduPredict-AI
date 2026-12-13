'use client';

import React, { useState, use } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Download,
  GraduationCap,
  Layers,
  Printer,
  ShieldAlert,
  Sparkles,
  Target,
  User,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  CounselingReport,
  type StudentCounselingProfile,
} from '@/components/reports/counseling-report';
import { REAL_STUDENT_COHORT } from '@/data/real-cohort-data';
import { getBangladeshiStudentName } from '@/lib/student-names';
import { WhyThisPrediction } from '@/components/explain/why-this-prediction';
import { WhatIfSimulator } from '@/components/simulator/what-if-simulator';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function StudentDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const studentId = decodeURIComponent(resolvedParams.id);
  const [showPrintModal, setShowPrintModal] = useState(false);

  // Calibrated student profile lookup with realistic root causes
  const getProfile = (id: string): StudentCounselingProfile => {
    const cohortMatch = REAL_STUDENT_COHORT.find((s) => s.id === id || s.code === id);
    const resolvedId = cohortMatch?.code ?? id;

    if (resolvedId === '261-33-435') {
      return {
        studentId: '261-33-435',
        studentName: 'Tanvir Ahmed',
        department: 'B.S. Computer Science',
        semester: 'Sophomore (Semester 3)',
        section: 'CS-3A',
        cumulativeGpa: 2.15,
        advisorName: 'Dr. Aris Thorne',
        advisorTitle: 'Chief Academic Advisor',
        riskSeverity: 'Critical',
        riskScore: 94.2,
        rootCauseTag: 'Academic Irregularity',
        telemetrySummary:
          'Attendance dropped to 2.8/7 (40%). 3 missed lab homework deliverables and low weekly velocity. Requires urgent formal attendance regularization contract.',
        componentMarks: {
          quiz: 6.5,
          assignment: 1.5,
          midterm: 12.0,
          final: 0.0,
          attendance: 2.8,
          presentation: 4.5,
        },
        recoveryTarget: {
          currentEarned: 27.3,
          requiredFinalForSafe: 47.7,
          requiredFinalForPass: 17.7,
          feasibility: 'CRITICAL_INTERVENTION_NEEDED',
          feasibilityMessage:
            'Pass requires 17.7/40 in Final Exam. Safe Zone (75+) requires 47.7/40, exceeding the 40-mark final exam ceiling — assignment/midterm re-sit is mandatory.',
        },
        roadmapItems: {
          criticalImmediate: [
            'Attend mandatory intake session with Academic Dean within 48 hours',
            'Sign biometric attendance contract for all remaining laboratory sessions',
          ],
          academicRecovery: [
            'Score at least 22/40 in Final Exam through targeted chapter revision modules',
            'Submit 2 backlogged programming lab assignments for partial credit recovery',
          ],
          habitRoutine: [
            'Establish fixed daily 2.5-hour study schedule in the campus library',
          ],
        },
      };
    }

    if (resolvedId === '241-35-557') {
      return {
        studentId: '241-35-557',
        studentName: 'Nusrat Jahan',
        department: 'B.A. Digital Media & CS',
        semester: 'Freshman (Semester 1)',
        section: 'DM-1B',
        cumulativeGpa: 2.3,
        advisorName: 'Sandra Phillips',
        advisorTitle: 'Senior Academic Advisor',
        riskSeverity: 'Critical',
        riskScore: 89.6,
        rootCauseTag: 'High AI Dependency / Low Self-Study',
        telemetrySummary:
          'High AI dependency detected on lab code. Midterm exam scored only 8.5/25 and Quiz 5.0/15. Inability to synthesize syntax independently without AI hints.',
        componentMarks: {
          quiz: 5.0,
          assignment: 4.5,
          midterm: 8.5,
          final: 0.0,
          attendance: 5.5,
          presentation: 5.0,
        },
        recoveryTarget: {
          currentEarned: 28.5,
          requiredFinalForSafe: 46.5,
          requiredFinalForPass: 16.5,
          feasibility: 'CRITICAL_INTERVENTION_NEEDED',
          feasibilityMessage:
            'Pass requires 16.5/40 in Final Exam. Safe Zone requires 46.5/40 — requires supervised closed-book exam remediation.',
        },
        roadmapItems: {
          criticalImmediate: [
            'Complete closed-book manual diagnostic test in Computer Science Lab 4',
            'Disable AI code completion tools during supervised problem-solving blocks',
          ],
          academicRecovery: [
            'Target 25+/40 in Final Exam through handwritten code walkthroughs and diagrams',
            'Retake mid-term core concepts quiz under advisor supervision',
          ],
          habitRoutine: [
            'Daily 2 hours active-recall self-study with pen & paper before opening IDE',
          ],
        },
      };
    }

    if (resolvedId === '242-33-536') {
      return {
        studentId: '242-33-536',
        studentName: 'Samiul Islam',
        department: 'B.S. Electrical Engineering',
        semester: 'Junior (Semester 5)',
        section: 'EE-5A',
        cumulativeGpa: 2.65,
        advisorName: 'Dr. Aris Thorne',
        advisorTitle: 'Chief Academic Advisor',
        riskSeverity: 'High',
        riskScore: 64.8,
        rootCauseTag: 'Exam & Conceptual Gap',
        telemetrySummary:
          'High physical attendance (6.0/7) but severe conceptual breakdown on circuit analysis tests (Midterm 10/25). Prerequisite derivations support needed.',
        componentMarks: {
          quiz: 5.5,
          assignment: 4.0,
          midterm: 10.0,
          final: 0.0,
          attendance: 6.0,
          presentation: 6.0,
        },
        recoveryTarget: {
          currentEarned: 31.5,
          requiredFinalForSafe: 43.5,
          requiredFinalForPass: 13.5,
          feasibility: 'CRITICAL_INTERVENTION_NEEDED',
          feasibilityMessage:
            'Needs 13.5/40 in Final to Pass (Achievable). Safe Zone requires 43.5/40 — tutoring intervention needed to maximize Final Exam score to at least 32/40.',
        },
        roadmapItems: {
          criticalImmediate: [
            'Pair with senior TA tutor for 90-minute weekly circuits analysis sessions',
            'Review midterm exam script with instructor to pinpoint analytical errors',
          ],
          academicRecovery: [
            'Complete 4 targeted mock exams on AC Circuit Theorems with step-by-step scoring',
            'Target 30+/40 in Final Exam to secure safe B-grade academic standing',
          ],
          habitRoutine: [
            'Implement 4x weekly Pomodoro study blocks (45m study / 10m review)',
          ],
        },
      };
    }

    const preFinalEarned = cohortMatch
      ? Number(
          (
            cohortMatch.quiz +
            cohortMatch.assignment +
            cohortMatch.midterm +
            cohortMatch.attendance +
            cohortMatch.presentation
          ).toFixed(1)
        )
      : 40.1;
    const neededForSafe = Number(Math.max(0, 75 - preFinalEarned).toFixed(1));
    const neededForPass = Number(Math.max(0, 45 - preFinalEarned).toFixed(1));

    // Default calibrated student profile
    return {
      studentId: resolvedId,
      studentName: cohortMatch?.name ?? getBangladeshiStudentName(resolvedId),
      department: cohortMatch?.department ?? 'B.S. Computer Science & Engineering',
      semester: cohortMatch?.cohortDetail ?? 'Junior (Semester 5)',
      section: 'CS-5B',
      cumulativeGpa: cohortMatch?.gpa ?? 2.85,
      advisorName: cohortMatch?.advisor ?? 'Dr. Aris Thorne',
      advisorTitle: 'Chief Academic Advisor',
      riskSeverity: cohortMatch?.riskStatus === 'High' ? 'High' : cohortMatch?.riskStatus === 'Medium' ? 'Moderate' : 'Low',
      riskScore: cohortMatch?.riskScore ?? 54.0,
      rootCauseTag: 'Exam & Conceptual Gap',
      telemetrySummary:
        cohortMatch?.dangerFlagText ??
        'Continuous assessment tracking active across Quiz, Midterm, Attendance, and Presentation modules.',
      componentMarks: cohortMatch
        ? {
            quiz: cohortMatch.quiz,
            assignment: cohortMatch.assignment,
            midterm: cohortMatch.midterm,
            final: cohortMatch.final,
            attendance: cohortMatch.attendance,
            presentation: cohortMatch.presentation,
          }
        : {
            quiz: 9.5,
            assignment: 3.8,
            midterm: 15.0,
            final: 24.0,
            attendance: 5.8,
            presentation: 6.0,
          },
      recoveryTarget: {
        currentEarned: preFinalEarned,
        requiredFinalForSafe: neededForSafe,
        requiredFinalForPass: neededForPass,
        feasibility: neededForSafe > 40 ? 'CRITICAL_INTERVENTION_NEEDED' : neededForSafe >= 30 ? 'CHALLENGING' : 'ACHIEVABLE',
        feasibilityMessage:
          neededForSafe > 40
            ? `Needs ${neededForPass}/40 in Final to Pass. Safe Zone (75+) requires ${neededForSafe}/40 which exceeds the 40-mark exam ceiling.`
            : `Student is in viable standing. Scoring >= ${neededForSafe}/40 on the Final Exam will place cumulative score in the Safe Zone (75+).`,
      },
      roadmapItems: {
        criticalImmediate: [
          'Schedule preliminary semester progress check-in with assigned Department Advisor',
        ],
        academicRecovery: [
          'Attend departmental peer tutoring sessions for core algorithmic problem walkthroughs',
          'Solve 3 sets of past semester midterm & final examination questions under timed conditions',
        ],
        habitRoutine: [
          'Maintain active 3.0+ hrs daily self-study routine outside regular scheduled classes',
        ],
      },
    };
  };

  const profile = getProfile(studentId);
  const totalScore = Number(
    (
      profile.componentMarks.quiz +
      profile.componentMarks.assignment +
      profile.componentMarks.midterm +
      profile.componentMarks.final +
      profile.componentMarks.attendance +
      profile.componentMarks.presentation
    ).toFixed(2)
  );

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Print-Ready Counseling Modal */}
      {showPrintModal && (
        <CounselingReport
          profile={profile}
          onClose={() => setShowPrintModal(false)}
          isModal={true}
        />
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/students"
            className="p-2 border border-slate-200 rounded-xl hover:bg-slate-100 transition text-slate-600 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {profile.studentName}
              </h1>
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-700">
                {profile.studentId}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {profile.department} • {profile.semester} • Section {profile.section}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowPrintModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Export Counseling Report (Print / PDF)</span>
          </button>
        </div>
      </div>

      {/* 4 Overview Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
          <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase block">
            Academic Standing
          </span>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {profile.cumulativeGpa.toFixed(2)}{' '}
            <span className="text-xs font-semibold text-slate-500">/ 4.00 CGPA</span>
          </div>
          <span className="text-[11px] text-blue-600 font-semibold mt-1 block">
            100-Mark Grading Scale
          </span>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
          <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase block">
            Total Score Recorded
          </span>
          <div className="text-2xl font-black text-blue-700 mt-1">
            {totalScore}{' '}
            <span className="text-xs font-semibold text-slate-500">/ 100</span>
          </div>
          <span className="text-[11px] text-slate-500 font-medium mt-1 block">
            Pre-Final: {profile.recoveryTarget.currentEarned} / 60
          </span>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
          <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase block">
            AI Risk Severity
          </span>
          <div className="flex items-center gap-2 mt-1">
            <span
              className={`text-xs font-extrabold px-2.5 py-1 rounded-full border uppercase ${
                profile.riskSeverity === 'Critical'
                  ? 'bg-red-100 text-red-800 border-red-300'
                  : profile.riskSeverity === 'High'
                  ? 'bg-orange-100 text-orange-800 border-orange-300'
                  : 'bg-blue-100 text-blue-800 border-blue-300'
              }`}
            >
              {profile.riskSeverity} Risk
            </span>
          </div>
          <span className="text-[11px] text-slate-500 font-medium mt-1 block">
            Confidence: {profile.riskScore}%
          </span>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
          <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase block">
            Primary Root Cause
          </span>
          <div className="text-xs font-black text-slate-900 mt-1.5 truncate">
            {profile.rootCauseTag}
          </div>
          <span className="text-[11px] text-slate-500 font-medium mt-1 block">
            Advisor: {profile.advisorName}
          </span>
        </div>
      </div>

      {/* Main Grid: Component Breakdown & Recovery Targets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Component Scores & Telemetry */}
        <div className="lg:col-span-7 space-y-6">
          {/* Component Scores Table Card */}
          <Card className="border border-slate-200 bg-white shadow-2xs">
            <CardHeader className="pb-3 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Award className="w-4 h-4 text-blue-600" />
                  <span>100-Mark Component Breakdown</span>
                </CardTitle>
                <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  Total: {totalScore} / 100
                </span>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Quiz</span>
                  <span className="text-sm font-extrabold text-slate-900 mt-0.5 block">
                    {profile.componentMarks.quiz} / 15
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Assign</span>
                  <span className="text-sm font-extrabold text-slate-900 mt-0.5 block">
                    {profile.componentMarks.assignment} / 5
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Midterm</span>
                  <span className="text-sm font-extrabold text-slate-900 mt-0.5 block">
                    {profile.componentMarks.midterm} / 25
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Final</span>
                  <span className="text-sm font-extrabold text-blue-600 mt-0.5 block">
                    {profile.componentMarks.final > 0 ? `${profile.componentMarks.final} / 40` : 'Pending'}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Attn</span>
                  <span className="text-sm font-extrabold text-slate-900 mt-0.5 block">
                    {profile.componentMarks.attendance} / 7
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Pres</span>
                  <span className="text-sm font-extrabold text-slate-900 mt-0.5 block">
                    {profile.componentMarks.presentation} / 8
                  </span>
                </div>
              </div>

              {/* Telemetry Rationale */}
              <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Active Telemetry &amp; Weakness Rationale
                </span>
                <p className="text-slate-700 leading-relaxed">{profile.telemetrySummary}</p>
              </div>
            </CardContent>
          </Card>

          {/* Action Roadmap Card */}
          <Card className="border border-slate-200 bg-white shadow-2xs">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600" />
                <span>Assigned Retention Action Roadmap</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-3 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase text-red-800 bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                  Critical / Immediate (Next 7 Days)
                </span>
                <ul className="mt-2 space-y-1.5">
                  {profile.roadmapItems.criticalImmediate.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                      <span className="text-slate-800 leading-tight">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase text-blue-800 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                  Academic Recovery Steps
                </span>
                <ul className="mt-2 space-y-1.5">
                  {profile.roadmapItems.academicRecovery.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                      <span className="text-slate-800 leading-tight">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                  Habit &amp; Study Routine Optimization
                </span>
                <ul className="mt-2 space-y-1.5">
                  {profile.roadmapItems.habitRoutine.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span className="text-slate-800 leading-tight">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column (5 cols): Target Recovery Box & Quick Export */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="border border-blue-200 bg-gradient-to-br from-blue-50/70 to-indigo-50/80 shadow-2xs">
            <CardHeader className="pb-3 border-b border-blue-100">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-bold text-blue-900 flex items-center gap-2">
                  <Target className="w-4 h-4 text-blue-700" />
                  <span>Target Final Exam Score (/40)</span>
                </CardTitle>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-white text-blue-800 border border-blue-300 uppercase">
                  {profile.recoveryTarget.feasibility.replace(/_/g, ' ')}
                </span>
              </div>
            </CardHeader>
            <CardContent className="pt-4 space-y-3.5 text-xs">
              <div className="p-3 rounded-xl bg-white border border-blue-100 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">
                  Safe Zone Target (75+ Total Marks)
                </span>
                <div className="text-lg font-black text-blue-700">
                  {profile.recoveryTarget.requiredFinalForSafe > 40 ? (
                    <span className="text-red-600">Requires &gt; 40 / 40 (Exceeds Max)</span>
                  ) : (
                    <span>Requires {profile.recoveryTarget.requiredFinalForSafe} / 40</span>
                  )}
                </div>
                <span className="text-[11px] text-slate-500 block">
                  Minimum Final Exam grade needed to secure safe standing
                </span>
              </div>

              <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">
                  Pass Threshold Target (45+ Total Marks)
                </span>
                <div className="text-lg font-black text-emerald-700">
                  Requires {profile.recoveryTarget.requiredFinalForPass} / 40
                </div>
                <span className="text-[11px] text-slate-500 block">
                  Minimum Final Exam score required to avoid course failure
                </span>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed font-medium">
                {profile.recoveryTarget.feasibilityMessage}
              </p>

              <button
                type="button"
                onClick={() => setShowPrintModal(true)}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Open Print-Ready Counseling Sheet</span>
              </button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* SHAP Explainability Breakdown */}
      <WhyThisPrediction
        features={{
          quiz: 11,
          assignment: 4,
          midterm: 18,
          final: 27,
          attendance: 5.5,
          presentation: 6,
          studyHours: 3.2,
          previousCgpa: 3.15,
        }}
        model="random_forest"
        confidence={89}
      />

      {/* Interactive What-If Simulator */}
      <WhatIfSimulator />
    </div>
  );
}
