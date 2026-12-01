import type {
  RecommendationItem,
  RiskLevel,
  RootCauseCategory,
  TargetRecoveryResult,
  ActionRoadmapPlan,
} from '../types';
import {
  diagnoseRootCauses,
  generateStructuredRoadmap,
  computeTotalMark,
  ACADEMIC_RULES,
  type StudentPerformanceFeatures,
} from './rules';

export type StudentAcademicFeatures = StudentPerformanceFeatures;

export class AcademicRuleEngine {
  public static calculateTotalMarks(student: Partial<StudentPerformanceFeatures>): number {
    return computeTotalMark(student);
  }

  public static evaluateInterventions(student: StudentPerformanceFeatures): RecommendationItem[] {
    return ACADEMIC_RULES.filter((rule) => rule.condition(student)).map((rule) =>
      rule.getAction(student)
    );
  }

  public static diagnoseRootCauses(student: StudentPerformanceFeatures): {
    primary: RootCauseCategory;
    tags: RootCauseCategory[];
    rationale: string;
  } {
    return diagnoseRootCauses(student);
  }

  public static calculateRecoveryTarget(student: {
    quiz: number;
    assignment: number;
    midterm: number;
    attendance: number;
    presentation: number;
    final?: number;
  }): TargetRecoveryResult {
    // Current marks earned across the 5 continuous/midterm components (out of 60)
    const currentEarned = Number(
      (
        student.quiz +
        student.assignment +
        student.midterm +
        student.attendance +
        student.presentation
      ).toFixed(2)
    );

    const targetPassScore = 45.0; // Pass Threshold
    const targetSafeScore = 75.0; // Safe Zone Threshold

    // Required Final Exam score (out of 40)
    const rawForPass = targetPassScore - currentEarned;
    const rawForSafe = targetSafeScore - currentEarned;

    const requiredFinalForPass = Number(Math.max(0, rawForPass).toFixed(1));
    const requiredFinalForSafe = Number(Math.max(0, rawForSafe).toFixed(1));

    const maxPossibleTotal = Number((currentEarned + 40.0).toFixed(1));

    let feasibility: 'ACHIEVABLE' | 'CHALLENGING' | 'CRITICAL_INTERVENTION_NEEDED';
    let feasibilityMessage: string;

    if (requiredFinalForSafe <= 34.0) {
      feasibility = 'ACHIEVABLE';
      feasibilityMessage = `Target Safe Zone (75+) is fully achievable requiring ${requiredFinalForSafe}/40 (${Math.round((requiredFinalForSafe / 40) * 100)}%) in the Final Exam.`;
    } else if (requiredFinalForSafe <= 40.0) {
      feasibility = 'CHALLENGING';
      feasibilityMessage = `Reaching Safe Zone (75+) requires an aggressive ${requiredFinalForSafe}/40 (${Math.round((requiredFinalForSafe / 40) * 100)}%) in the Final Exam. Pass threshold (45+) requires ${requiredFinalForPass}/40.`;
    } else {
      feasibility = 'CRITICAL_INTERVENTION_NEEDED';
      feasibilityMessage = `Maximum possible score is ${maxPossibleTotal}/100. Even with 40/40 in the Final Exam, Safe Zone (75+) cannot be reached without makeup assignments or retaking earlier components.`;
    }

    return {
      currentEarned,
      currentEarnedOutOf60: currentEarned,
      targetPassScore,
      targetSafeScore,
      requiredFinalForPass,
      requiredFinalForPass45: requiredFinalForPass,
      requiredFinalForSafe,
      requiredFinalForSafe75: requiredFinalForSafe,
      feasibility,
      feasibilityMessage,
      recommendationSummary: feasibilityMessage,
      maxPossibleTotal,
    };
  }

  public static generateRoadmap(
    student: StudentPerformanceFeatures,
    rootCauses: { primary: RootCauseCategory; tags: RootCauseCategory[] }
  ): ActionRoadmapPlan {
    return generateStructuredRoadmap(student, rootCauses);
  }

  public static determineRiskLevel(student: StudentPerformanceFeatures): RiskLevel {
    const total = computeTotalMark(student);

    if (total < 45 || student.attendance < 3.0 || student.final < 14.0) {
      return 'CRITICAL';
    }
    if (total < 60 || student.midterm < 11.0 || student.attendance < 3.5 || student.predictedOutcome === 'FAIL') {
      return 'HIGH';
    }
    if (total < 75 || student.predictedOutcome === 'AT_RISK') {
      return 'MEDIUM';
    }
    return 'LOW';
  }
}
