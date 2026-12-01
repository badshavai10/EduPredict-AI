'use client';

import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  Flame,
  Plus,
  RotateCcw,
  Search,
  Send,
  Sliders,
  Sparkles,
  Target,
  X,
  Zap,
} from 'lucide-react';
import type { RootCauseCategory } from '@/ml/types';

interface RoadmapItem {
  id: string;
  text: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
}

interface BlueprintRecoveryTarget {
  currentEarnedOutOf60: number;
  requiredFinalForSafe75: number;
  requiredFinalForPass45: number;
  feasibility: 'ACHIEVABLE' | 'CHALLENGING' | 'CRITICAL_INTERVENTION_NEEDED';
  recommendationSummary: string;
}

interface InterventionBlueprint {
  id: string;
  studentId: string;
  studentName: string;
  initials: string;
  avatarColor: 'red' | 'blue' | 'green' | 'amber';
  major: string;
  classYear: string;
  advisorName: string;
  category: 'Attendance' | 'Tutoring' | 'ExamRecovery' | 'Assignment';
  rootCauseTag: RootCauseCategory;
  riskScore: number;
  riskSeverity: 'Critical' | 'Moderate' | 'Resolved';
  riskLabel: string;
  telemetryIcon: string;
  telemetryTitle: string;
  telemetryTimestamp: string;
  telemetryText: string;
  telemetryBorderColor: string;
  blueprintTitle: string;
  blueprintSummary: string;
  componentMarks: {
    quiz: number; // 0-15
    assignment: number; // 0-5
    midterm: number; // 0-25
    final: number; // 0-40
    attendance: number; // 0-7
    presentation: number; // 0-8
  };
  recoveryTarget: BlueprintRecoveryTarget;
  roadmap: {
    criticalImmediate: RoadmapItem[];
    academicRecovery: RoadmapItem[];
    habitRoutine: RoadmapItem[];
  };
  nextCheckin: string;
  touchpoints: string;
  statusFooterText: string;
  isResolved?: boolean;
}

