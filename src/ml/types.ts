/**
 * EduPredict AI — Core Machine Learning Type Definitions
 */

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type AcademicOutcome = 'EXCELLENT' | 'GOOD' | 'SATISFACTORY' | 'AT_RISK' | 'FAIL';

export type AlgorithmType =
  | 'LOGISTIC_REGRESSION'
  | 'DECISION_TREE'
  | 'RANDOM_FOREST'
  | 'KNN'
  | 'SVM';

export type RootCauseCategory =
  | 'Academic Irregularity'
  | 'Exam & Conceptual Gap'
  | 'Presentation & Communication Gap'
  | 'High AI Dependency / Low Self-Study'
  | 'Balanced Standing'
  | 'Balanced / No Dominant Deficit';

export interface Dataset {
  headers: string[];
  features: number[][];
  labels: number[];
  featureNames: string[];
  targetName: string;
}

export interface TrainTestSplitResult {
  trainFeatures: number[][];
  trainLabels: number[];
  testFeatures: number[][];
  testLabels: number[];
}

export interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  confusionMatrix: number[][];
  sampleCount: number;
}

export interface TargetRecoveryResult {
  currentEarned: number; // Out of 60 marks (quiz 15 + assignment 5 + midterm 25 + attendance 7 + presentation 8)
  currentEarnedOutOf60?: number;
  targetPassScore: number; // 45 marks threshold
  targetSafeScore: number; // 75 marks threshold
  requiredFinalForPass: number; // Final exam marks needed out of 40 to pass (45 total)
  requiredFinalForPass45?: number;
  requiredFinalForSafe: number; // Final exam marks needed out of 40 to reach safe zone (75 total)
  requiredFinalForSafe75?: number;
  feasibility: 'ACHIEVABLE' | 'CHALLENGING' | 'CRITICAL_INTERVENTION_NEEDED';
  feasibilityMessage: string;
  recommendationSummary?: string;
  maxPossibleTotal: number; // currentEarned + 40
}

export interface RoadmapActionGroup {
  group: 'CRITICAL_IMMEDIATE' | 'ACADEMIC_RECOVERY' | 'HABIT_STUDY_ROUTINE';
  title: string;
  timeframe: string;
  badgeColor: string;
  actionItems: string[];
}

export interface ActionRoadmapPlan {
  criticalImmediate: RoadmapActionGroup;
  academicRecovery: RoadmapActionGroup;
  habitStudyRoutine: RoadmapActionGroup;
}

export interface FeatureContributionItem {
  feature: string;
  name: string;
  score: number;
  maxScore: number;
  percentage: number;
  weight: number;
  impact: 'POSITIVE' | 'NEGATIVE';
  description: string;
}

export interface PredictionResult {
  studentId?: string;
  predictedClass: number;
  predictedLabel: string;
  riskLevel: RiskLevel;
  confidence: number;
  probabilities?: Record<string, number>;
  featureContributions?: Record<string, number> | FeatureContributionItem[];
}

export interface RecommendationItem {
  id: string;
  category: 'ACADEMIC' | 'ATTENDANCE' | 'STUDY_HABIT' | 'INTERVENTION';
  title: string;
  description: string;
  priority: RiskLevel;
  rootCauseTag?: RootCauseCategory;
  roadmapGroup?: 'CRITICAL_IMMEDIATE' | 'ACADEMIC_RECOVERY' | 'HABIT_STUDY_ROUTINE';
  suggestedActions: string[];
  timeframe?: string;
  status?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
}

export interface IEduPredictModel {
  readonly name: string;
  readonly algorithm?: string;
  train(features: number[][], labels: number[]): void;
  predict(features: number[][]): number[];
}
