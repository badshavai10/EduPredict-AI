'use client';

import React from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Download,
  GraduationCap,
  Printer,
  ShieldAlert,
  Target,
  X,
} from 'lucide-react';
import type { RootCauseCategory, TargetRecoveryResult } from '@/ml/types';

export interface StudentCounselingProfile {
  studentId: string;
  studentName: string;
  department: string;
  semester: string;
  section: string;
  cumulativeGpa: number;
  advisorName: string;
  advisorTitle?: string;
  riskSeverity: 'Critical' | 'High' | 'Moderate' | 'Low' | 'Resolved';
  riskScore: number;
  rootCauseTag: RootCauseCategory;
  telemetrySummary: string;
  componentMarks: {
    quiz: number; // 0-15
    assignment: number; // 0-5
    midterm: number; // 0-25
    final: number; // 0-40
    attendance: number; // 0-7
    presentation: number; // 0-8
  };
  recoveryTarget: TargetRecoveryResult | {
    currentEarned: number;
    requiredFinalForSafe: number;
    requiredFinalForPass: number;
    feasibility: 'ACHIEVABLE' | 'CHALLENGING' | 'CRITICAL_INTERVENTION_NEEDED';
    feasibilityMessage: string;
  };
  roadmapItems: {
    criticalImmediate: string[];
    academicRecovery: string[];
    habitRoutine: string[];
  };
  reportDate?: string;
  reportRef?: string;
}

interface CounselingReportProps {
  profile: StudentCounselingProfile;
  onClose?: () => void;
  isModal?: boolean;
}

