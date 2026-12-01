import type { RecommendationItem, RiskLevel, RootCauseCategory, ActionRoadmapPlan } from '../types';

export interface StudentPerformanceFeatures {
  studentCode: string;
  quiz: number;          // 0–15 marks
  assignment: number;    // 0–5 marks
  midterm: number;       // 0–25 marks
  final: number;         // 0–40 marks
  attendance: number;    // 0–7 marks
  presentation: number;  // 0–8 marks
  predictedOutcome: 'PASS' | 'FAIL' | 'AT_RISK';
  // Behavioral & habit indicators
  selfStudyHours?: number;       // Daily self-study hours outside class (0.75, 1.5, 2.5, 3.5, 4.5+)
  weeklyStudyHours?: number;     // Weekly self-study hours
  revisionFrequency?: string;    // 'DAILY' | 'WEEKLY' | 'BEFORE_EXAMS_ONLY' | 'RARELY'
  aiDependency?: string;         // 'LOW' | 'MODERATE' | 'HIGH' | 'CANNOT_COMPLETE_WITHOUT_AI'
  preferredSupport?: string;     // 'PEER_TUTORING' | 'ADVISOR_MEETING' | 'PRACTICE_QUIZZES' | 'STUDY_PLAN'
  // Optional legacy fields for backward compatibility
  attendanceRate?: number;
  quizAverage?: number;
  midtermScore?: number;
  assignmentScore?: number;
  priorFailures?: number;
}

export function computeTotalMark(s: {
  quiz?: number;
  assignment?: number;
  midterm?: number;
  final?: number;
  attendance?: number;
  presentation?: number;
}): number {
  const quiz = s.quiz ?? 10;
  const assignment = s.assignment ?? 4;
  const midterm = s.midterm ?? 18;
  const final = s.final ?? 28;
  const attendance = s.attendance ?? 6;
  const presentation = s.presentation ?? 6;
  return Number((quiz + assignment + midterm + final + attendance + presentation).toFixed(2));
}

export function diagnoseRootCauses(s: StudentPerformanceFeatures): {
  primary: RootCauseCategory;
  tags: RootCauseCategory[];
  rationale: string;
} {
  const tags: RootCauseCategory[] = [];

  const isAcademicIrregularity = s.attendance < 3.5 || s.assignment < 2.5;
  const isExamConceptualGap = s.quiz < 7.0 || s.midterm < 11.0 || s.final < 18.0;
  const isPresentationGap = s.presentation < 4.0;

  const isHighAi =
    s.aiDependency === 'HIGH' ||
    s.aiDependency === 'ALWAYS' ||
    s.aiDependency === 'CANNOT_COMPLETE_WITHOUT_AI';
  const isLowStudy =
    (s.selfStudyHours !== undefined && s.selfStudyHours < 1.5) ||
    (s.weeklyStudyHours !== undefined && s.weeklyStudyHours < 10);

  const isAiDependencyDeficit = (isHighAi && (s.quiz < 8 || isLowStudy)) || (isLowStudy && s.quiz < 7);

  if (isAcademicIrregularity) tags.push('Academic Irregularity');
  if (isExamConceptualGap) tags.push('Exam & Conceptual Gap');
  if (isPresentationGap) tags.push('Presentation & Communication Gap');
  if (isAiDependencyDeficit) tags.push('High AI Dependency / Low Self-Study');

  if (tags.length === 0) {
    return {
      primary: 'Balanced Standing',
      tags: ['Balanced Standing'],
      rationale: 'Student maintains balanced study routines, healthy attendance, and strong assessment marks across all subjects.',
    };
  }

  // Hierarchy of primary root cause
  let primary: RootCauseCategory = tags[0];
  if (isAcademicIrregularity && s.attendance < 3.0) {
    primary = 'Academic Irregularity';
  } else if (isExamConceptualGap && (s.midterm < 11 || s.final < 18)) {
    primary = 'Exam & Conceptual Gap';
  } else if (isAiDependencyDeficit && isHighAi) {
    primary = 'High AI Dependency / Low Self-Study';
  }

  const rationaleParts: string[] = [];
  if (isAcademicIrregularity) {
    rationaleParts.push(`Low class attendance (${s.attendance.toFixed(1)}/7) or missed lab tasks (${s.assignment.toFixed(1)}/5)`);
  }
  if (isExamConceptualGap) {
    rationaleParts.push(`Critical test deficit in Midterm (${s.midterm.toFixed(1)}/25) or Quizzes (${s.quiz.toFixed(1)}/15)`);
  }
  if (isPresentationGap) {
    rationaleParts.push(`Presentation delivery below threshold (${s.presentation.toFixed(1)}/8)`);
  }
  if (isAiDependencyDeficit) {
    rationaleParts.push(`Heavy reliance on generative AI tools with low daily self-study (${s.selfStudyHours ?? 1} hrs/day)`);
  }

  return {
    primary,
    tags,
    rationale: rationaleParts.join('; '),
  };
}

