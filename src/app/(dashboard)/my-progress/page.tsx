'use client';

import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  GraduationCap,
  Mail,
  Printer,
  RotateCcw,
  ShieldAlert,
  Sliders,
  Sparkles,
  Target,
  User,
  Zap,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  CounselingReport,
  type StudentCounselingProfile,
} from '@/components/reports/counseling-report';

interface ActionTask {
  id: string;
  category: 'Immediate' | 'Academic' | 'Habit';
  text: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  dueDate: string;
}

const initialTasks: ActionTask[] = [
  {
    id: 'task-1',
    category: 'Immediate',
    text: 'Attend mandatory intake session with Academic Dean within 48 hours',
    status: 'IN_PROGRESS',
    dueDate: 'Within 48 hours',
  },
  {
    id: 'task-2',
    category: 'Immediate',
    text: 'Sign biometric attendance contract for all remaining laboratory sessions',
    status: 'PENDING',
    dueDate: 'Friday 5:00 PM',
  },
  {
    id: 'task-3',
    category: 'Academic',
    text: 'Score at least 22/40 in Final Exam through targeted chapter revision modules',
    status: 'PENDING',
    dueDate: 'Finals Week',
  },
  {
    id: 'task-4',
    category: 'Academic',
    text: 'Submit 2 backlogged programming lab assignments for partial credit recovery',
    status: 'PENDING',
    dueDate: 'Next Monday',
  },
  {
    id: 'task-5',
    category: 'Habit',
    text: 'Establish fixed daily 2.5-hour study schedule in the campus library',
    status: 'IN_PROGRESS',
    dueDate: 'Daily Routine',
  },
];

