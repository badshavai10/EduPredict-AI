import 'dotenv/config';
import { prisma } from '../src/lib/prisma';
import type {
  RootCauseTag,
  RiskLevel,
  RecommendationType,
  RecommendationStatus,
  ModelAlgorithm,
  Role,
} from '../src/generated/prisma';

interface SeedStudentData {
  studentCode: string;
  department: string;
  currentSemester: number;
  cumulativeGpa: number;
  quiz: number;
  assignment: number;
  midterm: number;
  final: number;
  attendance: number;
  presentation: number;
  totalScore: number;
  attendanceRate: number;
  weeklyStudyHours: number;
  selfStudyHours: number;
  revisionFrequency: string;
  aiDependency: string;
  preferredSupport: string;
  primaryRootCause: RootCauseTag;
  currentRiskLevel: RiskLevel;
  recommendations: {
    title: string;
    description: string;
    category: RecommendationType;
    priority: string;
    status: RecommendationStatus;
    actionSteps: string[];
    expectedImpact: string;
    advisorNotes?: string;
  }[];
  recoveryTarget: {
    currentEarnedOutOf60: number;
    requiredFinalForSafe75: number;
    requiredFinalForPass45: number;
    feasibility: 'ACHIEVABLE' | 'CHALLENGING' | 'CRITICAL_INTERVENTION_NEEDED';
    recommendationSummary: string;
  };
}