const initialBlueprints: InterventionBlueprint[] = [
  {
    id: 'int-01',
    studentId: '261-33-435',
    studentName: 'Student 261-33-435',
    initials: 'MV',
    avatarColor: 'red',
    major: 'B.S. Computer Science',
    classYear: 'Sophomore (Semester 3)',
    advisorName: 'Dr. Aris Thorne',
    category: 'Attendance',
    rootCauseTag: 'Academic Irregularity',
    riskScore: 94.2,
    riskSeverity: 'Critical',
    riskLabel: 'CRITICAL ATTENDANCE / ENGAGEMENT DEFICIT',
    telemetryIcon: '⚡',
    telemetryTitle: 'Active Telemetry: Severe Attendance Irregularity',
    telemetryTimestamp: 'Detected 12m ago',
    telemetryText:
      'Cumulative attendance at 2.8/7 (40%). 3 missed lab submissions and low semester velocity (<2.0h self-study/week). Student triggers primary Academic Irregularity tag.',
    telemetryBorderColor: 'border-red-200 bg-red-50/60 text-red-950',
    blueprintTitle: 'Mandatory Attendance Contract + Faculty Escalation Protocol',
    blueprintSummary:
      'Enrolled in formal attendance recovery contract. Bi-weekly mandatory advisory check-ins with Dr. Thorne paired with automated parent/advisor SMS notifications.',
    componentMarks: {
      quiz: 6.5,
      assignment: 1.5,
      midterm: 12.0,
      final: 0.0,
      attendance: 2.8,
      presentation: 4.5,
    },
    recoveryTarget: {
      currentEarnedOutOf60: 27.3,
      requiredFinalForSafe75: 47.7,
      requiredFinalForPass45: 17.7,
      feasibility: 'CRITICAL_INTERVENTION_NEEDED',
      recommendationSummary:
        'Needs 17.7/40 in Final to Pass (45+). Safe Zone (75+) requires 47.7/40, which exceeds remaining marks — requires assignment/midterm re-sit intervention.',
    },
    roadmap: {
      criticalImmediate: [
        {
          id: 'act-1',
          text: 'Attend mandatory intake session with Academic Dean within 48 hours',
          status: 'IN_PROGRESS',
        },
        {
          id: 'act-2',
          text: 'Sign biometric attendance contract for all upcoming laboratory lectures',
          status: 'PENDING',
        },
      ],
      academicRecovery: [
        {
          id: 'act-3',
          text: 'Score at least 22/40 in Final Exam through targeted chapter revision modules',
          status: 'PENDING',
        },
        {
          id: 'act-4',
          text: 'Submit 2 backlogged programming lab assignments for partial credit recovery',
          status: 'PENDING',
        },
      ],
      habitRoutine: [
        {
          id: 'act-5',
          text: 'Establish consistent 2.5 hours/day study schedule in the campus library',
          status: 'PENDING',
        },
      ],
    },
    nextCheckin: 'Thursday 11:00 AM • In 2 days',
    touchpoints: 'Risk Triggered: Nov 14',
    statusFooterText: 'Action required within 24h',
    isResolved: false,
  },
  {
    id: 'int-02',
    studentId: '241-35-557',
    studentName: 'Student 241-35-557',
    initials: 'LG',
    avatarColor: 'amber',
    major: 'B.A. Digital Media & CS',
    classYear: 'Freshman (Semester 1)',
    advisorName: 'Sandra Phillips',
    category: 'Assignment',
    rootCauseTag: 'High AI Dependency / Low Self-Study',
    riskScore: 89.6,
    riskSeverity: 'Critical',
    riskLabel: 'CRITICAL AI DEPENDENCY / COGNITIVE RETENTION DEFICIT',
    telemetryIcon: '🤖',
    telemetryTitle: 'LMS Telemetry: High AI Dependency Flagged',
    telemetryTimestamp: 'Synced 48m ago',
    telemetryText:
      'Assignments submitted with 98% AI generation indicators, but Midterm exam scored only 8.5/25 and Quiz 5.0/15. Self-study logged under 1.0 hr/day. Inability to solve manual code prompts.',
    telemetryBorderColor: 'border-amber-200 bg-amber-50/60 text-amber-950',
    blueprintTitle: 'AI-Free Supervised Coding Labs & Active Recall Program',
    blueprintSummary:
      'Scheduled for closed-book, proctored coding workshops without AI assistance to rebuild independent problem-solving skills and algorithmic syntax retention.',
    componentMarks: {
      quiz: 5.0,
      assignment: 4.5,
      midterm: 8.5,
      final: 0.0,
      attendance: 5.5,
      presentation: 5.0,
    },
    recoveryTarget: {
      currentEarnedOutOf60: 28.5,
      requiredFinalForSafe75: 46.5,
      requiredFinalForPass45: 16.5,
      feasibility: 'CRITICAL_INTERVENTION_NEEDED',
      recommendationSummary:
        'Needs 16.5/40 in Final to Pass (45+). Safe Zone requires 46.5/40 (exceeds max 40) — student must participate in remedial mid-term score re-evaluation.',
    },
    roadmap: {
      criticalImmediate: [
        {
          id: 'act-6',
          text: 'Complete closed-book manual diagnostic test in Computer Science Lab 4',
          status: 'PENDING',
        },
        {
          id: 'act-7',
          text: 'Disable AI code completion tools during supervised problem-solving blocks',
          status: 'IN_PROGRESS',
        },
      ],
      academicRecovery: [
        {
          id: 'act-8',
          text: 'Target 25+/40 in Final Exam through handwritten code walkthroughs and diagrams',
          status: 'PENDING',
        },
        {
          id: 'act-9',
          text: 'Retake mid-term core concepts quiz under advisor supervision',
          status: 'PENDING',
        },
      ],
      habitRoutine: [
        {
          id: 'act-10',
          text: 'Daily 2 hours active-recall self-study with pen & paper before opening IDE',
          status: 'PENDING',
        },
      ],
    },
    nextCheckin: 'Room 304, Student Hall, Oct 26 (Assigned)',
    touchpoints: 'Risk Triggered: 3 days ago',
    statusFooterText: 'Intake session pending',
    isResolved: false,
  },
  {
    id: 'int-03',
    studentId: '242-33-536',
    studentName: 'Student 242-33-536',
    initials: 'DW',
    avatarColor: 'blue',
    major: 'B.S. Electrical Engineering',
    classYear: 'Junior (Semester 5)',
    advisorName: 'Dr. Aris Thorne',
    category: 'ExamRecovery',
    rootCauseTag: 'Exam & Conceptual Gap',
    riskScore: 64.8,
    riskSeverity: 'Moderate',
    riskLabel: 'MID-TIER CONCEPTUAL DEFICIT',
    telemetryIcon: '📚',
    telemetryTitle: 'Assessment Diagnostics: Midterm & Quiz Gap',
    telemetryTimestamp: 'Synced 2h ago',
    telemetryText:
      'Midterm score 10.0/25 (40%) and Quiz 5.5/15. High attendance (6.0/7) indicates consistent physical presence, but severe conceptual breakdown on circuit analysis tests.',
    telemetryBorderColor: 'border-blue-200 bg-blue-50/60 text-blue-950',
    blueprintTitle: 'Supplemental Peer Tutoring + TA Sasha Borisov Mentorship',
    blueprintSummary:
      'Assigned to Thursday evening TA cohort. Focus on prerequisite circuit theorem derivations and weekly practice problem solving sets ahead of final exams.',
    componentMarks: {
      quiz: 5.5,
      assignment: 4.0,
      midterm: 10.0,
      final: 0.0,
      attendance: 6.0,
      presentation: 6.0,
    },
    recoveryTarget: {
      currentEarnedOutOf60: 31.5,
      requiredFinalForSafe75: 43.5,
      requiredFinalForPass45: 13.5,
      feasibility: 'CRITICAL_INTERVENTION_NEEDED',
      recommendationSummary:
        'Needs 13.5/40 in Final to Pass (Achievable). Safe Zone requires 43.5/40 — tutoring intervention needed to maximize Final Exam score to at least 32/40.',
    },
    roadmap: {
      criticalImmediate: [
        {
          id: 'act-11',
          text: 'Pair with senior TA tutor for 90-minute weekly circuits analysis sessions',
          status: 'COMPLETED',
        },
        {
          id: 'act-12',
          text: 'Review midterm exam script with instructor to pinpoint analytical errors',
          status: 'IN_PROGRESS',
        },
      ],
      academicRecovery: [
        {
          id: 'act-13',
          text: 'Complete 4 targeted mock exams on AC Circuit Theorems with step-by-step scoring',
          status: 'PENDING',
        },
        {
          id: 'act-14',
          text: 'Target 30+/40 in Final Exam to secure safe B-grade academic standing',
          status: 'PENDING',
        },
      ],
      habitRoutine: [
        {
          id: 'act-15',
          text: 'Implement 4x weekly Pomodoro study blocks (45m study / 10m review)',
          status: 'IN_PROGRESS',
        },
      ],
    },
    nextCheckin: '2 touchpoints completed with TA Borisov',
    touchpoints: 'Updated 4 days ago',
    statusFooterText: 'Remediation velocity: 0.74 pts/wk',
    isResolved: false,
  },
  {
    id: 'int-04',
    studentId: '243-34-601',
    studentName: 'Student 243-34-601',
    initials: 'TK',
    avatarColor: 'blue',
    major: 'B.S. Software Engineering',
    classYear: 'Junior (Semester 6)',
    advisorName: 'Michael Chen',
    category: 'Tutoring',
    rootCauseTag: 'Presentation & Communication Gap',
    riskScore: 52.4,
    riskSeverity: 'Moderate',
    riskLabel: 'MODERATE PRESENTATION DEFICIT',
    telemetryIcon: '🗣️',
    telemetryTitle: 'Assessment Diagnostics: Oral Communication Deficit',
    telemetryTimestamp: 'Synced 5h ago',
    telemetryText:
      'Scored 2.5/8 on Project Milestone presentation due to severe stage anxiety and unstructured technical defense, despite solid 18/25 Midterm and 11.5/15 Quiz scores.',
    telemetryBorderColor: 'border-purple-200 bg-purple-50/60 text-purple-950',
    blueprintTitle: 'Technical Presentation Coaching & Video Re-submission Option',
    blueprintSummary:
      'Granted 1-week grace window to re-record presentation defense video with guided slide deck template and vocal delivery practice session with Speech Lab.',
    componentMarks: {
      quiz: 11.5,
      assignment: 4.0,
      midterm: 18.0,
      final: 0.0,
      attendance: 6.2,
      presentation: 2.5,
    },
    recoveryTarget: {
      currentEarnedOutOf60: 42.2,
      requiredFinalForSafe75: 32.8,
      requiredFinalForPass45: 2.8,
      feasibility: 'ACHIEVABLE',
      recommendationSummary:
        'Needs 2.8/40 in Final to Pass. Needs 32.8/40 in Final to reach Safe Zone (75+), which is well within achievable reach with presentation remediation.',
    },
    roadmap: {
      criticalImmediate: [
        {
          id: 'act-16',
          text: 'Attend 45-minute vocal coaching and slide structuring session at campus Speech Lab',
          status: 'IN_PROGRESS',
        },
      ],
      academicRecovery: [
        {
          id: 'act-17',
          text: 'Record and submit 10-minute technical walkthrough video for grade reassessment',
          status: 'PENDING',
        },
        {
          id: 'act-18',
          text: 'Achieve 33+/40 on the comprehensive written Final Exam',
          status: 'PENDING',
        },
      ],
      habitRoutine: [
        {
          id: 'act-19',
          text: 'Participate in bi-weekly peer presentation practice rounds',
          status: 'PENDING',
        },
      ],
    },
    nextCheckin: 'Michael Chen • Presentation Re-review: Friday 2:00 PM',
    touchpoints: 'Updated 2 days ago',
    statusFooterText: 'Under faculty review',
    isResolved: false,
  },
  {
    id: 'int-05',
    studentId: 'STU-99432',
    studentName: 'Carlos Mendoza',
    initials: 'CM',
    avatarColor: 'green',
    major: 'B.S. Civil Engineering',
    classYear: 'Sophomore (Semester 3)',
    advisorName: 'Michael Chen',
    category: 'Tutoring',
    rootCauseTag: 'Balanced / No Dominant Deficit',
    riskScore: 4.1,
    riskSeverity: 'Resolved',
    riskLabel: '+0.71 GPA RECOVERY ACHIEVED',
    telemetryIcon: '✓',
    telemetryTitle: 'Case Resolution: Remediation Completed',
    telemetryTimestamp: 'Resolved 1d ago',
    telemetryText:
      'Prior deficit fully resolved: 4 consecutive Saturday Math Clinic attendances. Calculus test score moved from 58% to 84%. Current marks: 82/100.',
    telemetryBorderColor: 'border-emerald-200 bg-emerald-50/60 text-emerald-950',
    blueprintTitle: 'Weekly Math Clinic Intensive (2 hrs/wk) - Discharged',
    blueprintSummary:
      'Student completed all retention specs established by the Faculty Council and achieved 94% regulation compliance regarding academic rigor.',
    componentMarks: {
      quiz: 13.0,
      assignment: 4.5,
      midterm: 22.0,
      final: 34.0,
      attendance: 6.5,
      presentation: 7.0,
    },
    recoveryTarget: {
      currentEarnedOutOf60: 53.0,
      requiredFinalForSafe75: 0,
      requiredFinalForPass45: 0,
      feasibility: 'ACHIEVABLE',
      recommendationSummary:
        'Safe Zone achieved (Total Score: 87.0/100). No further remedial intervention required.',
    },
    roadmap: {
      criticalImmediate: [
        {
          id: 'act-20',
          text: 'Complete Calculus intensive diagnostic review',
          status: 'COMPLETED',
        },
      ],
      academicRecovery: [
        {
          id: 'act-21',
          text: 'Achieve >80% on Final Exam',
          status: 'COMPLETED',
        },
      ],
      habitRoutine: [
        {
          id: 'act-22',
          text: 'Maintain peer study group participation for upcoming semester',
          status: 'COMPLETED',
        },
      ],
    },
    nextCheckin: 'Michael Chen • Dashboard Discharged: Oct 18, 09:30',
    touchpoints: 'Duration: 4.5 weeks',
    statusFooterText: 'Case archive: export available',
    isResolved: true,
  },
];

