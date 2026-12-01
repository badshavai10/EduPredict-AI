import Papa from 'papaparse';
import { diagnoseRootCauses } from '@/ml/recommendations/rules';
import { formatUniversityStudentId, getBangladeshiStudentName } from '@/lib/student-names';

export type ParsedRiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type ParsedRootCauseEnum =
  | 'ACADEMIC_IRREGULARITY'
  | 'EXAM_CONCEPTUAL_GAP'
  | 'PRESENTATION_COMMUNICATION_GAP'
  | 'HIGH_AI_LOW_STUDY'
  | 'BALANCED_STANDING';

export interface ParsedAcademicStudentRow {
  studentCode: string;
  name: string;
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
  primaryRootCause: ParsedRootCauseEnum;
  rootCauseLabel: string;
  currentRiskLevel: ParsedRiskLevel;
  finalOutcome: 0 | 1;
}

export interface CsvPreviewRow {
  id: string;
  name: string;
  quiz: string;
  assign: string;
  midterm: string;
  final: string;
  att: string;
  pres: string;
  total: string;
  gradeLabel: string;
  gradeType: 'high-pass' | 'critical' | 'warning' | 'standard';
  tierLabel: string;
  tierType: 'low' | 'moderate' | 'critical';
}

export interface CsvParseResult {
  detectedFormat: 'SURVEY_16_COL' | 'MARKS_100_SCALE';
  totalRows: number;
  records: ParsedAcademicStudentRow[];
  previewRows: CsvPreviewRow[];
  riskBreakdown: {
    LOW: number;
    MEDIUM: number;
    HIGH: number;
    CRITICAL: number;
  };
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

function pickField(row: Record<string, unknown>, candidates: string[]): string {
  const entries = Object.entries(row);
  for (const candidate of candidates) {
    const normalizedCandidate = candidate.toLowerCase().replace(/[^a-z0-9]/g, '');
    const exactMatch = entries.find(
      ([key]) => key.toLowerCase().replace(/[^a-z0-9]/g, '') === normalizedCandidate
    );
    if (exactMatch && exactMatch[1] !== undefined && exactMatch[1] !== null) {
      const value = String(exactMatch[1]).trim();
      if (value !== '') return value;
    }
  }
  return '';
}

function pickFieldByPrefix(row: Record<string, unknown>, prefixes: string[]): string {
  const entries = Object.entries(row);
  for (const prefix of prefixes) {
    const normalizedPrefix = prefix.toLowerCase().replace(/[^a-z0-9]/g, '');
    const match = entries.find(([key]) =>
      key.toLowerCase().replace(/[^a-z0-9]/g, '').includes(normalizedPrefix)
    );
    if (match && match[1] !== undefined && match[1] !== null) {
      const value = String(match[1]).trim();
      if (value !== '') return value;
    }
  }
  return '';
}

function parseStudyLevel(levelStr: string): number {
  const numeric = Number.parseInt(levelStr, 10);
  if (!levelStr) return 4;
  if (/^\d+$/.test(levelStr.trim()) && numeric >= 1 && numeric <= 12) return numeric;
  if (levelStr.includes('1st Year') || levelStr.includes('Level 1')) return 2;
  if (levelStr.includes('2nd Year') || levelStr.includes('Level 2')) return 4;
  if (levelStr.includes('3rd Year') || levelStr.includes('Level 3')) return 6;
  if (levelStr.includes('4th Year') || levelStr.includes('Level 4')) return 8;
  return 4;
}

function parseCGPA(cgpaBracket: string, expectedCgpaStr: string): number {
  const exp = Number.parseFloat(expectedCgpaStr);
  if (!Number.isNaN(exp) && exp > 0 && exp <= 4.0) {
    return round1(exp);
  }
  if (!cgpaBracket) return 3.0;
  if (cgpaBracket.includes('3.75')) return 3.85;
  if (cgpaBracket.includes('3.50')) return 3.62;
  if (cgpaBracket.includes('3.00')) return 3.25;
  if (cgpaBracket.includes('2.75')) return 2.87;
  if (cgpaBracket.includes('2.50')) return 2.62;
  if (cgpaBracket.includes('Below 2.50')) return 2.25;
  return 3.0;
}

function parseAttendance(attBracket: string): { attScore: number; attRate: number } {
  const numeric = Number.parseFloat(attBracket);
  if (!Number.isNaN(numeric) && /^\d+(\.\d+)?$/.test(attBracket.trim())) {
    if (numeric <= 7) {
      return { attScore: round1(clamp(numeric, 0, 7)), attRate: round1((numeric / 7) * 100) };
    }
    return { attScore: round1(clamp((numeric / 100) * 7, 0, 7)), attRate: round1(clamp(numeric, 0, 100)) };
  }
  if (!attBracket) return { attScore: 5.5, attRate: 79.5 };
  if (attBracket.includes('95%')) return { attScore: 6.8, attRate: 97.5 };
  if (attBracket.includes('85%')) return { attScore: 6.2, attRate: 89.5 };
  if (attBracket.includes('75%')) return { attScore: 5.5, attRate: 79.5 };
  if (attBracket.includes('65%') && !attBracket.includes('Below')) return { attScore: 4.8, attRate: 69.5 };
  if (attBracket.includes('Below 65%')) return { attScore: 3.1, attRate: 54.0 };
  return { attScore: 5.5, attRate: 79.5 };
}

function parseStudyHours(hoursStr: string): number {
  const numeric = Number.parseFloat(hoursStr);
  if (!Number.isNaN(numeric) && /^\d+(\.\d+)?$/.test(hoursStr.trim())) {
    return clamp(numeric, 0.5, 10);
  }
  if (!hoursStr) return 2.5;
  if (hoursStr.includes('More than 4')) return 4.5;
  if (hoursStr.includes('3 – 4') || hoursStr.includes('3 - 4')) return 3.5;
  if (hoursStr.includes('2 – 3') || hoursStr.includes('2 - 3')) return 2.5;
  if (hoursStr.includes('1 – 2') || hoursStr.includes('1 - 2')) return 1.5;
  if (hoursStr.includes('Less than 1')) return 0.75;
  return 2.5;
}

function parseRevisionFrequency(revStr: string): { label: string; factor: number } {
  if (!revStr) return { label: 'WEEKLY', factor: 0.94 };
  if (revStr.includes('24')) return { label: 'DAILY', factor: 1.05 };
  if (revStr.includes('Once a week') || revStr.toUpperCase() === 'WEEKLY') {
    return { label: 'WEEKLY', factor: 0.98 };
  }
  if (revStr.includes('Before quizzes') || revStr.toUpperCase() === 'BEFORE_EXAMS_ONLY') {
    return { label: 'BEFORE_EXAMS_ONLY', factor: 0.89 };
  }
  if (revStr.includes('Rarely') || revStr.toUpperCase() === 'RARELY') {
    return { label: 'RARELY', factor: 0.78 };
  }
  return { label: 'WEEKLY', factor: 0.94 };
}

function parseAiDependency(indepStr: string, freqStr: string): string {
  const indep = indepStr.toLowerCase();
  const freq = freqStr.toLowerCase();
  if (indep.includes('cannot complete')) return 'CANNOT_COMPLETE_WITHOUT_AI';
  if (indep.includes('with difficulty') || freq === 'always') return 'HIGH';
  if (indep.includes('minor effort') || freq === 'often' || freq === 'sometimes') return 'MODERATE';
  return 'LOW';
}

function parsePreferredSupport(supportStr: string): string {
  const lower = supportStr.toLowerCase();
  if (lower.includes('one-on-one') || lower.includes('counseling')) return 'ADVISOR_MEETING';
  if (lower.includes('quiz') || lower.includes('practice')) return 'PRACTICE_QUIZZES';
  if (lower.includes('study plan')) return 'STUDY_PLAN';
  return 'PEER_TUTORING';
}

function mapRootCauseEnum(primary: string): ParsedRootCauseEnum {
  switch (primary) {
    case 'Academic Irregularity':
      return 'ACADEMIC_IRREGULARITY';
    case 'Exam & Conceptual Gap':
      return 'EXAM_CONCEPTUAL_GAP';
    case 'Presentation & Communication Gap':
      return 'PRESENTATION_COMMUNICATION_GAP';
    case 'High AI Dependency / Low Self-Study':
      return 'HIGH_AI_LOW_STUDY';
    default:
      return 'BALANCED_STANDING';
  }
}

export function classifyRiskLevel(totalScore: number, attendance: number, finalMark: number, midterm: number): ParsedRiskLevel {
  if (totalScore < 45 || attendance < 3.0 || finalMark < 14) return 'CRITICAL';
  if (totalScore < 60 || midterm < 11 || attendance < 3.5) return 'HIGH';
  if (totalScore < 75) return 'MEDIUM';
  return 'LOW';
}

export function toPreviewRow(record: ParsedAcademicStudentRow): CsvPreviewRow {
  let gradeLabel = 'Standard Pass';
  let gradeType: CsvPreviewRow['gradeType'] = 'standard';
  let tierLabel = 'Tier 2 (Moderate)';
  let tierType: CsvPreviewRow['tierType'] = 'moderate';

  if (record.currentRiskLevel === 'LOW') {
    gradeLabel = 'High Pass';
    gradeType = 'high-pass';
    tierLabel = 'Tier 1 (Low Risk)';
    tierType = 'low';
  } else if (record.currentRiskLevel === 'CRITICAL') {
    gradeLabel = 'Critical Deficit';
    gradeType = 'critical';
    tierLabel = 'Tier 4 (Critical)';
    tierType = 'critical';
  } else if (record.currentRiskLevel === 'HIGH') {
    gradeLabel = 'At-Risk';
    gradeType = 'warning';
    tierLabel = 'Tier 3 (High Risk)';
    tierType = 'moderate';
  }

  return {
    id: record.studentCode,
    name: record.name,
    quiz: record.quiz.toFixed(1),
    assign: record.assignment.toFixed(1),
    midterm: record.midterm.toFixed(1),
    final: record.final.toFixed(1),
    att: record.attendance.toFixed(1),
    pres: record.presentation.toFixed(1),
    total: record.totalScore.toFixed(1),
    gradeLabel,
    gradeType,
    tierLabel,
    tierType,
  };
}

/**
 * Parses either the 16-column `Student_Academic.csv` survey or a pre-scored 100-mark CSV
 * into normalized student records carrying exact `name` and `studentCode`.
 */
export function parseStudentAcademicCsv(csvContent: string): CsvParseResult {
  const parsed = Papa.parse<Record<string, unknown>>(csvContent, {
    header: true,
    skipEmptyLines: true,
  });

  const headers = parsed.meta.fields ?? [];
  const normalizedHeaders = headers.map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const hasExplicitMarks =
    normalizedHeaders.includes('quiz') &&
    normalizedHeaders.includes('midterm') &&
    normalizedHeaders.includes('final');

  const detectedFormat: CsvParseResult['detectedFormat'] = hasExplicitMarks
    ? 'MARKS_100_SCALE'
    : 'SURVEY_16_COL';

  const riskBreakdown = { LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 };

  const records: ParsedAcademicStudentRow[] = parsed.data.map((row, idx) => {
    const rawId = pickField(row, ['Student ID', 'student_id', 'studentCode', 'STUD_ID', 'studentId', 'id']);
    const studentCode = rawId
      ? /^\d{3}-\d{2}-\d{3}$/.test(rawId)
        ? rawId
        : rawId
      : formatUniversityStudentId(undefined, idx);

    const rawName = pickField(row, ['Name', 'Student Name', 'student_name', 'fullName']);
    const name = getBangladeshiStudentName(studentCode, rawName);

    const department =
      pickField(row, ['department', 'What is your department?']) ||
      pickFieldByPrefix(row, ['department']) ||
      'CSE';

    const levelRaw =
      pickField(row, ['currentSemester', 'Current Study Level / Semester:']) ||
      pickFieldByPrefix(row, ['studylevel', 'semester']);
    const currentSemester = parseStudyLevel(levelRaw);

    const prevCgpaRaw = pickFieldByPrefix(row, ['previoussemesteroverallcgpa', 'cumulativegpa']);
    const expCgpaRaw = pickFieldByPrefix(row, ['whatcgpadoyouexpect', 'expectedcgpa']);
    const cumulativeGpa = parseCGPA(prevCgpaRaw, expCgpaRaw);

    const attRaw =
      pickField(row, ['attendanceRate']) ||
      pickFieldByPrefix(row, ['approximateclassattendancerate']);
    const { attScore, attRate } = parseAttendance(attRaw);

    const studyRaw = pickFieldByPrefix(row, ['averagedailyselfstudyhours', 'selfstudyhours']);
    const selfStudyHours = parseStudyHours(studyRaw);
    const weeklyStudyHours = round1(
      Number.parseFloat(pickField(row, ['weeklyStudyHours'])) || selfStudyHours * 7
    );

    const consistencyRaw =
      pickFieldByPrefix(row, ['howconsistentlydoyoucompletequizzes', 'consistency']) || '3';
    const consistency = clamp(Number.parseInt(consistencyRaw, 10) || 3, 1, 5);

    const revRaw = pickFieldByPrefix(row, ['howoftendoyoureviselecturenotes', 'revisionfrequency']);
    const { label: revisionFrequency, factor: revFactor } = parseRevisionFrequency(revRaw);

    const aiFreqRaw = pickFieldByPrefix(row, ['howfrequentlydoyouuseaitools']);
    const aiIndepRaw = pickFieldByPrefix(row, ['ifaitoolswereunavailable', 'aidependency']);
    const aiDependency = parseAiDependency(aiIndepRaw, aiFreqRaw);

    const supportRaw = pickFieldByPrefix(row, ['whattypeofacademicsupport', 'preferredsupport']);
    const preferredSupport = parsePreferredSupport(supportRaw);

    let quiz: number;
    let assignment: number;
    let midterm: number;
    let final: number;
    let attendance: number;
    let presentation: number;

    if (hasExplicitMarks) {
      quiz = round1(clamp(Number.parseFloat(pickField(row, ['quiz'])) || 0, 0, 15));
      assignment = round1(clamp(Number.parseFloat(pickField(row, ['assignment', 'assign'])) || 0, 0, 5));
      midterm = round1(clamp(Number.parseFloat(pickField(row, ['midterm', 'mid'])) || 0, 0, 25));
      final = round1(clamp(Number.parseFloat(pickField(row, ['final'])) || 0, 0, 40));
      attendance = round1(clamp(Number.parseFloat(pickField(row, ['attendance', 'att'])) || attScore, 0, 7));
      presentation = round1(clamp(Number.parseFloat(pickField(row, ['presentation', 'pres'])) || 0, 0, 8));
    } else {
      const cgpaRatio = cumulativeGpa / 4.0;
      const consistencyRatio = consistency / 5.0;
      const studyRatio = Math.min(selfStudyHours / 4.0, 1.0);
      const aiPenalty = aiDependency === 'CANNOT_COMPLETE_WITHOUT_AI' ? 0.86 : aiDependency === 'HIGH' ? 0.93 : 1.0;

      attendance = round1(clamp(attScore, 0, 7));
      quiz = round1(
        clamp((0.5 * cgpaRatio + 0.35 * consistencyRatio + 0.15 * studyRatio) * 15 * revFactor * aiPenalty, 2.0, 15.0)
      );
      assignment = round1(
        clamp((0.4 * consistencyRatio + 0.35 * cgpaRatio + 0.25 * studyRatio) * 5.0, 1.0, 5.0)
      );
      presentation = round1(
        clamp((0.65 * cgpaRatio + 0.25 * consistencyRatio + 0.1 * studyRatio) * 8.0, 2.0, 8.0)
      );
      midterm = round1(
        clamp((0.65 * cgpaRatio + 0.2 * revFactor + 0.15 * studyRatio) * 25.0 * aiPenalty, 4.0, 25.0)
      );
      final = round1(
        clamp((0.7 * cgpaRatio + 0.15 * revFactor + 0.15 * studyRatio) * 40.0 * aiPenalty, 8.0, 40.0)
      );
    }

    const totalScore = round1(quiz + assignment + midterm + final + attendance + presentation);
    const currentRiskLevel = classifyRiskLevel(totalScore, attendance, final, midterm);
    riskBreakdown[currentRiskLevel] += 1;

    const diagnosis = diagnoseRootCauses({
      studentCode,
      quiz,
      assignment,
      midterm,
      final,
      attendance,
      presentation,
      selfStudyHours,
      revisionFrequency,
      aiDependency,
      predictedOutcome: totalScore >= 60 ? 'PASS' : totalScore >= 45 ? 'AT_RISK' : 'FAIL',
    });

    return {
      studentCode,
      name,
      department,
      currentSemester,
      cumulativeGpa,
      quiz,
      assignment,
      midterm,
      final,
      attendance,
      presentation,
      totalScore,
      attendanceRate: attRate,
      weeklyStudyHours,
      selfStudyHours,
      revisionFrequency,
      aiDependency,
      preferredSupport,
      primaryRootCause: mapRootCauseEnum(diagnosis.primary),
      rootCauseLabel: diagnosis.primary,
      currentRiskLevel,
      finalOutcome: totalScore >= 60 ? 1 : 0,
    };
  });

  return {
    detectedFormat,
    totalRows: records.length,
    records,
    previewRows: records.slice(0, 8).map(toPreviewRow),
    riskBreakdown,
  };
}
