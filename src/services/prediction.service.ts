import { generateRecommendations } from '@/ml/recommendations/generate-recommendations';
import type { PredictionInput } from '@/validations/prediction.schema';
import type { FeatureContributionItem } from '@/ml/types';

export class PredictionService {
  public static async executePrediction(input: PredictionInput) {
    const isEarlyMode = input.predictionMode === 'EARLY_MID_SEMESTER';

    // Resolve component scores with fallbacks
    const quiz =
      input.quiz !== undefined
        ? input.quiz
        : (input.quizAverage ?? 70) * 0.15;
    const assignment =
      input.assignment !== undefined
        ? input.assignment
        : (input.assignmentScore ?? 75) * 0.05;
    const midterm =
      input.midterm !== undefined
        ? input.midterm
        : (input.midtermScore ?? 65) * 0.25;
    const attendance =
      input.attendance !== undefined
        ? input.attendance
        : (input.attendanceRate ?? 80) * 0.07;
    const presentation =
      input.presentation !== undefined ? input.presentation : 5.5;

    // Final is 0 / pending in Early Mid-Semester Mode
    const final = isEarlyMode
      ? 0
      : input.final !== undefined
      ? input.final
      : 26.0;

    // Earned marks across the 5 pre-final components (out of 60)
    const earnedOutOf60 = Number(
      (quiz + assignment + midterm + attendance + presentation).toFixed(2)
    );

    // Projected total out of 100 for early mode vs actual sum for full semester
    const projectedTotal100 = Number(((earnedOutOf60 / 60) * 100).toFixed(2));
    const totalScore = isEarlyMode
      ? projectedTotal100
      : Number(
          (quiz + assignment + midterm + final + attendance + presentation).toFixed(2)
        );

    let outcome: 'PASS' | 'FAIL' | 'AT_RISK';
    let predictedClass: number;
    let confidence: number;

    // Strict 100-mark risk categorization thresholds:
    // Low Risk (Good): Total >= 75
    // Moderate Risk (Average): Total 60 to 74
    // High Risk (At-Risk): Total 45 to 59
    // Critical Risk: Total < 45
    if (totalScore < 45 || attendance < 3.0 || (!isEarlyMode && final < 14)) {
      outcome = 'FAIL';
      predictedClass = 0;
      confidence = 0.96;
    } else if (totalScore < 60 || midterm < 11 || attendance < 3.5) {
      outcome = 'FAIL';
      predictedClass = 0;
      confidence = 0.88;
    } else if (totalScore < 75) {
      outcome = 'AT_RISK';
      predictedClass = 0;
      confidence = 0.85;
    } else {
      outcome = 'PASS';
      predictedClass = 1;
      confidence = 0.95;
    }

    // -------------------------------------------------------------
    // Explainable AI (XAI): Compute Per-Prediction Feature Contributions
    // -------------------------------------------------------------
    const featureContributions: FeatureContributionItem[] = [
      {
        feature: 'midterm',
        name: 'Mid-term Examination',
        score: midterm,
        maxScore: 25,
        percentage: Number(((midterm / 25) * 100).toFixed(1)),
        weight: 31.5,
        impact: midterm >= 15.0 ? 'POSITIVE' : 'NEGATIVE',
        description:
          midterm >= 15.0
            ? 'Mid-term score shows solid comprehension of core analytical concepts.'
            : 'Mid-term deficit (< 15/25) is the primary driver of academic failure risk.',
      },
      {
        feature: 'quiz',
        name: 'Formative Quizzes',
        score: quiz,
        maxScore: 15,
        percentage: Number(((quiz / 15) * 100).toFixed(1)),
        weight: 22.4,
        impact: quiz >= 9.0 ? 'POSITIVE' : 'NEGATIVE',
        description:
          quiz >= 9.0
            ? 'Continuous weekly quiz performance demonstrates regular lecture mastery.'
            : 'Quiz scores (< 9/15) indicate weak weekly retention and pre-exam cramming.',
      },
      {
        feature: 'attendance',
        name: 'Class Attendance & Presence',
        score: attendance,
        maxScore: 7,
        percentage: Number(((attendance / 7) * 100).toFixed(1)),
        weight: 18.2,
        impact: attendance >= 4.5 ? 'POSITIVE' : 'NEGATIVE',
        description:
          attendance >= 4.5
            ? 'Consistent classroom participation strongly correlates with retention.'
            : 'Low attendance (< 4.5/7) severely dampens prerequisite concept continuity.',
      },
      {
        feature: isEarlyMode ? 'projected_final' : 'final',
        name: isEarlyMode ? 'Early Velocity Projection' : 'Final Examination',
        score: isEarlyMode ? Number(((earnedOutOf60 / 60) * 40).toFixed(1)) : final,
        maxScore: 40,
        percentage: isEarlyMode
          ? Number(((earnedOutOf60 / 60) * 100).toFixed(1))
          : Number(((final / 40) * 100).toFixed(1)),
        weight: 12.8,
        impact:
          (isEarlyMode ? (earnedOutOf60 / 60) * 40 : final) >= 24.0
            ? 'POSITIVE'
            : 'NEGATIVE',
        description: isEarlyMode
          ? 'Projected pacing based on continuous assessments indicates final exam readiness.'
          : final >= 24.0
          ? 'Final exam performance satisfied terminal learning objectives.'
          : 'Final exam score (< 24/40) falls below required course mastery thresholds.',
      },
      {
        feature: 'assignment',
        name: 'Lab & Homework Deliverables',
        score: assignment,
        maxScore: 5,
        percentage: Number(((assignment / 5) * 100).toFixed(1)),
        weight: 8.6,
        impact: assignment >= 3.5 ? 'POSITIVE' : 'NEGATIVE',
        description:
          assignment >= 3.5
            ? 'Timely and complete homework and lab problem set turn-ins.'
            : 'Missing or deficient lab homework submissions lowering continuous score.',
      },
      {
        feature: 'presentation',
        name: 'Project Presentation & Defense',
        score: presentation,
        maxScore: 8,
        percentage: Number(((presentation / 8) * 100).toFixed(1)),
        weight: 6.5,
        impact: presentation >= 5.0 ? 'POSITIVE' : 'NEGATIVE',
        description:
          presentation >= 5.0
            ? 'Strong technical communication, oral delivery, and presentation structure.'
            : 'Deficiencies in oral presentation defense or stage articulation.',
      },
    ];

    const plan = generateRecommendations(
      {
        studentCode: input.studentCode,
        quiz,
        assignment,
        midterm,
        final,
        attendance,
        presentation,
        selfStudyHours: input.selfStudyHours ?? 2.0,
        revisionFrequency: input.revisionFrequency ?? 'WEEKLY',
        aiDependency: input.aiDependency ?? 'MODERATE',
        preferredSupport: input.preferredSupport ?? 'PEER_TUTORING',
        attendanceRate: input.attendanceRate ?? (attendance / 7) * 100,
        weeklyStudyHours: input.weeklyStudyHours ?? 14,
        quizAverage: input.quizAverage ?? (quiz / 15) * 100,
        midtermScore: input.midtermScore ?? (midterm / 25) * 100,
        assignmentScore: input.assignmentScore ?? (assignment / 5) * 100,
        priorFailures: input.priorFailures ?? 0,
        predictedOutcome: outcome,
      },
      predictedClass,
      confidence
    );

    return {
      ...plan,
      prediction: {
        ...plan.prediction,
        featureContributions,
      },
      targetRecovery: plan.recoveryTarget,
      predictionMode: input.predictionMode ?? 'FULL_SEMESTER',
      isEarlyMode,
      earnedOutOf60,
      projectedTotal100,
      totalScore,
      featureContributions,
      componentScores: {
        quiz,
        assignment,
        midterm,
        final,
        attendance,
        presentation,
      },
    };
  }
}