const seedStudents: SeedStudentData[] = [
  // Student 1: Academic Irregularity (Attendance < 3.5, Assignment < 2.5)
  {
    studentCode: '261-33-435',
    department: 'Computer Science',
    currentSemester: 3,
    cumulativeGpa: 2.15,
    quiz: 6.5,
    assignment: 1.5,
    midterm: 12.0,
    final: 0.0,
    attendance: 2.8,
    presentation: 4.5,
    totalScore: 27.3,
    attendanceRate: 40.0,
    weeklyStudyHours: 5.0,
    selfStudyHours: 1.0,
    revisionFrequency: 'BEFORE_EXAMS_ONLY',
    aiDependency: 'LOW',
    preferredSupport: 'ADVISOR_MEETING',
    primaryRootCause: 'ACADEMIC_IRREGULARITY',
    currentRiskLevel: 'CRITICAL',
    recoveryTarget: {
      currentEarnedOutOf60: 27.3,
      requiredFinalForSafe75: 47.7,
      requiredFinalForPass45: 17.7,
      feasibility: 'CRITICAL_INTERVENTION_NEEDED',
      recommendationSummary:
        'Needs 17.7/40 in Final to Pass. Safe Zone (75+) requires 47.7/40 which exceeds the 40-mark maximum — requires assignment and lab re-sit intervention.',
    },
    recommendations: [
      {
        title: 'Mandatory Attendance Contract + Faculty Escalation Protocol',
        description:
          'Student attendance at 2.8/7 (40%) and 3 missed lab assignments trigger the Academic Irregularity protocol. Bi-weekly attendance contract required.',
        category: 'ATTENDANCE_INTERVENTION',
        priority: 'CRITICAL',
        status: 'IN_PROGRESS',
        actionSteps: [
          'Attend mandatory intake session with Academic Dean within 48 hours',
          'Sign biometric attendance contract for all upcoming laboratory lectures',
          'Score at least 22/40 in Final Exam through targeted chapter revision modules',
          'Submit 2 backlogged programming lab assignments for partial credit recovery',
          'Establish consistent 2.5 hours/day study schedule in the campus library',
        ],
        expectedImpact: '+18% attendance uplift and pass threshold satisfaction.',
        advisorNotes: 'Student agreed to 8:30 AM check-ins starting Monday.',
      },
    ],
  },

  // Student 2: High AI Dependency / Low Self-Study
  {
    studentCode: '241-35-557',
    department: 'Computer Science',
    currentSemester: 1,
    cumulativeGpa: 2.30,
    quiz: 5.0,
    assignment: 4.5,
    midterm: 8.5,
    final: 0.0,
    attendance: 5.5,
    presentation: 5.0,
    totalScore: 28.5,
    attendanceRate: 78.5,
    weeklyStudyHours: 4.0,
    selfStudyHours: 0.75,
    revisionFrequency: 'RARELY',
    aiDependency: 'CANNOT_COMPLETE_WITHOUT_AI',
    preferredSupport: 'PEER_TUTORING',
    primaryRootCause: 'HIGH_AI_LOW_STUDY',
    currentRiskLevel: 'CRITICAL',
    recoveryTarget: {
      currentEarnedOutOf60: 28.5,
      requiredFinalForSafe75: 46.5,
      requiredFinalForPass45: 16.5,
      feasibility: 'CRITICAL_INTERVENTION_NEEDED',
      recommendationSummary:
        'Needs 16.5/40 in Final to Pass. Safe Zone requires 46.5/40 (exceeds max 40) — student must participate in remedial mid-term score re-evaluation.',
    },
    recommendations: [
      {
        title: 'AI-Free Supervised Coding Labs & Active Recall Program',
        description:
          'Severe AI reliance detected. Student passes take-home assignments via AI but fails in-person midterm (8.5/25) and quizzes (5.0/15).',
        category: 'STUDY_HABIT_ADJUSTMENT',
        priority: 'CRITICAL',
        status: 'PENDING',
        actionSteps: [
          'Complete closed-book manual diagnostic test in Computer Science Lab 4',
          'Disable AI code completion tools during supervised problem-solving blocks',
          'Target 25+/40 in Final Exam through handwritten code walkthroughs and diagrams',
          'Retake mid-term core concepts quiz under advisor supervision',
          'Daily 2 hours active-recall self-study with pen & paper before opening IDE',
        ],
        expectedImpact: 'Restores core algorithmic problem solving and closed-book exam capability.',
        advisorNotes: 'Intake scheduled with Sandra Phillips.',
      },
    ],
  },

  // Student 3: Exam & Conceptual Gap (Midterm < 11, Quiz < 7)
  {
    studentCode: '242-33-536',
    department: 'Electrical Engineering',
    currentSemester: 5,
    cumulativeGpa: 2.65,
    quiz: 5.5,
    assignment: 4.0,
    midterm: 10.0,
    final: 0.0,
    attendance: 6.0,
    presentation: 6.0,
    totalScore: 31.5,
    attendanceRate: 85.0,
    weeklyStudyHours: 12.0,
    selfStudyHours: 2.0,
    revisionFrequency: 'WEEKLY',
    aiDependency: 'MODERATE',
    preferredSupport: 'PEER_TUTORING',
    primaryRootCause: 'EXAM_CONCEPTUAL_GAP',
    currentRiskLevel: 'HIGH',
    recoveryTarget: {
      currentEarnedOutOf60: 31.5,
      requiredFinalForSafe75: 43.5,
      requiredFinalForPass45: 13.5,
      feasibility: 'CRITICAL_INTERVENTION_NEEDED',
      recommendationSummary:
        'Needs 13.5/40 in Final to Pass (Achievable). Safe Zone requires 43.5/40 — tutoring intervention needed to maximize Final Exam score to at least 32/40.',
    },
    recommendations: [
      {
        title: 'Supplemental Peer Tutoring + TA Sasha Borisov Mentorship',
        description:
          'High physical attendance (6.0/7) but severe conceptual breakdown on circuit analysis tests (Midterm 10/25). Prerequisite derivations support needed.',
        category: 'TUTORING_REFERRAL',
        priority: 'HIGH',
        status: 'IN_PROGRESS',
        actionSteps: [
          'Pair with senior TA tutor for 90-minute weekly circuits analysis sessions',
          'Review midterm exam script with instructor to pinpoint analytical errors',
          'Complete 4 targeted mock exams on AC Circuit Theorems with step-by-step scoring',
          'Target 30+/40 in Final Exam to secure safe B-grade academic standing',
          'Implement 4x weekly Pomodoro study blocks (45m study / 10m review)',
        ],
        expectedImpact: '+12.5 point gain on analytical circuit theorem questions.',
        advisorNotes: 'First 2 tutoring touchpoints completed with positive feedback.',
      },
    ],
  },

  // Student 4: Presentation & Communication Gap (Presentation < 4/8)
  {
    studentCode: '243-34-601',
    department: 'Software Engineering',
    currentSemester: 6,
    cumulativeGpa: 3.10,
    quiz: 11.5,
    assignment: 4.0,
    midterm: 18.0,
    final: 0.0,
    attendance: 6.2,
    presentation: 2.5,
    totalScore: 42.2,
    attendanceRate: 88.5,
    weeklyStudyHours: 16.0,
    selfStudyHours: 3.0,
    revisionFrequency: 'WEEKLY',
    aiDependency: 'LOW',
    preferredSupport: 'PRACTICE_QUIZZES',
    primaryRootCause: 'PRESENTATION_COMMUNICATION_GAP',
    currentRiskLevel: 'MEDIUM',
    recoveryTarget: {
      currentEarnedOutOf60: 42.2,
      requiredFinalForSafe75: 32.8,
      requiredFinalForPass45: 2.8,
      feasibility: 'ACHIEVABLE',
      recommendationSummary:
        'Needs 2.8/40 in Final to Pass. Needs 32.8/40 in Final to reach Safe Zone (75+), which is well within achievable reach with presentation remediation.',
    },
    recommendations: [
      {
        title: 'Technical Presentation Coaching & Video Re-submission Option',
        description:
          'Excellent written exam competence (18/25 Midterm, 11.5/15 Quiz) but stage anxiety caused low 2.5/8 presentation score.',
        category: 'ACADEMIC_RECOVERY',
        priority: 'HIGH',
        status: 'IN_PROGRESS',
        actionSteps: [
          'Attend 45-minute vocal coaching and slide structuring session at campus Speech Lab',
          'Record and submit 10-minute technical walkthrough video for grade reassessment',
          'Achieve 33+/40 on the comprehensive written Final Exam',
          'Participate in bi-weekly peer presentation practice rounds',
        ],
        expectedImpact: 'Expected presentation score uplift from 2.5/8 to 6.5/8.',
        advisorNotes: 'Video submission deadline extended to Friday.',
      },
    ],
  },

  // Student 5: Balanced Standing (Dean's List / Resolved Case)
  {
    studentCode: '244-31-702',
    department: 'Computer Science',
    currentSemester: 4,
    cumulativeGpa: 3.82,
    quiz: 14.0,
    assignment: 4.8,
    midterm: 23.5,
    final: 36.5,
    attendance: 6.8,
    presentation: 7.5,
    totalScore: 93.1,
    attendanceRate: 97.0,
    weeklyStudyHours: 22.0,
    selfStudyHours: 3.5,
    revisionFrequency: 'DAILY',
    aiDependency: 'LOW',
    preferredSupport: 'STUDY_PLAN',
    primaryRootCause: 'BALANCED_STANDING',
    currentRiskLevel: 'LOW',
    recoveryTarget: {
      currentEarnedOutOf60: 56.6,
      requiredFinalForSafe75: 0.0,
      requiredFinalForPass45: 0.0,
      feasibility: 'ACHIEVABLE',
      recommendationSummary:
        'Safe Zone achieved (93.1/100). Outstanding academic consistency across all 6 grading components.',
    },
    recommendations: [
      {
        title: 'Undergraduate Research Fellowship & Peer Mentor Referral',
        description:
          'High achieving profile with exemplary time management. Recommended for departmental honors thesis track and peer tutoring leadership.',
        category: 'RESOURCE_RECOMMENDATION',
        priority: 'LOW',
        status: 'COMPLETED',
        actionSteps: [
          'Submit application for ACM Student Research Competition',
          'Enroll as senior peer tutor for freshman algorithms cohort',
        ],
        expectedImpact: 'Honors designation upon graduation.',
        advisorNotes: 'Accepted peer tutor referral.',
      },
    ],
  },
];

