import { generateRecommendations, type StudentAcademicPlan } from './recommendations/generate-recommendations';
import { computeTotalMark, type StudentPerformanceFeatures } from './recommendations/rules';
import type { IEduPredictModel } from './types';
import type { StandardScaler } from './preprocessing/scaling';

export function predictStudentPerformance(
  model: IEduPredictModel,
  scaler: StandardScaler,
  student: Omit<StudentPerformanceFeatures, 'predictedOutcome'>,
  predictionMode: 'EARLY_MID_SEMESTER' | 'FULL_SEMESTER' = 'FULL_SEMESTER'
): StudentAcademicPlan {
  const isEarly = predictionMode === 'EARLY_MID_SEMESTER';
  const quiz = student.quiz ?? 10;
  const assignment = student.assignment ?? 4;
  const midterm = student.midterm ?? 18;
  const final = isEarly ? 0 : (student.final ?? 28);
  const attendance = student.attendance ?? 6;
  const presentation = student.presentation ?? 6;

  // In early mid-semester mode, project final based on pre-final ratio for ML scaling
  const earnedOutOf60 = quiz + assignment + midterm + attendance + presentation;
  const projectedFinal = isEarly ? Math.min(40, (earnedOutOf60 / 60) * 40) : final;

  const rawFeatures = [
    [quiz, assignment, midterm, projectedFinal, attendance, presentation],
  ];

  const scaled = scaler.transform(rawFeatures);
  const prediction = model.predict(scaled)[0];

  const total = isEarly
    ? Number(((earnedOutOf60 / 60) * 100).toFixed(2))
    : computeTotalMark({
        quiz,
        assignment,
        midterm,
        final,
        attendance,
        presentation,
      });

  // Strict 100-mark risk categorization thresholds:
  // Low Risk (Good): Total >= 75
  // Moderate Risk (Average): Total 60 to 74
  // High Risk (At-Risk): Total 45 to 59
  // Critical Risk: Total < 45
  let outcome: 'PASS' | 'FAIL' | 'AT_RISK';
  let confidence: number;

  if (total < 45 || attendance < 3.0 || (!isEarly && final < 14)) {
    outcome = 'FAIL';
    confidence = 0.96;
  } else if (total < 60 || midterm < 11 || attendance < 3.5) {
    outcome = 'FAIL';
    confidence = 0.88;
  } else if (total < 75) {
    outcome = 'AT_RISK';
    confidence = 0.85;
  } else {
    outcome = 'PASS';
    confidence = 0.95;
  }

  const fullStudent: StudentPerformanceFeatures = {
    ...student,
    quiz,
    assignment,
    midterm,
    final,
    attendance,
    presentation,
    predictedOutcome: outcome,
  };

  return generateRecommendations(fullStudent, prediction, confidence);
}