export default function MyProgressPage() {
  const [tasks, setTasks] = useState<ActionTask[]>(initialTasks);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

  // Student's real 100-mark component scores
  const componentMarks = {
    quiz: 6.5,
    assignment: 1.5,
    midterm: 12.0,
    final: 0.0, // Pending Final
    attendance: 2.8,
    presentation: 4.5,
  };

  const preFinalEarned = Number(
    (
      componentMarks.quiz +
      componentMarks.assignment +
      componentMarks.midterm +
      componentMarks.attendance +
      componentMarks.presentation
    ).toFixed(1)
  );

  // Interactive What-If Simulator state
  const [simQuiz, setSimQuiz] = useState<number>(componentMarks.quiz);
  const [simAssign, setSimAssign] = useState<number>(componentMarks.assignment);
  const [simMid, setSimMid] = useState<number>(componentMarks.midterm);
  const [simFinal, setSimFinal] = useState<number>(20.0);
  const [simAtt, setSimAtt] = useState<number>(componentMarks.attendance);
  const [simPres, setSimPres] = useState<number>(componentMarks.presentation);

  // Simulator computed values
  const simTotal = useMemo(() => {
    return Number(
      (simQuiz + simAssign + simMid + simFinal + simAtt + simPres).toFixed(1)
    );
  }, [simQuiz, simAssign, simMid, simFinal, simAtt, simPres]);

  const simRiskTier = useMemo(() => {
    if (simTotal >= 75)
      return {
        label: 'Low Risk (Safe Zone)',
        color: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      };
    if (simTotal >= 60)
      return {
        label: 'Moderate Risk (Average)',
        color: 'bg-blue-100 text-blue-800 border-blue-300',
      };
    if (simTotal >= 45)
      return {
        label: 'High Risk (At-Risk)',
        color: 'bg-amber-100 text-amber-800 border-amber-300',
      };
    return {
      label: 'Critical Risk',
      color: 'bg-red-100 text-red-800 border-red-300',
    };
  }, [simTotal]);

  // Target recovery metrics
  const neededForPass = Math.max(0, Number((45 - preFinalEarned).toFixed(1)));
  const neededForSafe = Math.max(0, Number((75 - preFinalEarned).toFixed(1)));

  // Task status toggle
  const toggleTaskStatus = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextStatus =
          t.status === 'PENDING'
            ? 'IN_PROGRESS'
            : t.status === 'IN_PROGRESS'
            ? 'COMPLETED'
            : 'PENDING';
        return { ...t, status: nextStatus };
      })
    );

    setToastMessage('Task status updated on your student progress board.');
    setTimeout(() => setToastMessage(null), 2500);
  };

  const completedCount = tasks.filter((t) => t.status === 'COMPLETED').length;
  const progressPercent = Math.round((completedCount / tasks.length) * 100);

  const counselingProfile: StudentCounselingProfile = {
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
      'Cumulative attendance at 2.8/7 (40%). 3 missed lab homework deliverables and low weekly velocity. Requires urgent formal attendance regularization contract.',
    componentMarks,
    recoveryTarget: {
      currentEarned: preFinalEarned,
      requiredFinalForSafe: neededForSafe,
      requiredFinalForPass: neededForPass,
      feasibility: 'CRITICAL_INTERVENTION_NEEDED',
      feasibilityMessage:
        'Pass requires 17.7/40 in Final Exam. Safe Zone (75+) requires 47.7/40, exceeding the 40-mark final exam ceiling — assignment/midterm re-sit is mandatory.',
    },
    roadmapItems: {
      criticalImmediate: tasks
        .filter((t) => t.category === 'Immediate')
        .map((t) => t.text),
      academicRecovery: tasks
        .filter((t) => t.category === 'Academic')
        .map((t) => t.text),
      habitRoutine: tasks
        .filter((t) => t.category === 'Habit')
        .map((t) => t.text),
    },
  };

  return (
    <div className="space-y-6 pb-14 font-sans">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-3.5 bg-slate-900 text-white rounded-xl shadow-xl flex items-center gap-2.5 text-xs animate-in slide-in-from-bottom duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Counseling Report Modal */}
      {showPrintModal && (
        <CounselingReport
          profile={counselingProfile}
          onClose={() => setShowPrintModal(false)}
          isModal={true}
        />
      )}

      {/* Student Welcome Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md border border-blue-800/60">
        <div className="flex items-start md:items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-blue-600/50 border border-blue-400/40 flex items-center justify-center shrink-0 text-white font-bold text-lg">
            TA
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-extrabold text-base tracking-tight text-white">
                Tanvir Ahmed
              </span>
              <span className="bg-blue-800/80 text-cyan-300 font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full border border-blue-600/50">
                261-33-435
              </span>
              <span className="bg-red-500/20 text-red-300 border border-red-500/40 text-[10px] font-bold px-2 py-0.5 rounded-full">
                Active Intervention Plan
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              B.S. Computer Science • Sophomore (Semester 3) • Section CS-3A
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => setShowPrintModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold backdrop-blur-xs transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print My Counseling Report</span>
          </button>
          <a
            href="mailto:advisor@edupredict.ai"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Contact Advisor (Dr. Thorne)</span>
          </a>
        </div>
      </div>

      {/* 4 Overview Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pre-Final Score */}
        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
          <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase block">
            Pre-Final Score (Out of 60)
          </span>
          <div className="text-2xl font-black text-blue-700 mt-1">
            {preFinalEarned}{' '}
            <span className="text-xs font-semibold text-slate-400">/ 60 Marks</span>
          </div>
          <span className="text-[11px] text-slate-500 font-medium mt-1 block">
            Final Exam (40 marks) is pending
          </span>
        </div>

        {/* Current Risk Tier */}
        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
          <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase block">
            Academic Risk Tier
          </span>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="text-xs font-black px-2.5 py-1 rounded-full bg-red-100 text-red-800 border border-red-300 uppercase">
              Critical Risk
            </span>
          </div>
          <span className="text-[11px] text-red-600 font-medium mt-1 block">
            Attendance deficit &lt; 3.5/7
          </span>
        </div>

        {/* Root-Cause Diagnosis */}
        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
          <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase block">
            Primary Root-Cause Tag
          </span>
          <div className="text-xs font-black text-amber-900 bg-amber-100 px-2.5 py-1 rounded-lg border border-amber-300 mt-1 inline-block">
            Academic Irregularity
          </div>
          <span className="text-[11px] text-slate-500 font-medium mt-1 block">
            Lab homework &amp; attendance lag
          </span>
        </div>

        {/* Action Roadmap Progress */}
        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase block">
              Roadmap Progress
            </span>
            <span className="text-xs font-black text-blue-700">
              {progressPercent}%
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden my-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-[11px] text-slate-500 font-medium block">
            {completedCount} of {tasks.length} tasks satisfied
          </span>
        </div>
      </div>

      {/* Main Grid: Component Marks & Target Recovery */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left (7 Cols): Component Breakdown & Action Tasks */}
        <div className="lg:col-span-7 space-y-6">
          {/* 100-Mark Components Card */}
          <Card className="border border-slate-200 bg-white shadow-2xs">
            <CardHeader className="pb-3 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Award className="w-4 h-4 text-blue-600" />
                  <span>Continuous Assessment Scores (100-Mark Scale)</span>
                </CardTitle>
                <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                  Earned: {preFinalEarned} / 60
                </span>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Quiz</span>
                  <span className="text-sm font-extrabold text-slate-900 mt-0.5 block">
                    {componentMarks.quiz} / 15
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-red-50/60 border border-red-200">
                  <span className="text-[10px] text-red-500 font-bold uppercase block">Assign</span>
                  <span className="text-sm font-extrabold text-red-700 mt-0.5 block">
                    {componentMarks.assignment} / 5
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Midterm</span>
                  <span className="text-sm font-extrabold text-slate-900 mt-0.5 block">
                    {componentMarks.midterm} / 25
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200">
                  <span className="text-[10px] text-amber-700 font-bold uppercase block">Final</span>
                  <span className="text-sm font-extrabold text-amber-800 mt-0.5 block">
                    Pending
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-red-50/60 border border-red-200">
                  <span className="text-[10px] text-red-500 font-bold uppercase block">Attn</span>
                  <span className="text-sm font-extrabold text-red-700 mt-0.5 block">
                    {componentMarks.attendance} / 7
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Pres</span>
                  <span className="text-sm font-extrabold text-slate-900 mt-0.5 block">
                    {componentMarks.presentation} / 8
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Interactive Assigned Recovery Roadmap Checklist */}
          <Card className="border border-slate-200 bg-white shadow-2xs">
            <CardHeader className="pb-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <CardTitle className="text-sm font-bold text-slate-900">
                    My Retention Action Tasks
                  </CardTitle>
                  <p className="text-[11px] text-slate-500">
                    Click status pill to cycle between PENDING, IN-PROGRESS, and COMPLETED
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                {completedCount} / {tasks.length} Completed
              </span>
            </CardHeader>
            <CardContent className="pt-4 space-y-2.5 text-xs">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className={`p-3 rounded-xl border transition flex items-start justify-between gap-3 ${
                    task.status === 'COMPLETED'
                      ? 'bg-emerald-50/30 border-emerald-200'
                      : task.status === 'IN_PROGRESS'
                      ? 'bg-blue-50/30 border-blue-200'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => toggleTaskStatus(task.id)}
                      className="mt-0.5 cursor-pointer text-slate-400 hover:text-blue-600 transition"
                    >
                      {task.status === 'COMPLETED' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-slate-300 hover:border-blue-500" />
                      )}
                    </button>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-[9px] font-black uppercase px-1.5 py-0.2 rounded border ${
                            task.category === 'Immediate'
                              ? 'bg-red-100 text-red-800 border-red-200'
                              : task.category === 'Academic'
                              ? 'bg-blue-100 text-blue-800 border-blue-200'
                              : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          {task.category}
                        </span>
                        <span className="text-[10px] text-slate-400">{task.dueDate}</span>
                      </div>
                      <p
                        className={`text-xs font-medium leading-tight ${
                          task.status === 'COMPLETED'
                            ? 'text-slate-500 line-through'
                            : 'text-slate-900'
                        }`}
                      >
                        {task.text}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleTaskStatus(task.id)}
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 transition cursor-pointer ${
                      task.status === 'COMPLETED'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : task.status === 'IN_PROGRESS'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {task.status.replace('_', ' ')}
                  </button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right (5 Cols): Target Recovery Score & What-If Simulator */}
        <div className="lg:col-span-5 space-y-6">
          {/* Target Recovery Forecast Card */}
          <Card className="border border-blue-200 bg-gradient-to-br from-blue-50/70 to-indigo-50/80 shadow-2xs">
            <CardHeader className="pb-3 border-b border-blue-100">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-bold text-blue-900 flex items-center gap-2">
                  <Target className="w-4 h-4 text-blue-700" />
                  <span>Target Final Exam Score (/40)</span>
                </CardTitle>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-red-100 text-red-800 border border-red-300 uppercase">
                  Intervention Needed
                </span>
              </div>
            </CardHeader>
            <CardContent className="pt-4 space-y-3.5 text-xs">
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">
                  Pass Threshold Target (45+ Total Marks)
                </span>
                <div className="text-xl font-black text-emerald-700 mt-0.5">
                  Needs {neededForPass} / 40 in Final
                </div>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  ({Math.round((neededForPass / 40) * 100)}% minimum score required to pass course)
                </span>
              </div>

              <div className="p-3 rounded-xl bg-white border border-blue-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">
                  Safe Zone Target (75+ Total Marks)
                </span>
                <div className="text-xl font-black text-red-600 mt-0.5">
                  Needs {neededForSafe} / 40 (Exceeds Max)
                </div>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  Requires assignment makeup credit to mathematically reach Safe Zone
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Interactive What-If Score Simulator */}
          <Card className="border border-slate-200 bg-white shadow-2xs">
            <CardHeader className="pb-3 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700">
                    <Sliders className="w-4 h-4" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-bold text-slate-900">
                      My What-If Score Simulator
                    </CardTitle>
                    <p className="text-[11px] text-slate-500">
                      Adjust your target upcoming marks to simulate score recovery
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSimQuiz(componentMarks.quiz);
                    setSimAssign(componentMarks.assignment);
                    setSimMid(componentMarks.midterm);
                    setSimFinal(20);
                    setSimAtt(componentMarks.attendance);
                    setSimPres(componentMarks.presentation);
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1 transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </CardHeader>
            <CardContent className="pt-4 space-y-3.5 text-xs">
              {/* Sliders */}
              <div className="space-y-3">
                {/* Final Exam Slider */}
                <div className="p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-200">
                  <div className="flex justify-between font-bold mb-1">
                    <span className="text-indigo-950 font-bold">Target Final Exam (0–40)</span>
                    <span className="text-indigo-700 font-mono font-black">{simFinal.toFixed(1)} / 40</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="40"
                    step="0.5"
                    value={simFinal}
                    onChange={(e) => setSimFinal(parseFloat(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                    <span>0</span>
                    <span>20.0 (50%)</span>
                    <span>40.0</span>
                  </div>
                </div>

                {/* Assignment Makeup Slider */}
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex justify-between font-bold mb-1">
                    <span className="text-slate-800 font-semibold">Assignment Makeup (0–5)</span>
                    <span className="text-blue-600 font-mono">{simAssign.toFixed(1)} / 5</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="5"
                    step="0.5"
                    value={simAssign}
                    onChange={(e) => setSimAssign(parseFloat(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>

                {/* Attendance Regularization Slider */}
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex justify-between font-bold mb-1">
                    <span className="text-slate-800 font-semibold">Attendance Regularization (0–7)</span>
                    <span className="text-blue-600 font-mono">{simAtt.toFixed(1)} / 7</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="7"
                    step="0.5"
                    value={simAtt}
                    onChange={(e) => setSimAtt(parseFloat(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>
              </div>

              {/* Simulation Result Box */}
              <div className="p-3 rounded-xl border border-indigo-100 bg-indigo-50/40 flex items-center justify-between gap-3 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                    Simulated Projected Total
                  </span>
                  <div className="text-lg font-black text-slate-900 mt-0.5">
                    {simTotal} <span className="text-xs font-semibold text-slate-500">/ 100 Marks</span>
                  </div>
                </div>

                <span className={`text-xs font-black px-3 py-1 rounded-full border ${simRiskTier.color}`}>
                  {simRiskTier.label}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
