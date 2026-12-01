import fs from 'node:fs';
import path from 'node:path';
import { parseStudentAcademicCsv } from '../src/lib/csv-parser';
import { resolveStudentAcademicCsvPath } from '../src/lib/survey-file';
import { getNameInitials } from '../src/lib/student-names';

const csvPath = resolveStudentAcademicCsvPath();
if (!csvPath) {
  console.error('Error: Could not find Student_Academic.csv');
  process.exit(1);
}

const rawContent = fs.readFileSync(csvPath, 'utf8');
const parsed = parseStudentAcademicCsv(rawContent);

console.log(`Processing ${parsed.totalRows} rows from ${csvPath}...`);

// Select a balanced 120-student cohort from the 5,000 rows for fast client rendering
// Always keep the top 15 rows (including Ruhul Amin Badsha, Ayesha Parvin, Raisa Sultana)
// plus diverse CRITICAL/HIGH, MEDIUM, and LOW tier representatives.
const topRows = parsed.records.slice(0, 15);
const usedCodes = new Set(topRows.map((r) => r.studentCode));

const extraHigh = parsed.records
  .filter((r) => !usedCodes.has(r.studentCode) && (r.currentRiskLevel === 'CRITICAL' || r.currentRiskLevel === 'HIGH'))
  .slice(0, 30);
extraHigh.forEach((r) => usedCodes.add(r.studentCode));

const extraMedium = parsed.records
  .filter((r) => !usedCodes.has(r.studentCode) && r.currentRiskLevel === 'MEDIUM')
  .slice(0, 35);
extraMedium.forEach((r) => usedCodes.add(r.studentCode));

const extraLow = parsed.records
  .filter((r) => !usedCodes.has(r.studentCode) && r.currentRiskLevel === 'LOW')
  .slice(0, 40);

const selectedRecords = [...topRows, ...extraHigh, ...extraMedium, ...extraLow];