export function generateStructuredRoadmap(
  s: StudentPerformanceFeatures,
  rootCauses: { primary: RootCauseCategory; tags: RootCauseCategory[] }
): ActionRoadmapPlan {
  const isHighRisk = s.attendance < 3.5 || s.midterm < 11 || s.final < 18 || computeTotalMark(s) < 60;

  // 1. CRITICAL / IMMEDIATE (Next 7 Days)
  const criticalItems: string[] = [];

  if (rootCauses.primary === 'Academic Irregularity') {
    criticalItems.push('Priority Focus: Address primary attendance and assignment submission deficits with course advisor');
  } else if (rootCauses.primary === 'Exam & Conceptual Gap') {
    criticalItems.push('Priority Focus: Attend targeted concept clinic for midterm/quiz prerequisite recovery');
  } else if (rootCauses.primary === 'High AI Dependency / Low Self-Study') {
    criticalItems.push('Priority Focus: Initiate AI-free independent problem-solving workshop block');
  } else if (rootCauses.primary === 'Presentation & Communication Gap') {
    criticalItems.push('Priority Focus: Schedule oral defense dry-run and presentation slide review');
  }

  if (s.attendance < 3.5) {
    criticalItems.push('Sign formal Bi-Weekly Attendance Regularization Contract with Academic Advisor');
    criticalItems.push('Audit missing unexcused lecture absences and submit medical/emergency justifications');
  }
  if (s.midterm < 11.0) {
    criticalItems.push('Schedule 1-on-1 Midterm exam review walkthrough during Instructor Office Hours');
  }
  if (s.assignment < 2.5) {
    criticalItems.push('Submit pending lab task revisions to teaching assistant for partial recovery credit');
  }
  if (criticalItems.length === 0) {
    criticalItems.push('Schedule preliminary semester progress check-in with assigned Department Advisor');
    criticalItems.push('Confirm registration and prerequisite standing for upcoming term courses');
  }

  // 2. ACADEMIC RECOVERY (Subject & Exam-specific steps)
  const recoveryItems: string[] = [];
  if (s.quiz < 7.0 || s.midterm < 11.0) {
    recoveryItems.push('Attend departmental peer tutoring sessions twice weekly for core algorithm problem walkthroughs');
    recoveryItems.push('Solve 3 sets of past semester midterm & final examination questions under timed conditions');
  }
  if (s.final < 18.0) {
    recoveryItems.push('Enroll in intensive 4-week Comprehensive Exam Review Bootcamp before final examination week');
  }
  if (s.presentation < 4.0) {
    recoveryItems.push('Conduct peer mock presentations with structured slide critique rubrics in lab sessions');
  }
  if (recoveryItems.length === 0) {
    recoveryItems.push('Engage in faculty undergraduate research initiatives or advanced honors elective modules');
    recoveryItems.push('Participate in peer study mentoring circles to reinforce advanced conceptual knowledge');
  }

  // 3. HABIT & STUDY ROUTINE (Personalized schedule & practice plan)
  const habitItems: string[] = [];
  const selfStudy = s.selfStudyHours ?? 1.5;
  if (selfStudy < 2.5) {
    habitItems.push(`Increase active daily self-study from ${selfStudy} hrs to target 3.0+ hrs using structured 25-minute Pomodoro sprints`);
  } else {
    habitItems.push('Maintain active 3.0+ hrs daily self-study routine outside regular scheduled classes');
  }

  if (s.aiDependency === 'HIGH' || s.aiDependency === 'CANNOT_COMPLETE_WITHOUT_AI' || s.aiDependency === 'ALWAYS') {
    habitItems.push('Attempt all problem sets independently for at least 30 minutes before utilizing AI tools for hints only');
    habitItems.push('Shift AI usage focus from direct code/solution generation to conceptual step-by-step explanations');
  }

  if (s.revisionFrequency === 'BEFORE_EXAMS_ONLY' || s.revisionFrequency === 'RARELY') {
    habitItems.push('Implement 24-48 hour spaced repetition review for lecture notes instead of pre-exam cramming');
  } else {
    habitItems.push('Review weekly synthesized lecture mind-maps every Friday to solidify foundational retention');
  }

  return {
    criticalImmediate: {
      group: 'CRITICAL_IMMEDIATE',
      title: 'Critical / Immediate Intervention',
      timeframe: 'Next 7 Days',
      badgeColor: isHighRisk ? 'bg-red-50 text-red-700 border-red-200' : 'bg-blue-50 text-blue-700 border-blue-200',
      actionItems: criticalItems,
    },
    academicRecovery: {
      group: 'ACADEMIC_RECOVERY',
      title: 'Targeted Academic Recovery',
      timeframe: 'Course-Specific Recovery',
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      actionItems: recoveryItems,
    },
    habitStudyRoutine: {
      group: 'HABIT_STUDY_ROUTINE',
      title: 'Habit & Daily Study Routine',
      timeframe: 'Daily / Weekly Practice',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      actionItems: habitItems,
    },
  };
}