async function main() {
  console.log('--- Seeding EduPredict AI Database with Root-Cause Profiles ---');

  try {
    // Test database connection
    await prisma.$connect();
    console.log('✓ Successfully connected to PostgreSQL via Prisma v7 adapter.');

    for (const data of seedStudents) {
      console.log(`\nUpserting student ${data.studentCode} [Root Cause: ${data.primaryRootCause}]...`);

      const student = await prisma.student.upsert({
        where: { studentCode: data.studentCode },
        update: {
          department: data.department,
          currentSemester: data.currentSemester,
          cumulativeGpa: data.cumulativeGpa,
          quiz: data.quiz,
          assignment: data.assignment,
          midterm: data.midterm,
          final: data.final,
          attendance: data.attendance,
          presentation: data.presentation,
          totalScore: data.totalScore,
          attendanceRate: data.attendanceRate,
          weeklyStudyHours: data.weeklyStudyHours,
          selfStudyHours: data.selfStudyHours,
          revisionFrequency: data.revisionFrequency,
          aiDependency: data.aiDependency,
          preferredSupport: data.preferredSupport,
          primaryRootCause: data.primaryRootCause,
          currentRiskLevel: data.currentRiskLevel,
        },
        create: {
          studentCode: data.studentCode,
          department: data.department,
          currentSemester: data.currentSemester,
          cumulativeGpa: data.cumulativeGpa,
          quiz: data.quiz,
          assignment: data.assignment,
          midterm: data.midterm,
          final: data.final,
          attendance: data.attendance,
          presentation: data.presentation,
          totalScore: data.totalScore,
          attendanceRate: data.attendanceRate,
          weeklyStudyHours: data.weeklyStudyHours,
          selfStudyHours: data.selfStudyHours,
          revisionFrequency: data.revisionFrequency,
          aiDependency: data.aiDependency,
          preferredSupport: data.preferredSupport,
          primaryRootCause: data.primaryRootCause,
          currentRiskLevel: data.currentRiskLevel,
        },
      });

      // Create Prediction record with Target Recovery Score
      const prediction = await prisma.prediction.create({
        data: {
          studentId: student.id,
          algorithm: 'RANDOM_FOREST' as ModelAlgorithm,
          predictedRisk: data.currentRiskLevel,
          riskProbability:
            data.currentRiskLevel === 'CRITICAL'
              ? 0.92
              : data.currentRiskLevel === 'HIGH'
              ? 0.74
              : data.currentRiskLevel === 'MEDIUM'
              ? 0.48
              : 0.08,
          confidenceScore: 0.94,
          recoveryTarget: data.recoveryTarget as any,
          modelVersion: 'v2.4-100mark-rootcause',
        },
      });

      // Clear previous recommendations and insert updated ones
      await prisma.recommendation.deleteMany({
        where: { studentId: student.id },
      });

      for (const rec of data.recommendations) {
        await prisma.recommendation.create({
          data: {
            studentId: student.id,
            predictionId: prediction.id,
            title: rec.title,
            description: rec.description,
            category: rec.category,
            priority: rec.priority,
            status: rec.status,
            actionSteps: rec.actionSteps as any,
            expectedImpact: rec.expectedImpact,
            advisorNotes: rec.advisorNotes,
          },
        });
      }

      console.log(`  ✓ Student ${student.studentCode} seeded with ${data.recommendations.length} recommendation roadmap(s).`);
    }

    // Seed Demo Users for Role-Based Portals (CHAIRMAN, ADVISOR, FACULTY, STUDENT)
    console.log('\n--- Seeding Role-Based Demo User Accounts ---');
    const studentTanvir = await prisma.student.findUnique({
      where: { studentCode: '261-33-435' },
    });

    const demoUsers = [
      {
        email: 'chairman@edupredict.ai',
        name: 'Prof. Julian Ross',
        role: 'CHAIRMAN' as Role,
        studentId: null,
      },
      {
        email: 'advisor@edupredict.ai',
        name: 'Dr. Aris Thorne',
        role: 'ADVISOR' as Role,
        studentId: null,
      },
      {
        email: 'faculty@edupredict.ai',
        name: 'Dr. Elena Vance',
        role: 'FACULTY' as Role,
        studentId: null,
      },
      {
        email: 'student@edupredict.ai',
        name: 'Tanvir Ahmed',
        role: 'STUDENT' as Role,
        studentId: studentTanvir ? studentTanvir.id : null,
      },
    ];

    for (const u of demoUsers) {
      await prisma.user.upsert({
        where: { email: u.email },
        update: {
          name: u.name,
          role: u.role,
          studentId: u.studentId,
        },
        create: {
          email: u.email,
          name: u.name,
          role: u.role,
          studentId: u.studentId,
        },
      });
      console.log(`  ✓ Demo User [${u.role}] ${u.name} (${u.email}) seeded.`);
    }

    console.log('\n============================================================');
    console.log('✓ Seeding completed successfully!');
    console.log('All 5 root-cause student profiles with 100-mark components & target recovery plans are ready.');
    console.log('Role-based demo users (STUDENT, ADVISOR, CHAIRMAN, FACULTY) configured.');
    console.log('============================================================\n');
  } catch (error: any) {
    console.warn('\n⚠️ Database connection note during seed:');
    console.warn(error?.message || error);
    console.warn(
      '\nℹ️ Note: If local PostgreSQL is not currently running or DATABASE_URL is not yet applied via `pnpm exec prisma db push`, the application will use its built-in calibrated local cohort & Supabase fallback.'
    );
  } finally {
    await prisma.$disconnect().catch(() => {});
  }
}

main();