export function CounselingReport({
  profile,
  onClose,
  isModal = false,
}: CounselingReportProps) {
  const handlePrint = () => {
    window.print();
  };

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

  const reportDate = profile.reportDate || new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const reportRef = profile.reportRef || `EP-RPT-${profile.studentId.replace(/[^a-zA-Z0-9]/g, '')}-2024`;

  return (
    <div className={isModal ? 'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto' : ''}>
      <div
        className={`bg-white text-slate-900 w-full max-w-4xl rounded-2xl shadow-2xl relative ${
          isModal ? 'max-h-[92vh] overflow-y-auto' : 'border border-slate-200'
        } print:m-0 print:p-0 print:shadow-none print:border-none print:max-w-none print:w-full print:max-h-none print:overflow-visible`}
      >
        {/* Print Styles for clean official output */}
        <style jsx global>{`
          @media print {
            body {
              background: white !important;
              color: black !important;
            }
            body * {
              visibility: hidden;
            }
            .print-area,
            .print-area * {
              visibility: visible;
            }
            .print-area {
              position: absolute;
              left: 0;
              top: 0;
              width: 100% !important;
              margin: 0 !important;
              padding: 20px !important;
            }
            .no-print {
              display: none !important;
            }
          }
        `}</style>

        {/* Action Header (Excluded in Print) */}
        <div className="no-print p-4 bg-slate-900 text-white rounded-t-2xl flex items-center justify-between gap-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-bold text-xs uppercase tracking-wider text-cyan-300 block">
                Official Student Counseling &amp; Intervention Blueprint
              </span>
              <span className="text-[11px] text-slate-400">
                Print or export certified academic remediation record
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold shadow-xs transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save as PDF</span>
            </button>
            {isModal && onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* ======================================================== */}
        {/* Printable Official Counseling Document Container         */}
        {/* ======================================================== */}
        <div className="print-area p-8 sm:p-10 space-y-6 text-slate-900 font-sans">
          {/* Institutional Top Header */}
          <div className="border-b-2 border-slate-900 pb-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-lg print:border print:border-slate-800">
                  <GraduationCap className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-black uppercase tracking-tight text-slate-900">
                    EduPredict AI • University Academic Advising Council
                  </h1>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-blue-700">
                    Division of Academic Retention &amp; Student Mentorship
                  </h2>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Official Student Academic Counseling &amp; Intervention Blueprint • FERPA Protected
                  </p>
                </div>
              </div>

              <div className="text-right text-xs">
                <span className="inline-block px-2.5 py-0.5 text-[10px] font-extrabold uppercase rounded bg-slate-100 border border-slate-300 text-slate-800 mb-1">
                  Confidential Record
                </span>
                <div className="text-[11px] font-mono text-slate-500">Ref: {reportRef}</div>
                <div className="text-[11px] text-slate-600 font-medium">Date: {reportDate}</div>
              </div>
            </div>
          </div>

          {/* Student Profile & Identity Grid */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">
                Student Name
              </span>
              <span className="font-extrabold text-slate-900 text-sm mt-0.5 block">
                {profile.studentName}
              </span>
              <span className="text-[11px] text-slate-600 font-mono">ID: {profile.studentId}</span>
            </div>

            <div>
              <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">
                Department / Major
              </span>
              <span className="font-bold text-slate-900 mt-0.5 block">
                {profile.department}
              </span>
              <span className="text-[11px] text-slate-600">
                {profile.semester} • Section {profile.section}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">
                Cumulative GPA
              </span>
              <span className="font-extrabold text-blue-700 text-sm mt-0.5 block">
                {profile.cumulativeGpa.toFixed(2)} / 4.00
              </span>
              <span className="text-[11px] text-slate-600">Grading System: 100-Mark</span>
            </div>

            <div>
              <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">
                Lead Academic Advisor
              </span>
              <span className="font-bold text-slate-900 mt-0.5 block">
                {profile.advisorName}
              </span>
              <span className="text-[10px] text-slate-500">
                {profile.advisorTitle || 'Senior Faculty Mentor'}
              </span>
            </div>
          </div>

          {/* Risk Level & Root-Cause Diagnosis Banner */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  Diagnostic Status:
                </span>
                <span
                  className={`text-xs font-black px-2.5 py-0.5 rounded-full border ${
                    profile.riskSeverity === 'Critical'
                      ? 'bg-red-100 text-red-800 border-red-300'
                      : profile.riskSeverity === 'High'
                      ? 'bg-orange-100 text-orange-800 border-orange-300'
                      : profile.riskSeverity === 'Moderate'
                      ? 'bg-amber-100 text-amber-800 border-amber-300'
                      : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                  }`}
                >
                  {profile.riskSeverity.toUpperCase()} RISK TIER ({profile.riskScore}% Probability)
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed mt-1">
                {profile.telemetrySummary}
              </p>
            </div>

            <div className="sm:text-right shrink-0">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Primary Root Cause
              </span>
              <span className="inline-block mt-0.5 text-xs font-extrabold px-3 py-1 rounded-lg bg-blue-100 text-blue-900 border border-blue-200">
                {profile.rootCauseTag}
              </span>
            </div>
          </div>

          {/* 100-Mark Grading Component Breakdown Table */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-blue-600" />
                <span>100-Mark Academic Assessment Breakdown</span>
              </h3>
              <span className="text-xs font-bold text-slate-700">
                Recorded Score: <span className="text-blue-700 font-black">{totalScore} / 100</span>
              </span>
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[600px] print:min-w-0 text-xs text-left border-collapse border border-slate-300">
                <thead className="bg-slate-100 text-slate-700 uppercase text-[10px] font-bold">
                  <tr>
                    <th className="border border-slate-300 p-2">Quiz (15)</th>
                    <th className="border border-slate-300 p-2">Assignment (5)</th>
                    <th className="border border-slate-300 p-2">Midterm (25)</th>
                    <th className="border border-slate-300 p-2">Final (40)</th>
                    <th className="border border-slate-300 p-2">Attendance (7)</th>
                    <th className="border border-slate-300 p-2">Presentation (8)</th>
                    <th className="border border-slate-300 p-2 bg-slate-200 font-black">Total (100)</th>
                  </tr>
                </thead>
                <tbody className="font-semibold text-slate-900">
                  <tr>
                    <td className="border border-slate-300 p-2 text-center">{profile.componentMarks.quiz} / 15</td>
                    <td className="border border-slate-300 p-2 text-center">{profile.componentMarks.assignment} / 5</td>
                    <td className="border border-slate-300 p-2 text-center">{profile.componentMarks.midterm} / 25</td>
                    <td className="border border-slate-300 p-2 text-center">
                      {profile.componentMarks.final > 0 ? `${profile.componentMarks.final} / 40` : 'Pending (0/40)'}
                    </td>
                    <td className="border border-slate-300 p-2 text-center">{profile.componentMarks.attendance} / 7</td>
                    <td className="border border-slate-300 p-2 text-center">{profile.componentMarks.presentation} / 8</td>
                    <td className="border border-slate-300 p-2 text-center bg-slate-100 font-extrabold text-blue-700">
                      {totalScore} / 100
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Target Recovery Score & Mathematical Trajectory */}
          <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40 text-xs space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="font-extrabold text-xs text-blue-900 uppercase flex items-center gap-1.5 tracking-wider">
                <Target className="w-4 h-4 text-blue-700 shrink-0" />
                <span>Target Recovery Score Calculation (Final Exam /40)</span>
              </span>
              <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border bg-white text-blue-800 border-blue-300 uppercase self-start sm:self-auto">
                {profile.recoveryTarget.feasibility.replace(/_/g, ' ')}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-3 bg-white p-3 rounded-lg border border-blue-100">
              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-bold">
                  Pass Threshold Target (45+ Total)
                </span>
                <span className="text-sm font-extrabold text-emerald-700">
                  Requires {profile.recoveryTarget.requiredFinalForPass} / 40 in Final
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">
                  ({Math.round((profile.recoveryTarget.requiredFinalForPass / 40) * 100)}% minimum score)
                </span>
              </div>

              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-bold">
                  Safe Zone Target (75+ Total)
                </span>
                <span className="text-sm font-extrabold text-blue-700">
                  {profile.recoveryTarget.requiredFinalForSafe > 40 ? (
                    <span className="text-red-600">Requires &gt; 40 / 40 (Exceeds Max)</span>
                  ) : (
                    <span>Requires {profile.recoveryTarget.requiredFinalForSafe} / 40 in Final</span>
                  )}
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">
                  ({Math.round((profile.recoveryTarget.requiredFinalForSafe / 40) * 100)}% required for Safe B+ standing)
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              {profile.recoveryTarget.feasibilityMessage}
            </p>
          </div>

          {/* Action Roadmap Plan */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-blue-600" />
              <span>Mandatory Student Remediation Roadmap</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              {/* Group 1: Critical Immediate */}
              <div className="p-3 rounded-xl bg-red-50/50 border border-red-200">
                <span className="text-[10px] font-black uppercase text-red-800 tracking-wider block mb-1.5">
                  1. Critical / Immediate (7 Days)
                </span>
                <ul className="space-y-1.5 text-[11px] text-slate-700">
                  {profile.roadmapItems.criticalImmediate.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="font-bold text-red-600 shrink-0">&bull;</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Group 2: Academic Recovery */}
              <div className="p-3 rounded-xl bg-blue-50/50 border border-blue-200">
                <span className="text-[10px] font-black uppercase text-blue-800 tracking-wider block mb-1.5">
                  2. Academic Recovery Steps
                </span>
                <ul className="space-y-1.5 text-[11px] text-slate-700">
                  {profile.roadmapItems.academicRecovery.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="font-bold text-blue-600 shrink-0">&bull;</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Group 3: Study Routine */}
              <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-200">
                <span className="text-[10px] font-black uppercase text-emerald-800 tracking-wider block mb-1.5">
                  3. Habit &amp; Study Routine
                </span>
                <ul className="space-y-1.5 text-[11px] text-slate-700">
                  {profile.roadmapItems.habitRoutine.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="font-bold text-emerald-600 shrink-0">&bull;</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Official Signature and Endorsement Block */}
          <div className="pt-6 border-t-2 border-slate-300">
            <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-4">
              Institutional Endorsement &amp; Commitment Signatures
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 print:grid-cols-3 gap-6 text-xs">
              {/* Advisor Signature */}
              <div className="space-y-3">
                <div className="h-12 border-b border-slate-400 flex items-end pb-1 font-serif italic text-slate-700">
                  {profile.advisorName}
                </div>
                <div>
                  <span className="font-bold text-slate-900 block">Lead Academic Advisor</span>
                  <span className="text-[10px] text-slate-500 block">Date: ________________________</span>
                  <span className="text-[9px] text-slate-400 block mt-1">Approval &amp; Monitoring Agreement</span>
                </div>
              </div>

              {/* Student Signature */}
              <div className="space-y-3">
                <div className="h-12 border-b border-slate-400 flex items-end pb-1 font-serif italic text-slate-700">
                  {profile.studentName}
                </div>
                <div>
                  <span className="font-bold text-slate-900 block">Student Acknowledgment</span>
                  <span className="text-[10px] text-slate-500 block">Date: ________________________</span>
                  <span className="text-[9px] text-slate-400 block mt-1">Remediation Roadmap Commitment</span>
                </div>
              </div>

              {/* Department Chair Approval */}
              <div className="space-y-3">
                <div className="h-12 border-b border-slate-400 flex items-end pb-1 font-serif italic text-slate-700">
                  Office of the Department Chair
                </div>
                <div>
                  <span className="font-bold text-slate-900 block">Department Chairperson</span>
                  <span className="text-[10px] text-slate-500 block">Date: ________________________</span>
                  <span className="text-[9px] text-slate-400 block mt-1">Official Institutional Registry</span>
                </div>
              </div>
            </div>
          </div>

          {/* Document Footer */}
          <div className="pt-4 border-t border-slate-200 text-center text-[10px] text-slate-400">
            <p>
              Generated by EduPredict AI System • Model Version: Random Forest v2.4 (100-Mark Scale) •
              Certified Institutional Record
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