export function determineRiskLevel(s: StudentPerformanceFeatures): RiskLevel {
  const total = computeTotalMark(s);

  if (total < 45 || s.attendance < 3.0 || s.final < 14) {
    return 'CRITICAL';
  }
  if (total < 60 || s.midterm < 11 || s.attendance < 3.5 || s.predictedOutcome === 'FAIL') {
    return 'HIGH';
  }
  if (total < 75 || s.predictedOutcome === 'AT_RISK') {
    return 'MEDIUM';
  }
  return 'LOW';
}

export const ACADEMIC_RULES = [
  {
    id: 'RULE_ATTENDANCE_DEFICIT',
    condition: (s: StudentPerformanceFeatures) => s.attendance < 3.5,
    getAction: (s: StudentPerformanceFeatures): RecommendationItem => ({
      id: `att-${s.studentCode}`,
      category: 'ATTENDANCE',
      title: 'Mandatory Attendance Counseling & Regularization',
      description: `Current attendance is ${s.attendance.toFixed(1)}/7 marks, violating the minimum academic engagement threshold (< 3.5/7).`,
      priority: s.attendance < 3.0 ? 'CRITICAL' : 'HIGH',
      rootCauseTag: 'Academic Irregularity',
      roadmapGroup: 'CRITICAL_IMMEDIATE',
      timeframe: 'Within 48 Hours',
      status: 'PENDING',
      suggestedActions: [
        'Schedule an immediate 1-on-1 meeting with the assigned Academic Advisor',
        'Submit official attendance regularisation documentation if emergency reasons apply',
        'Target 100% attendance in all remaining lecture & laboratory sessions',
      ],
    }),
  },
  {
    id: 'RULE_QUIZ_DEFICIT',
    condition: (s: StudentPerformanceFeatures) => s.quiz < 7.0,
    getAction: (s: StudentPerformanceFeatures): RecommendationItem => ({
      id: `quiz-${s.studentCode}`,
      category: 'ACADEMIC',
      title: 'Continuous Assessment & Quiz Recovery',
      description: `Formative quiz performance is ${s.quiz.toFixed(1)}/15 marks, indicating persistent weekly lecture retention gaps.`,
      priority: s.quiz < 5.0 ? 'HIGH' : 'MEDIUM',
      rootCauseTag: 'Exam & Conceptual Gap',
      roadmapGroup: 'ACADEMIC_RECOVERY',
      timeframe: 'Weekly Sessions',
      status: 'PENDING',
      suggestedActions: [
        'Review lecture summaries within 24 hours of class rather than cramming before exams',
        'Solve weekly practice self-quizzes on the learning portal prior to in-class assessments',
        'Attend peer-led tutoring sessions for algorithmic and quantitative problem-solving',
      ],
    }),
  },
  {
    id: 'RULE_ASSIGNMENT_DEFICIT',
    condition: (s: StudentPerformanceFeatures) => s.assignment < 2.5,
    getAction: (s: StudentPerformanceFeatures): RecommendationItem => ({
      id: `assign-${s.studentCode}`,
      category: 'STUDY_HABIT',
      title: 'Assignment Completion & Homework Clinic',
      description: `Assignment score is ${s.assignment.toFixed(1)}/5 marks, indicating missed homework deliverables or lab submissions.`,
      priority: 'MEDIUM',
      rootCauseTag: 'Academic Irregularity',
      roadmapGroup: 'HABIT_STUDY_ROUTINE',
      timeframe: 'Immediate',
      status: 'PENDING',
      suggestedActions: [
        'Adopt the Pomodoro technique for daily structured homework blocks',
        'Submit assignment drafts to teaching assistants during lab hours for preliminary feedback',
        'Participate in department study circles to tackle complex problem sets',
      ],
    }),
  },
  {
    id: 'RULE_MIDTERM_DEFICIT',
    condition: (s: StudentPerformanceFeatures) => s.midterm < 11.0,
    getAction: (s: StudentPerformanceFeatures): RecommendationItem => ({
      id: `midterm-${s.studentCode}`,
      category: 'ACADEMIC',
      title: 'Midterm Recovery & Remedial Tutoring',
      description: `Midterm examination score is ${s.midterm.toFixed(1)}/25 marks, placing the student at acute risk of semester failure.`,
      priority: 'CRITICAL',
      rootCauseTag: 'Exam & Conceptual Gap',
      roadmapGroup: 'ACADEMIC_RECOVERY',
      timeframe: 'Next 2 Weeks',
      status: 'PENDING',
      suggestedActions: [
        'Attend Departmental Peer Tutoring sessions twice weekly',
        'Review midterm examination answer key directly during Instructor office hours',
        'Complete all remedial diagnostic problem sets and mock re-test exercises',
      ],
    }),
  },
  {
    id: 'RULE_FINAL_DEFICIT',
    condition: (s: StudentPerformanceFeatures) => s.final < 18.0,
    getAction: (s: StudentPerformanceFeatures): RecommendationItem => ({
      id: `final-${s.studentCode}`,
      category: 'ACADEMIC',
      title: 'Final Exam Intensive Review Clinic',
      description: `Final exam projection is ${s.final.toFixed(1)}/40 marks (< 45%), requiring high-impact remediation.`,
      priority: 'CRITICAL',
      rootCauseTag: 'Exam & Conceptual Gap',
      roadmapGroup: 'ACADEMIC_RECOVERY',
      timeframe: 'Exam Prep Cycle',
      status: 'PENDING',
      suggestedActions: [
        'Participate in faculty-led comprehensive review bootcamps',
        'Practice with past semester exam papers under timed exam conditions',
        'Coordinate an intensive revision roadmap with the assigned academic advisor',
      ],
    }),
  },
  {
    id: 'RULE_PRESENTATION_DEFICIT',
    condition: (s: StudentPerformanceFeatures) => s.presentation < 4.0,
    getAction: (s: StudentPerformanceFeatures): RecommendationItem => ({
      id: `pres-${s.studentCode}`,
      category: 'INTERVENTION',
      title: 'Oral Presentation & Academic Communication Workshop',
      description: `Presentation score is ${s.presentation.toFixed(1)}/8 marks, reflecting deficiencies in verbal delivery and project defense.`,
      priority: 'MEDIUM',
      rootCauseTag: 'Presentation & Communication Gap',
      roadmapGroup: 'ACADEMIC_RECOVERY',
      timeframe: 'Next Presentation Cycle',
      status: 'PENDING',
      suggestedActions: [
        'Attend university public speaking and academic presentation workshops',
        'Conduct peer mock presentations with rubric-based feedback and slide reviews',
      ],
    }),
  },
  {
    id: 'RULE_AI_DEPENDENCY_DEFICIT',
    condition: (s: StudentPerformanceFeatures) =>
      s.aiDependency === 'HIGH' ||
      s.aiDependency === 'ALWAYS' ||
      s.aiDependency === 'CANNOT_COMPLETE_WITHOUT_AI' ||
      ((s.selfStudyHours ?? 2.5) < 1.5 && s.quiz < 8.0),
    getAction: (s: StudentPerformanceFeatures): RecommendationItem => ({
      id: `ai-${s.studentCode}`,
      category: 'STUDY_HABIT',
      title: 'AI Dependency Re-alignment & Independent Problem-Solving',
      description: 'Telemetry indicates heavy reliance on AI tools with low independent study hours (< 1.5 hrs/day), weakening exam retention.',
      priority: 'HIGH',
      rootCauseTag: 'High AI Dependency / Low Self-Study',
      roadmapGroup: 'HABIT_STUDY_ROUTINE',
      timeframe: 'Ongoing Daily',
      status: 'PENDING',
      suggestedActions: [
        'Engage in 30 minutes of independent paper-and-pencil problem solving prior to opening AI tools',
        'Shift AI prompting from asking for direct answers to conceptual Socratic questions and hints',
        'Increase daily self-study hours to at least 2.5 hours outside scheduled classes',
      ],
    }),
  },
];
