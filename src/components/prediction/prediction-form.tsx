'use client';

import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  CalendarClock,
  Clock,
  Layers,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';

interface PredictionFormProps {
  onPredict: (data: any) => void;
  loading: boolean;
}

export function PredictionForm({ onPredict, loading }: PredictionFormProps) {
  const [predictionMode, setPredictionMode] = useState<
    'EARLY_MID_SEMESTER' | 'FULL_SEMESTER'
  >('FULL_SEMESTER');

  const [formData, setFormData] = useState({
    studentCode: '261-33-435',
    quiz: 11.5,
    assignment: 4.2,
    midterm: 18.0,
    final: 28.5,
    attendance: 5.5,
    presentation: 6.5,
    algorithm: 'RANDOM_FOREST',
  });

  const isEarlyMode = predictionMode === 'EARLY_MID_SEMESTER';

  // Continuous Pre-Final score out of 60
  const earnedOutOf60 = useMemo(() => {
    return Number(
      (
        formData.quiz +
        formData.assignment +
        formData.midterm +
        formData.attendance +
        formData.presentation
      ).toFixed(2)
    );
  }, [formData]);

  // Projected 100-mark equivalent in early mode
  const projectedTotal100 = useMemo(() => {
    return Number(((earnedOutOf60 / 60) * 100).toFixed(1));
  }, [earnedOutOf60]);

  // Total score: sum of all 6 components if full mode, or early projected if early mode
  const totalScore = useMemo(() => {
    if (isEarlyMode) return projectedTotal100;
    return Number(
      (
        formData.quiz +
        formData.assignment +
        formData.midterm +
        formData.final +
        formData.attendance +
        formData.presentation
      ).toFixed(2)
    );
  }, [isEarlyMode, projectedTotal100, formData]);

  // Target recovery scores for early mode
  const neededForPass = useMemo(() => {
    return Number(Math.max(0, 45 - earnedOutOf60).toFixed(1));
  }, [earnedOutOf60]);

  const neededForSafe = useMemo(() => {
    return Number(Math.max(0, 75 - earnedOutOf60).toFixed(1));
  }, [earnedOutOf60]);

  const riskTier = useMemo(() => {
    if (totalScore >= 75)
      return {
        label: 'Low Risk (Safe Zone)',
        color: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      };
    if (totalScore >= 60)
      return {
        label: 'Moderate Risk (Average)',
        color: 'bg-blue-100 text-blue-800 border-blue-300',
      };
    if (totalScore >= 45)
      return {
        label: 'High Risk (At-Risk)',
        color: 'bg-amber-100 text-amber-800 border-amber-300',
      };
    return {
      label: 'Critical Risk',
      color: 'bg-red-100 text-red-800 border-red-300',
    };
  }, [totalScore]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onPredict({
      ...formData,
      final: isEarlyMode ? 0 : formData.final,
      predictionMode,
      totalScore,
    });
  };

  return (
    <Card className="border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      {/* Dual Prediction Mode Switcher Bar */}
      <div className="bg-slate-900 text-white p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4 text-cyan-300" />
          </div>
          <div>
            <span className="text-xs font-bold tracking-wider uppercase text-cyan-300 block">
              Inference Protocol
            </span>
            <span className="text-[11px] text-slate-300">
              Select assessment timeframe window
            </span>
          </div>
        </div>

        {/* Mode Toggle Pills */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center bg-slate-800 p-1 rounded-xl border border-slate-700 text-xs gap-1 sm:gap-0 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setPredictionMode('EARLY_MID_SEMESTER')}
            className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              isEarlyMode
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>Mid-Semester Early Mode [Out of 60]</span>
          </button>
          <button
            type="button"
            onClick={() => setPredictionMode('FULL_SEMESTER')}
            className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              !isEarlyMode
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span>Full Semester Mode [Out of 100]</span>
          </button>
        </div>
      </div>

      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <span>Student Performance Assessment</span>
              {isEarlyMode ? (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  Pre-Final Window (Out of 60)
                </span>
              ) : (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                  Full Term (Out of 100)
                </span>
              )}
            </CardTitle>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEarlyMode
                ? 'Early warning projection before final examinations occur. Final exam (40 marks) is pending.'
                : 'Comprehensive end-of-term evaluation across all 6 grading components.'}
            </p>
          </div>

          <span
            className={`text-xs font-bold px-3 py-1 rounded-full border self-start sm:self-auto ${riskTier.color}`}
          >
            {isEarlyMode
              ? `Earned: ${earnedOutOf60}/60 (Proj: ${projectedTotal100}/100)`
              : `Total: ${totalScore}/100`}{' '}
            • {riskTier.label}
          </span>
        </div>

        {/* Early Mode Real-time Target Recovery Box */}
        {isEarlyMode && (
          <div className="mt-3 p-3 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 text-xs text-slate-700">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-1.5">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-900 flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>Early Recovery Forecast: Final Exam Targets (/40)</span>
              </span>
              <span className="text-[10px] font-semibold text-blue-700 bg-white px-2 py-0.5 rounded-full border border-blue-200 self-start sm:self-auto">
                Continuous Earned: {earnedOutOf60} / 60 (
                {Math.round((earnedOutOf60 / 60) * 100)}%)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white/90 p-2.5 rounded-lg border border-blue-100">
              <div>
                <span className="text-[10px] text-slate-500 block font-medium">
                  Pass Threshold Target (45+ Total)
                </span>
                <div className="text-sm font-extrabold text-emerald-700 mt-0.5">
                  Needs {neededForPass} / 40 in Final
                </div>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block font-medium">
                  Safe Zone Target (75+ Total)
                </span>
                <div className="text-sm font-extrabold mt-0.5">
                  {neededForSafe > 40 ? (
                    <span className="text-red-600">
                      Needs {neededForSafe} / 40 (Exceeds Max)
                    </span>
                  ) : (
                    <span className="text-blue-700">
                      Needs {neededForSafe} / 40 in Final
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Student Identifier Code
              </label>
              <input
                type="text"
                required
                value={formData.studentCode}
                onChange={(e) =>
                  setFormData({ ...formData, studentCode: e.target.value })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono dark:bg-slate-800 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                ML Classifier Algorithm
              </label>
              <select
                value={formData.algorithm}
                onChange={(e) =>
                  setFormData({ ...formData, algorithm: e.target.value })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-medium dark:bg-slate-800 dark:border-slate-700 bg-white"
              >
                <option value="RANDOM_FOREST">
                  Random Forest Classifier (Production v2.4)
                </option>
                <option value="LOGISTIC_REGRESSION">
                  Logistic Regression (Linear Threshold)
                </option>
                <option value="DECISION_TREE">Decision Tree (CART)</option>
                <option value="KNN">K-Nearest Neighbors (KNN)</option>
                <option value="SVM">Support Vector Machine (SVM)</option>
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span>Assessment Component Scores</span>
              </h4>
              <span className="text-[11px] font-semibold text-slate-500">
                {isEarlyMode
                  ? 'Mid-Semester Components (Sum: 60 Marks)'
                  : 'All 6 Components (Sum: 100 Marks)'}
              </span>
            </div>

            {/* Row 1: Quiz, Assignment, Midterm */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Quiz Score
                  </label>
                  <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                    Max 15
                  </span>
                </div>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="15"
                  required
                  value={formData.quiz}
                  onChange={(e) =>
                    setFormData({ ...formData, quiz: Number(e.target.value) })
                  }
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs font-bold dark:bg-slate-800 dark:border-slate-700"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Assignment Score
                  </label>
                  <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                    Max 5
                  </span>
                </div>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="5"
                  required
                  value={formData.assignment}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      assignment: Number(e.target.value),
                    })
                  }
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs font-bold dark:bg-slate-800 dark:border-slate-700"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Mid-term Exam
                  </label>
                  <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                    Max 25
                  </span>
                </div>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="25"
                  required
                  value={formData.midterm}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      midterm: Number(e.target.value),
                    })
                  }
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs font-bold dark:bg-slate-800 dark:border-slate-700"
                />
              </div>
            </div>

            {/* Row 2: Final Exam, Attendance, Presentation */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
              {/* Final Exam input (Active in Full mode, Disabled in Early Mode) */}
              <div
                className={`p-2.5 rounded-xl border transition-all ${
                  isEarlyMode
                    ? 'bg-amber-50/50 border-amber-200 opacity-90'
                    : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                    <span>Final Exam</span>
                    {isEarlyMode && (
                      <span className="text-[9px] font-bold text-amber-700 uppercase bg-amber-100 px-1.5 py-0.2 rounded">
                        Pending
                      </span>
                    )}
                  </label>
                  <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                    Max 40
                  </span>
                </div>
                {isEarlyMode ? (
                  <div className="py-2 text-[11px] text-amber-800 font-medium leading-tight">
                    Assessment pending. Required marks will be computed automatically.
                  </div>
                ) : (
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="40"
                    required
                    value={formData.final}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        final: Number(e.target.value),
                      })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs font-bold dark:bg-slate-800 dark:border-slate-700"
                  />
                )}
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Attendance
                  </label>
                  <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                    Max 7
                  </span>
                </div>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="7"
                  required
                  value={formData.attendance}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      attendance: Number(e.target.value),
                    })
                  }
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs font-bold dark:bg-slate-800 dark:border-slate-700"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Presentation
                  </label>
                  <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                    Max 8
                  </span>
                </div>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="8"
                  required
                  value={formData.presentation}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      presentation: Number(e.target.value),
                    })
                  }
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs font-bold dark:bg-slate-800 dark:border-slate-700"
                />
              </div>
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs cursor-pointer"
          >
            {loading ? (
              'Executing ML Inference & Early Risk Projection...'
            ) : isEarlyMode ? (
              <span className="flex items-center justify-center gap-2">
                <CalendarClock className="w-4 h-4" />
                <span>Run Mid-Semester Early Assessment (/60)</span>
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4" />
                <span>Generate Full Semester Prediction &amp; Roadmap (/100)</span>
              </span>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