export default function RecommendationsPage() {
  const [blueprints, setBlueprints] = useState<InterventionBlueprint[]>(initialBlueprints);
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>('All');
  const [activeRootCauseTab, setActiveRootCauseTab] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAdvisor, setSelectedAdvisor] = useState('All Advisors');
  const [selectedPriority, setSelectedPriority] = useState('All Priorities');
  const [selectedStatus, setSelectedStatus] = useState('All Status');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Custom Plan Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [customPlanStudent, setCustomPlanStudent] = useState('');
  const [customPlanRootCause, setCustomPlanRootCause] =
    useState<RootCauseCategory>('Academic Irregularity');

  // Interactive What-If Simulator Modal State
  const [simulatorStudent, setSimulatorStudent] = useState<InterventionBlueprint | null>(null);
  const [simQuiz, setSimQuiz] = useState<number>(10);
  const [simAssignment, setSimAssignment] = useState<number>(3.5);
  const [simMidterm, setSimMidterm] = useState<number>(15);
  const [simFinal, setSimFinal] = useState<number>(20);
  const [simAttendance, setSimAttendance] = useState<number>(5.5);
  const [simPresentation, setSimPresentation] = useState<number>(6.0);

  // Open simulator for a specific student
  const handleOpenSimulator = (student: InterventionBlueprint) => {
    setSimulatorStudent(student);
    setSimQuiz(student.componentMarks.quiz);
    setSimAssignment(student.componentMarks.assignment);
    setSimMidterm(student.componentMarks.midterm);
    setSimFinal(student.componentMarks.final || 20);
    setSimAttendance(student.componentMarks.attendance);
    setSimPresentation(student.componentMarks.presentation);
  };

  // Simulated score computations
  const simTotalScore = useMemo(() => {
    return Number(
      (simQuiz + simAssignment + simMidterm + simFinal + simAttendance + simPresentation).toFixed(1)
    );
  }, [simQuiz, simAssignment, simMidterm, simFinal, simAttendance, simPresentation]);

  const simEarnedBeforeFinal = useMemo(() => {
    return Number((simQuiz + simAssignment + simMidterm + simAttendance + simPresentation).toFixed(1));
  }, [simQuiz, simAssignment, simMidterm, simAttendance, simPresentation]);

  const simNeededForPass = useMemo(() => {
    return Math.max(0, Number((45 - simEarnedBeforeFinal).toFixed(1)));
  }, [simEarnedBeforeFinal]);

  const simNeededForSafe = useMemo(() => {
    return Math.max(0, Number((75 - simEarnedBeforeFinal).toFixed(1)));
  }, [simEarnedBeforeFinal]);

  const simRiskTier = useMemo(() => {
    if (simTotalScore >= 75) return { label: 'Low Risk (Safe Zone)', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    if (simTotalScore >= 60) return { label: 'Moderate Risk', color: 'text-blue-700 bg-blue-50 border-blue-200' };
    if (simTotalScore >= 45) return { label: 'High Risk', color: 'text-orange-700 bg-orange-50 border-orange-200' };
    return { label: 'Critical Risk', color: 'text-red-700 bg-red-50 border-red-200' };
  }, [simTotalScore]);

  // Toggle action status in roadmap
  const handleToggleRoadmapItem = (
    blueprintId: string,
    group: 'criticalImmediate' | 'academicRecovery' | 'habitRoutine',
    itemId: string
  ) => {
    setBlueprints((prev) =>
      prev.map((bp) => {
        if (bp.id !== blueprintId) return bp;

        const updatedGroup = bp.roadmap[group].map((item) => {
          if (item.id !== itemId) return item;
          const nextStatus =
            item.status === 'PENDING'
              ? 'IN_PROGRESS'
              : item.status === 'IN_PROGRESS'
              ? 'COMPLETED'
              : 'PENDING';
          return { ...item, status: nextStatus as 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' };
        });

        return {
          ...bp,
          roadmap: {
            ...bp.roadmap,
            [group]: updatedGroup,
          },
        };
      })
    );

    setToastMessage('Roadmap action item status updated live.');
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Filtered blueprints
  const filteredBlueprints = useMemo(() => {
    return blueprints.filter((bp) => {
      // Category filter
      if (activeCategoryTab !== 'All' && bp.category !== activeCategoryTab) return false;

      // Root Cause filter
      if (activeRootCauseTab !== 'All' && bp.rootCauseTag !== activeRootCauseTab) return false;

      // Advisor filter
      if (selectedAdvisor !== 'All Advisors' && !bp.advisorName.includes(selectedAdvisor)) {
        return false;
      }

      // Priority filter
      if (selectedPriority === 'Critical' && bp.riskSeverity !== 'Critical') return false;
      if (selectedPriority === 'Moderate' && bp.riskSeverity !== 'Moderate') return false;
      if (selectedPriority === 'Resolved' && bp.riskSeverity !== 'Resolved') return false;

      // Status filter
      if (selectedStatus === 'In-Progress' && bp.isResolved) return false;
      if (selectedStatus === 'Completed' && !bp.isResolved) return false;

      // Search filter
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchesName = bp.studentName.toLowerCase().includes(q);
        const matchesId = bp.studentId.toLowerCase().includes(q);
        const matchesMajor = bp.major.toLowerCase().includes(q);
        if (!matchesName && !matchesId && !matchesMajor) return false;
      }

      return true;
    });
  }, [
    blueprints,
    activeCategoryTab,
    activeRootCauseTab,
    selectedAdvisor,
    selectedPriority,
    selectedStatus,
    searchQuery,
  ]);

  const handleExportAll = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [
        'Student ID,Student Name,Major,Advisor,Root Cause,Risk Score,Risk Status,Required Final Safe,Required Final Pass,Feasibility',
        ...filteredBlueprints.map(
          (b) =>
            `${b.studentId},"${b.studentName}","${b.major}","${b.advisorName}","${b.rootCauseTag}",${b.riskScore}%,${b.riskSeverity},${b.recoveryTarget.requiredFinalForSafe75}/40,${b.recoveryTarget.requiredFinalForPass45}/40,${b.recoveryTarget.feasibility}`
        ),
      ].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `EduPredict_RootCause_Interventions_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setToastMessage('Exported all recommendation blueprints & recovery targets.');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCreatePlanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsModalOpen(false);
    setToastMessage(
      `Custom retention plan created for "${customPlanStudent || 'New Student'}" with root cause "${customPlanRootCause}".`
    );
    setCustomPlanStudent('');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const getRootCauseBadgeClass = (tag: RootCauseCategory) => {
    switch (tag) {
      case 'Academic Irregularity':
        return 'bg-amber-100 text-amber-900 border-amber-300';
      case 'Exam & Conceptual Gap':
        return 'bg-red-100 text-red-900 border-red-300';
      case 'Presentation & Communication Gap':
        return 'bg-purple-100 text-purple-900 border-purple-300';
      case 'High AI Dependency / Low Self-Study':
        return 'bg-orange-100 text-orange-900 border-orange-300';
      default:
        return 'bg-emerald-100 text-emerald-900 border-emerald-300';
    }
  };

  return (
    <div className="space-y-6 pb-14 font-sans">
      {/* Toast Alert Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-3.5 bg-slate-900 text-white rounded-xl shadow-xl flex items-center gap-2.5 text-xs animate-in slide-in-from-bottom duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ======================================================== */}
      {/* 1. Global AI Pipeline Banner                             */}
      {/* ======================================================== */}
      <div className="p-3.5 rounded-xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-md border border-blue-800/60">
        <div className="flex items-start md:items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600/50 border border-blue-400/40 flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4 text-cyan-300" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-xs tracking-wider uppercase text-cyan-300">
                AI Root-Cause Recommendation Pipeline • Online
              </span>
              <span className="bg-blue-800/80 text-blue-200 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-blue-600/50">
                100-Mark Grading Engine Active
              </span>
            </div>
            <p className="text-[11px] text-slate-300 mt-0.5">
              Automated multi-factor diagnostics mapping Quiz (15), Assignment (5), Midterm (25), Final (40), Attendance (7), and Presentation (8) into priority roadmaps.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setToastMessage('Synthesizing cohort telemetry across 1,250 records...');
              setTimeout(() => setToastMessage(null), 2500);
            }}
            className="px-3 py-1.5 rounded-lg border border-slate-700 hover:border-slate-600 bg-slate-800/60 hover:bg-slate-800 text-slate-200 text-xs font-medium transition cursor-pointer"
          >
            Synthesize Telemetry
          </button>
          <button
            type="button"
            onClick={() => {
              setToastMessage('Batch dispatched root-cause recovery roadmaps to assigned advisors.');
              setTimeout(() => setToastMessage(null), 3000);
            }}
            className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            Dispatch Roadmaps
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. Page Header & Actions                                 */}
      {/* ======================================================== */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-blue-600 uppercase bg-blue-50 px-2 py-0.5 rounded border border-blue-200/80">
              <Sparkles className="w-3 h-3 text-blue-600" />
              Module 07 • Root-Cause Diagnosis • Target Recovery Calculator
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">
            Personalized Academic Recovery Roadmaps
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Diagnose exact failure drivers (irregularity, exam gaps, AI dependency, presentation) and compute required target final exam scores needed to reach Safe Zone (75+) and Pass (45+).
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={handleExportAll}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium shadow-2xs transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export All (CSV)</span>
          </button>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-white" />
            <span>Create Custom Plan</span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 3. Top Metrics Row (4 Cards)                             */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Active Plans */}
        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
              Active Interventions
            </span>
            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <FileText className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-semibold text-slate-700">Root-Cause Tracked</span>
            <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-bold px-2 py-0.5 rounded-full">
              +14 this week
            </span>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">142</div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 pt-2 border-t border-slate-100">
            <span>Capacity: 78%</span>
            <span>Target: &lt; 180</span>
          </div>
        </div>

        {/* Card 2: Safe-Zone Feasibility */}
        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
              Recovery Feasibility
            </span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Target className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-semibold text-slate-700">Achievable Targets</span>
            <span className="bg-blue-50 text-blue-700 border border-blue-100 text-[10px] font-bold px-2 py-0.5 rounded-full">
              Final &le; 34/40
            </span>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">68.4%</div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 pt-2 border-t border-slate-100">
            <span>Challenging: 21.2%</span>
            <span className="text-red-500 font-semibold">Critical: 10.4%</span>
          </div>
        </div>

        {/* Card 3: AI Dependency Detection */}
        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
              AI Reliance Flag
            </span>
            <div className="w-7 h-7 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
              <Flame className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-semibold text-slate-700">High Dependency</span>
            <span className="bg-orange-50 text-orange-700 border border-orange-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
              Flagged
            </span>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">29</div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 pt-2 border-t border-slate-100">
            <span>Low self-study (&lt;1.5h)</span>
            <span className="text-blue-600 font-semibold">Supervised Labs Active</span>
          </div>
        </div>

        {/* Card 4: Historical Remediation Efficacy */}
        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
              Historical Efficacy
            </span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-semibold text-slate-700">Completed Plans</span>
            <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-bold px-2 py-0.5 rounded-full">
              89.4% Success
            </span>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">428</div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 pt-2 border-t border-slate-100">
            <span>382 Resolved Safe</span>
            <span className="text-emerald-600 font-semibold">+0.48 Avg GPA Shift</span>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 4. Filter Toolbar & Root-Cause Tabs                      */}
      {/* ======================================================== */}
      <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-2xs space-y-3.5">
        {/* Root Cause Filter Pills */}
        <div>
          <div className="text-[10px] font-bold tracking-wider uppercase text-slate-400 mb-2">
            Filter by Root-Cause Diagnosis:
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none flex-wrap">
            <button
              type="button"
              onClick={() => setActiveRootCauseTab('All')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer shrink-0 ${
                activeRootCauseTab === 'All'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 bg-slate-100 hover:bg-slate-200'
              }`}
            >
              All Root Causes
            </button>
            <button
              type="button"
              onClick={() => setActiveRootCauseTab('Academic Irregularity')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer shrink-0 border ${
                activeRootCauseTab === 'Academic Irregularity'
                  ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                  : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
              }`}
            >
              Academic Irregularity (Attendance &lt; 3.5 / Lab Deficit)
            </button>
            <button
              type="button"
              onClick={() => setActiveRootCauseTab('Exam & Conceptual Gap')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer shrink-0 border ${
                activeRootCauseTab === 'Exam & Conceptual Gap'
                  ? 'bg-red-600 text-white border-red-600 shadow-xs'
                  : 'bg-red-50 text-red-900 border-red-200 hover:bg-red-100'
              }`}
            >
              Exam &amp; Conceptual Gap (Midterm &lt; 11 / Quiz &lt; 7)
            </button>
            <button
              type="button"
              onClick={() => setActiveRootCauseTab('High AI Dependency / Low Self-Study')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer shrink-0 border ${
                activeRootCauseTab === 'High AI Dependency / Low Self-Study'
                  ? 'bg-orange-600 text-white border-orange-600 shadow-xs'
                  : 'bg-orange-50 text-orange-900 border-orange-200 hover:bg-orange-100'
              }`}
            >
              High AI Dependency / Low Self-Study (&lt; 1.5h/day)
            </button>
            <button
              type="button"
              onClick={() => setActiveRootCauseTab('Presentation & Communication Gap')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer shrink-0 border ${
                activeRootCauseTab === 'Presentation & Communication Gap'
                  ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                  : 'bg-purple-50 text-purple-900 border-purple-200 hover:bg-purple-100'
              }`}
            >
              Presentation Gap (Presentation &lt; 4/8)
            </button>
          </div>
        </div>

        {/* Secondary Filter Dropdowns & Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2 flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by student name, ID, or major..."
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-slate-50/50"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Advisor Dropdown */}
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="font-semibold text-[10px] uppercase tracking-wider text-slate-400">
                Advisor:
              </span>
              <select
                value={selectedAdvisor}
                onChange={(e) => setSelectedAdvisor(e.target.value)}
                className="py-1 px-2.5 text-xs border border-slate-200 rounded-lg text-slate-700 bg-white focus:outline-none"
              >
                <option value="All Advisors">All Advisors</option>
                <option value="Dr. Aris Thorne">Dr. Aris Thorne (38)</option>
                <option value="Sandra Phillips">Sandra Phillips (24)</option>
                <option value="Michael Chen">Michael Chen (24)</option>
              </select>
            </div>

            {/* Priority Dropdown */}
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="font-semibold text-[10px] uppercase tracking-wider text-slate-400">
                Priority:
              </span>
              <select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                className="py-1 px-2.5 text-xs border border-slate-200 rounded-lg text-slate-700 bg-white focus:outline-none"
              >
                <option value="All Priorities">All Priorities</option>
                <option value="Critical">Critical</option>
                <option value="Moderate">Moderate</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            {/* Status Dropdown */}
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="font-semibold text-[10px] uppercase tracking-wider text-slate-400">
                Status:
              </span>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="py-1 px-2.5 text-xs border border-slate-200 rounded-lg text-slate-700 bg-white focus:outline-none"
              >
                <option value="All Status">All Status</option>
                <option value="In-Progress">In-Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            {(searchQuery ||
              activeRootCauseTab !== 'All' ||
              selectedAdvisor !== 'All Advisors' ||
              selectedPriority !== 'All Priorities' ||
              selectedStatus !== 'All Status') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveRootCauseTab('All');
                  setActiveCategoryTab('All');
                  setSelectedAdvisor('All Advisors');
                  setSelectedPriority('All Priorities');
                  setSelectedStatus('All Status');
                }}
                className="text-xs text-blue-600 hover:text-blue-800 font-semibold cursor-pointer underline ml-1"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 5. Intervention Action Plan Cards Grid                   */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredBlueprints.length === 0 ? (
          <div className="col-span-2 p-12 bg-white rounded-2xl border border-slate-200 text-center text-slate-400 text-xs">
            No recovery blueprints found matching the specified root-cause filter criteria.
          </div>
        ) : (
          filteredBlueprints.map((plan) => {
            return (
              <div
                key={plan.id}
                className="p-5 rounded-2xl border border-slate-200 bg-white shadow-2xs hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  {/* Top Header: Student Info + Risk Score */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0 border ${
                          plan.avatarColor === 'red'
                            ? 'bg-red-50 text-red-600 border-red-200'
                            : plan.avatarColor === 'amber'
                            ? 'bg-amber-50 text-amber-700 border-amber-300'
                            : plan.avatarColor === 'blue'
                            ? 'bg-blue-50 text-blue-600 border-blue-200'
                            : 'bg-emerald-50 text-emerald-600 border-emerald-200'
                        }`}
                      >
                        {plan.initials}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm">
                            {plan.studentName}
                          </span>
                          <span className="bg-slate-100 text-slate-600 font-mono text-[10px] px-2 py-0.5 rounded border border-slate-200">
                            {plan.studentId}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {plan.major} • {plan.classYear}
                        </div>
                        <div className="text-[10px] text-slate-500 font-medium">
                          Advisor: {plan.advisorName}
                        </div>
                      </div>
                    </div>

                    {/* Risk Tag */}
                    <div className="text-right shrink-0">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                          plan.riskSeverity === 'Critical'
                            ? 'bg-red-100 text-red-700 border-red-200'
                            : plan.riskSeverity === 'Moderate'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        <span>
                          {plan.riskSeverity === 'Critical' && '🔴'}
                          {plan.riskSeverity === 'Moderate' && '🔵'}
                          {plan.riskSeverity === 'Resolved' && '🟢'}
                        </span>
                        <span>
                          {plan.isResolved ? 'Resolved' : `${plan.riskScore}% AI Risk`}
                        </span>
                      </span>
                      <div
                        className={`text-[9px] font-bold tracking-wider uppercase mt-1 ${
                          plan.riskSeverity === 'Critical'
                            ? 'text-red-600'
                            : plan.riskSeverity === 'Moderate'
                            ? 'text-blue-600'
                            : 'text-emerald-600'
                        }`}
                      >
                        {plan.riskLabel}
                      </div>
                    </div>
                  </div>

                  {/* Root Cause Diagnosis Badge */}
                  <div className="mt-3.5 flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Root-Cause Diagnosis:
                      </span>
                      <span
                        className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full border ${getRootCauseBadgeClass(
                          plan.rootCauseTag
                        )}`}
                      >
                        {plan.rootCauseTag}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenSimulator(plan)}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition cursor-pointer"
                    >
                      <Sliders className="w-3 h-3 text-blue-600" />
                      <span>What-If Simulator</span>
                    </button>
                  </div>

                  {/* 100-Mark Components Score Pill Breakdown */}
                  <div className="mt-3 grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-center bg-slate-100/70 p-2 rounded-xl border border-slate-200 text-[10px]">
                    <div className="p-1 bg-white rounded border border-slate-200">
                      <span className="block text-slate-400 font-semibold">Quiz</span>
                      <span className="font-bold text-slate-800">{plan.componentMarks.quiz}/15</span>
                    </div>
                    <div className="p-1 bg-white rounded border border-slate-200">
                      <span className="block text-slate-400 font-semibold">Asg</span>
                      <span className="font-bold text-slate-800">{plan.componentMarks.assignment}/5</span>
                    </div>
                    <div className="p-1 bg-white rounded border border-slate-200">
                      <span className="block text-slate-400 font-semibold">Mid</span>
                      <span className="font-bold text-slate-800">{plan.componentMarks.midterm}/25</span>
                    </div>
                    <div className="p-1 bg-white rounded border border-slate-200">
                      <span className="block text-slate-400 font-semibold">Attn</span>
                      <span className="font-bold text-slate-800">{plan.componentMarks.attendance}/7</span>
                    </div>
                    <div className="p-1 bg-white rounded border border-slate-200">
                      <span className="block text-slate-400 font-semibold">Pres</span>
                      <span className="font-bold text-slate-800">{plan.componentMarks.presentation}/8</span>
                    </div>
                    <div className="p-1 bg-white rounded border border-slate-200">
                      <span className="block text-slate-400 font-semibold">Final</span>
                      <span className="font-bold text-blue-600">{plan.componentMarks.final || 0}/40</span>
                    </div>
                  </div>

                  {/* Target Recovery Score Box */}
                  <div className="mt-3.5 p-3.5 rounded-xl border border-indigo-200 bg-gradient-to-r from-blue-50/60 to-indigo-50/70 text-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] font-bold text-indigo-900 uppercase flex items-center gap-1.5 tracking-wider">
                        <Target className="w-3.5 h-3.5 text-indigo-700 shrink-0" />
                        <span>Target Recovery Score (Final Exam /40)</span>
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border self-start sm:self-auto ${
                          plan.recoveryTarget.feasibility === 'ACHIEVABLE'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : plan.recoveryTarget.feasibility === 'CHALLENGING'
                            ? 'bg-amber-100 text-amber-800 border-amber-300'
                            : 'bg-red-100 text-red-800 border-red-300'
                        }`}
                      >
                        {plan.recoveryTarget.feasibility.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white/80 p-2.5 rounded-lg border border-indigo-100 mb-2">
                      <div>
                        <span className="text-[10px] text-slate-500 block font-medium">Safe Zone Target (75+)</span>
                        <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                          {plan.recoveryTarget.requiredFinalForSafe75 > 40 ? (
                            <span className="text-red-600">&gt; 40 / 40 (Exceeds Max)</span>
                          ) : (
                            <span className="text-indigo-700">{plan.recoveryTarget.requiredFinalForSafe75} / 40</span>
                          )}
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block font-medium">Pass Threshold Target (45+)</span>
                        <div className="text-sm font-extrabold text-emerald-700 mt-0.5">
                          {plan.recoveryTarget.requiredFinalForPass45} / 40
                        </div>
                      </div>
                    </div>

                    <p className="text-[11px] text-indigo-950 font-medium leading-relaxed">
                      {plan.recoveryTarget.recommendationSummary}
                    </p>
                  </div>

                  {/* Personalized Step-by-Step Priority Roadmap */}
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                        <span>Priority-Ranked Action Roadmap</span>
                      </span>
                      <span className="text-[10px] text-slate-400">Click status to cycle state</span>
                    </div>

                    {/* Group 1: Critical / Immediate (Next 7 Days) */}
                    {plan.roadmap.criticalImmediate.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold uppercase text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-200">
                          Critical / Immediate (Next 7 Days)
                        </span>
                        {plan.roadmap.criticalImmediate.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 hover:border-slate-300 transition"
                          >
                            <span className="text-[11px] text-slate-800 leading-tight">
                              {item.text}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleRoadmapItem(plan.id, 'criticalImmediate', item.id)
                              }
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 transition cursor-pointer ${
                                item.status === 'COMPLETED'
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : item.status === 'IN_PROGRESS'
                                  ? 'bg-blue-600 text-white border-blue-600'
                                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                              }`}
                            >
                              {item.status.replace('_', ' ')}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Group 2: Academic Recovery */}
                    {plan.roadmap.academicRecovery.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold uppercase text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          Academic Recovery Steps
                        </span>
                        {plan.roadmap.academicRecovery.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 hover:border-slate-300 transition"
                          >
                            <span className="text-[11px] text-slate-800 leading-tight">
                              {item.text}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleRoadmapItem(plan.id, 'academicRecovery', item.id)
                              }
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 transition cursor-pointer ${
                                item.status === 'COMPLETED'
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : item.status === 'IN_PROGRESS'
                                  ? 'bg-blue-600 text-white border-blue-600'
                                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                              }`}
                            >
                              {item.status.replace('_', ' ')}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Group 3: Habit & Study Routine */}
                    {plan.roadmap.habitRoutine.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          Habit &amp; Routine Optimization
                        </span>
                        {plan.roadmap.habitRoutine.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 hover:border-slate-300 transition"
                          >
                            <span className="text-[11px] text-slate-800 leading-tight">
                              {item.text}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleRoadmapItem(plan.id, 'habitRoutine', item.id)
                              }
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 transition cursor-pointer ${
                                item.status === 'COMPLETED'
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : item.status === 'IN_PROGRESS'
                                  ? 'bg-blue-600 text-white border-blue-600'
                                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                              }`}
                            >
                              {item.status.replace('_', ' ')}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Action Bar */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1.5">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        plan.isResolved ? 'bg-emerald-500' : 'bg-blue-500'
                      }`}
                    />
                    <span>{plan.statusFooterText}</span>
                  </span>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleOpenSimulator(plan)}
                      className="px-2.5 py-1 text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-1"
                    >
                      <Sliders className="w-3 h-3" />
                      <span>Simulate Score</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setToastMessage(`Dispatched intervention notice to advisor & ${plan.studentName}.`);
                        setTimeout(() => setToastMessage(null), 3000);
                      }}
                      className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-2xs flex items-center gap-1 cursor-pointer"
                    >
                      <Send className="w-3 h-3" />
                      <span>Dispatch Plan</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ======================================================== */}
      {/* 6. What-If Score Simulator Modal                         */}
      {/* ======================================================== */}
      {simulatorStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base">
                    What-If Recovery Simulator: {simulatorStudent.studentName}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Adjust target scores to see real-time risk tier transition and required final marks
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSimulatorStudent(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-5 text-xs">
              {/* Outcome Preview Card */}
              <div className="p-4 rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                    Simulated Total (100-Mark Scale)
                  </span>
                  <div className="text-3xl font-black text-slate-900 mt-0.5">
                    {simTotalScore} <span className="text-xs font-semibold text-slate-500">/ 100</span>
                  </div>
                  <span
                    className={`inline-block text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border mt-1 ${simRiskTier.color}`}
                  >
                    {simRiskTier.label}
                  </span>
                </div>

                <div className="text-right sm:border-l sm:border-blue-200 sm:pl-4 space-y-1">
                  <div className="text-[11px] text-slate-600">
                    Pre-Final Earned: <span className="font-bold text-slate-900">{simEarnedBeforeFinal}/60</span>
                  </div>
                  <div className="text-[11px] text-slate-600">
                    Needed for Pass (45+):{' '}
                    <span className="font-bold text-emerald-700">{simNeededForPass}/40</span>
                  </div>
                  <div className="text-[11px] text-slate-600">
                    Needed for Safe (75+):{' '}
                    <span
                      className={`font-bold ${
                        simNeededForSafe > 40 ? 'text-red-600' : 'text-blue-700'
                      }`}
                    >
                      {simNeededForSafe > 40 ? `${simNeededForSafe} (Exceeds 40)` : `${simNeededForSafe}/40`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Sliders Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Quiz Slider */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-slate-800">Quiz Score (0–15)</span>
                    <span className="text-blue-600 font-mono">{simQuiz} / 15</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="15"
                    step="0.5"
                    value={simQuiz}
                    onChange={(e) => setSimQuiz(parseFloat(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>0</span>
                    <span>7.5 (Mid)</span>
                    <span>15</span>
                  </div>
                </div>

                {/* Assignment Slider */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-slate-800">Assignment Score (0–5)</span>
                    <span className="text-blue-600 font-mono">{simAssignment} / 5</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="5"
                    step="0.5"
                    value={simAssignment}
                    onChange={(e) => setSimAssignment(parseFloat(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>0</span>
                    <span>2.5</span>
                    <span>5</span>
                  </div>
                </div>

                {/* Midterm Slider */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-slate-800">Midterm Exam (0–25)</span>
                    <span className="text-blue-600 font-mono">{simMidterm} / 25</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="25"
                    step="0.5"
                    value={simMidterm}
                    onChange={(e) => setSimMidterm(parseFloat(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>0</span>
                    <span>12.5</span>
                    <span>25</span>
                  </div>
                </div>

                {/* Attendance Slider */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-slate-800">Attendance Score (0–7)</span>
                    <span className="text-blue-600 font-mono">{simAttendance} / 7</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="7"
                    step="0.5"
                    value={simAttendance}
                    onChange={(e) => setSimAttendance(parseFloat(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>0</span>
                    <span>3.5 (Pass)</span>
                    <span>7</span>
                  </div>
                </div>

                {/* Presentation Slider */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-slate-800">Presentation Score (0–8)</span>
                    <span className="text-blue-600 font-mono">{simPresentation} / 8</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="8"
                    step="0.5"
                    value={simPresentation}
                    onChange={(e) => setSimPresentation(parseFloat(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>0</span>
                    <span>4.0</span>
                    <span>8</span>
                  </div>
                </div>

                {/* Final Exam Slider */}
                <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 space-y-1.5">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-indigo-950">Target Final Exam (0–40)</span>
                    <span className="text-indigo-700 font-mono font-black">{simFinal} / 40</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="40"
                    step="1"
                    value={simFinal}
                    onChange={(e) => setSimFinal(parseFloat(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>0</span>
                    <span>20.0</span>
                    <span>40</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setSimQuiz(simulatorStudent.componentMarks.quiz);
                  setSimAssignment(simulatorStudent.componentMarks.assignment);
                  setSimMidterm(simulatorStudent.componentMarks.midterm);
                  setSimFinal(simulatorStudent.componentMarks.final || 20);
                  setSimAttendance(simulatorStudent.componentMarks.attendance);
                  setSimPresentation(simulatorStudent.componentMarks.presentation);
                }}
                className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 font-medium cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to Actual</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSimulatorStudent(null);
                  setToastMessage('Simulation goals saved to student advisory notes.');
                  setTimeout(() => setToastMessage(null), 3000);
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
              >
                Save Simulation Target
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 7. Create Custom Intervention Modal                      */}
      {/* ======================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Plus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Create Custom Recovery Blueprint
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Pair algorithmic root causes with advisor intervention tasks
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePlanSubmit} className="py-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Target Student Name or ID
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. STU-98214 or Marcus Lawson"
                  value={customPlanStudent}
                  onChange={(e) => setCustomPlanStudent(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Primary Root-Cause Category
                </label>
                <select
                  value={customPlanRootCause}
                  onChange={(e) => setCustomPlanRootCause(e.target.value as RootCauseCategory)}
                  className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 bg-white"
                >
                  <option value="Academic Irregularity">Academic Irregularity (Low Attendance / Missed Labs)</option>
                  <option value="Exam & Conceptual Gap">Exam &amp; Conceptual Gap (Quiz / Midterm Deficit)</option>
                  <option value="High AI Dependency / Low Self-Study">High AI Dependency / Low Self-Study</option>
                  <option value="Presentation & Communication Gap">Presentation &amp; Communication Gap</option>
                  <option value="Balanced / No Dominant Deficit">Balanced / Standing Remediated</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Lead Academic Advisor
                </label>
                <select className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 bg-white">
                  <option>Dr. Aris Thorne (Chief Academic Advisor)</option>
                  <option>Sandra Phillips (Senior Advisor)</option>
                  <option>Michael Chen (Assistant Dean)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Immediate 7-Day Recovery Steps
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Define measurable 7-day objectives (e.g., Mandatory weekly attendance contract, 90m TA tutoring block, diagnostic re-sit)."
                  className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3.5 py-1.5 text-slate-600 hover:text-slate-800 font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-xs cursor-pointer"
                >
                  Deploy Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
