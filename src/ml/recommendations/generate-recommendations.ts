import {
  ACADEMIC_RULES,
  determineRiskLevel,
  diagnoseRootCauses,
  generateStructuredRoadmap,
  computeTotalMark,
  type StudentPerformanceFeatures,
} from './rules';
import { AcademicRuleEngine } from './rule-engine';
import type {
  PredictionResult,
  RecommendationItem,
  RiskLevel,
  RootCauseCategory,
  TargetRecoveryResult,
  ActionRoadmapPlan,
} from '../types';

export interface StudentAcademicPlan {
  studentCode: string;
  prediction: PredictionResult;
  riskLevel: RiskLevel;
  totalScore: number;
  rootCauseAnalysis: {
    primaryRootCause: RootCauseCategory;
    tags: RootCauseCategory[];
    rationale: string;
  };
  recoveryTarget: TargetRecoveryResult;
  roadmap: ActionRoadmapPlan;
  recommendations: RecommendationItem[];
  generatedAt: string;
}

export function generateRecommendations(
  student: StudentPerformanceFeatures,
  predictedClass: number,
  confidence: number
): StudentAcademicPlan {
  const riskLevel = determineRiskLevel(student);
  const totalScore = computeTotalMark(student);

  // 1. Root-Cause Analysis
  const rootCauseAnalysis = diagnoseRootCauses(student);

  // 2. Target Recovery Score Calculation
  const recoveryTarget = AcademicRuleEngine.calculateRecoveryTarget({
    quiz: student.quiz,
    assignment: student.assignment,
    midterm: student.midterm,
    final: student.final,
    attendance: student.attendance,
    presentation: student.presentation,
  });

  // 3. Priority-Ranked 3-Tier Roadmap
  const roadmap = generateStructuredRoadmap(student, {
    primary: rootCauseAnalysis.primary,
    tags: rootCauseAnalysis.tags,
  });

  // 4. Granular Rule-Triggered Action Items
  const recommendations: RecommendationItem[] = [];
  for (const rule of ACADEMIC_RULES) {
    if (rule.condition(student)) {
      recommendations.push(rule.getAction(student));
    }
  }

  if (recommendations.length === 0) {
    recommendations.push({
      id: `good-${student.studentCode}`,
      category: 'ACADEMIC',
      title: 'Academic Enrichment & Honors Pathway',
      description: 'Student demonstrates balanced study habits, excellent attendance, and high continuous assessment scores.',
      priority: 'LOW',
      rootCauseTag: 'Balanced Standing',
      roadmapGroup: 'ACADEMIC_RECOVERY',
      timeframe: 'Ongoing Term',
      status: 'COMPLETED',
      suggestedActions: [
        'Explore undergraduate research assistantships with faculty mentors',
        'Participate in advanced elective course offerings and honors track seminars',
      ],
    });
  }

  return {
    studentCode: student.studentCode,
    prediction: {
      studentId: student.studentCode,
      predictedClass,
      predictedLabel: student.predictedOutcome,
      riskLevel,
      confidence,
    },
    riskLevel,
    totalScore,
    rootCauseAnalysis: {
      primaryRootCause: rootCauseAnalysis.primary,
      tags: rootCauseAnalysis.tags,
      rationale: rootCauseAnalysis.rationale,
    },
    recoveryTarget,
    roadmap,
    recommendations,
    generatedAt: new Date().toISOString(),
  };
}