const cohortRecords = selectedRecords.map((row, idx) => {
  const code = row.studentCode;
  const fullName = row.name;
  const dept = row.department;
  const semester = row.currentSemester;
  const gpa = row.cumulativeGpa;
  const { quiz, assignment, midterm, final, attendance, presentation, totalScore, attendanceRate, weeklyStudyHours } = row;

  let riskStatus: 'High' | 'Medium' | 'Safe';
  let riskScore: number;
  let riskClassPill: string;

  if (row.currentRiskLevel === 'CRITICAL') {
    riskStatus = 'High';
    riskScore = Math.min(95.0, Math.round((100 - totalScore) * 10) / 10);
    riskClassPill = `Tier 4 Critical Deficit (${riskScore}% Risk)`;
  } else if (row.currentRiskLevel === 'HIGH') {
    riskStatus = 'High';
    riskScore = Math.min(88.0, Math.round((100 - totalScore) * 10) / 10);
    riskClassPill = `Tier 3 High Risk (${riskScore}% Risk)`;
  } else if (row.currentRiskLevel === 'MEDIUM') {
    riskStatus = 'Medium';
    riskScore = Math.min(65.0, Math.round((80 - totalScore + 30) * 10) / 10);
    riskClassPill = `Tier 2 Moderate Risk (${riskScore}% Risk)`;
  } else {
    riskStatus = 'Safe';
    riskScore = Math.max(3.0, Math.round((100 - totalScore) * 0.4 * 10) / 10);
    riskClassPill = `Tier 1 Good Standing (${riskScore}% Risk)`;
  }

  const cleanId = code.replace(/[^a-zA-Z0-9]/g, '');
  const initials = getNameInitials(fullName);
  const avatarColors: Array<'red' | 'blue' | 'green' | 'teal'> = ['blue', 'teal', 'green', 'red'];
  const avatarColor = riskStatus === 'High' ? 'red' : avatarColors[idx % 3];

  const yearNum = Math.ceil(semester / 2);
  const cohortDetail = `${semester}th Semester (Year ${yearNum})`;

  return {
    id: `stu-${idx + 1}`,
    code,
    name: fullName,
    initials,
    email: `${cleanId.toLowerCase()}@campus.edu`,
    avatarColor,
    department: dept,
    major: dept,
    cohort: `${semester}th Sem`,
    cohortDetail,
    year: `Year ${yearNum}`,
    gpa,
    gpaTrend: gpa >= 3.5 ? 'up' : gpa < 2.8 ? 'down' : 'flat',
    quiz,
    assignment,
    midterm,
    final,
    attendance,
    presentation,
    totalScore,
    attendanceRate,
    attendanceAttended: Math.round(attendanceRate * 0.28),
    attendanceTotal: 28,
    attendanceTrend: attendanceRate >= 85 ? 'up' : attendanceRate < 70 ? 'down' : 'flat',
    lmsWeeklyHours: weeklyStudyHours,
    lmsTrendPct: Math.round((weeklyStudyHours - 14) * 3),
    riskStatus,
    riskScore,
    riskClassPill,
    advisor: dept.includes('CSE') || dept.includes('Software') ? 'Dr. Aris Thorne' : 'Prof. Sarah Jenkins',
    unexcusedAbsences: attendanceRate < 70 ? 4 : attendanceRate < 85 ? 1 : 0,
    midtermAverage: Math.round((midterm / 25) * 100 * 10) / 10,
    criticalCourse: `${dept.substring(0, 3).toUpperCase()}${semester * 100 + 10} Core`,
    dangerFlagText:
      riskStatus === 'High'
        ? `${fullName} (${code}) exhibits academic deficit with ${totalScore}/100 total score (Midterm: ${midterm}/25, Quiz: ${quiz}/15). Timely advisor counseling required.`
        : `${fullName} (${code}) demonstrates satisfactory progress with ${totalScore}/100 total score.`,
    trajectoryPoints: [
      Math.round(totalScore - 6),
      Math.round(totalScore - 4),
      Math.round(totalScore - 2),
      Math.round(totalScore),
      Math.round(totalScore + 1),
      Math.round(totalScore - 1),
      Math.round(totalScore + 2),
      Math.round(totalScore),
    ],
  };
});

const fileHeader = `// Generated cohort data derived from the 5,000-row Student_Academic.csv survey
// Uses exact student full names and university Student IDs (XXX-XX-XXX).

export interface RealStudentCohortRecord {
  id: string;
  code: string;
  name: string;
  initials: string;
  email: string;
  avatarColor: 'red' | 'blue' | 'green' | 'teal';
  department: string;
  major: string;
  cohort: string;
  cohortDetail: string;
  year: string;
  gpa: number;
  gpaTrend: 'up' | 'down' | 'flat';
  quiz: number;
  assignment: number;
  midterm: number;
  final: number;
  attendance: number;
  presentation: number;
  totalScore: number;
  attendanceRate: number;
  attendanceAttended: number;
  attendanceTotal: number;
  attendanceTrend: 'up' | 'down' | 'flat';
  lmsWeeklyHours: number;
  lmsTrendPct: number;
  riskStatus: 'High' | 'Medium' | 'Safe';
  riskScore: number;
  riskClassPill: string;
  advisor: string;
  unexcusedAbsences: number;
  midtermAverage: number;
  criticalCourse: string;
  dangerFlagText: string;
  trajectoryPoints: number[];
}

export const REAL_STUDENT_COHORT: RealStudentCohortRecord[] = ${JSON.stringify(cohortRecords, null, 2)};
`;

const outputPath = path.resolve(process.cwd(), 'src/data/real-cohort-data.ts');
if (!fs.existsSync(path.dirname(outputPath))) {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
}
fs.writeFileSync(outputPath, fileHeader);
console.log(`✓ Wrote ${cohortRecords.length} student cohort records to ${outputPath}`);
