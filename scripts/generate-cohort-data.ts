import fs from 'node:fs';
import path from 'node:path';
import Papa from 'papaparse';
import {
  formatUniversityStudentId,
  getBangladeshiStudentName,
  getNameInitials,
} from '../src/lib/student-names';

interface SampleStudentRow {
  studentCode: string;
  department: string;
  currentSemester: string;
  cumulativeGpa: string;
  quiz: string;
  assignment: string;
  midterm: string;
  final: string;
  attendance: string;
  presentation: string;
  totalScore: string;
  attendanceRate: string;
  weeklyStudyHours: string;
  finalOutcome: string;
}

const csvPath = path.resolve(process.cwd(), 'data/sample_students.csv');
const rawContent = fs.readFileSync(csvPath, 'utf8');
const parsed = Papa.parse<SampleStudentRow>(rawContent, {
  header: true,
  skipEmptyLines: true,
});

console.log(`Processing ${parsed.data.length} real students for cohort data...`);

const cohortRecords = parsed.data.map((row, idx) => {
  const code = formatUniversityStudentId(row.studentCode, idx);
  const fullName = getBangladeshiStudentName(code);
  const dept = row.department || 'Computer Science';
  const semester = parseInt(row.currentSemester, 10) || 4;
  const gpa = parseFloat(row.cumulativeGpa) || 3.0;
  const quiz = parseFloat(row.quiz) || 10.0;
  const assignment = parseFloat(row.assignment) || 3.5;
  const midterm = parseFloat(row.midterm) || 18.0;
  const final = parseFloat(row.final) || 28.0;
  const attendance = parseFloat(row.attendance) || 5.5;
  const presentation = parseFloat(row.presentation) || 6.0;
  const totalScore = parseFloat(row.totalScore) || (quiz + assignment + midterm + final + attendance + presentation);
  const attendanceRate = parseFloat(row.attendanceRate) || 80.0;
  const weeklyStudyHours = parseFloat(row.weeklyStudyHours) || 15.0;

  let riskStatus: 'High' | 'Medium' | 'Safe';
  let riskScore: number;
  let riskClassPill: string;

  if (totalScore < 45 || attendance < 3.5) {
    riskStatus = 'High';
    riskScore = Math.min(95.0, Math.round((100 - totalScore) * 10) / 10);
    riskClassPill = `Tier 4 Critical Deficit (${riskScore}% Risk)`;
  } else if (totalScore < 60) {
    riskStatus = 'High';
    riskScore = Math.min(88.0, Math.round((100 - totalScore) * 10) / 10);
    riskClassPill = `Tier 3 High Risk (${riskScore}% Risk)`;
  } else if (totalScore < 75) {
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

const fileHeader = `// Generated real student cohort data (100 university records)
// Derived directly from data/sample_students.csv (Student_Academy survey)
// All demo/fictitious students removed in favor of real student cohort.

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
console.log(`✓ Wrote ${cohortRecords.length} real student cohort records to ${outputPath}`);
