import fs from 'node:fs';
import path from 'node:path';
import Papa from 'papaparse';

interface SurveyRow {
  Timestamp: string;
  'Student ID': string;
  'Current Study Level / Semester:': string;
  'What is your department?': string;
  ' Previous Semester / Overall CGPA (approximate):  ': string;
  ' Approximate Class Attendance Rate in the current/last completed semester:  ': string;
  ' Average Daily Self-Study Hours (outside regular classes):  ': string;
  'How consistently do you complete Quizzes, Lab Tasks, and Assignments on time?  ': string;
  'How often do you revise lecture notes / topics within a week of class?  ': string;
  'Average sleep duration on weekdays:  ': string;
  'How frequently do you use AI tools for learning?': string;
  'What do you utilize AI tools for?': string;
  'If AI tools were unavailable, how well could you complete your coursework independently?': string;
  'What type of academic support would help you most?': string;
  'What CGPA do you expect to achieve in the current semester? ': string;
}

const inputPath = path.resolve(process.cwd(), 'data/raw/Student_Academy.csv');
const outputPerformancePath = path.resolve(process.cwd(), 'data/raw/student_performance.csv');
const outputSamplePath = path.resolve(process.cwd(), 'data/sample_students.csv');

if (!fs.existsSync(inputPath)) {
  console.error(`Error: Source survey file not found at ${inputPath}`);
  process.exit(1);
}

const csvRaw = fs.readFileSync(inputPath, 'utf8');
const parsed = Papa.parse<SurveyRow>(csvRaw, {
  header: true,
  skipEmptyLines: true,
});

console.log(`Loaded ${parsed.data.length} responses from Student_Academy.csv`);

function parseStudyLevel(levelStr: string): number {
  if (!levelStr) return 4;
  if (levelStr.includes('1st Year') || levelStr.includes('Level 1')) return 2;
  if (levelStr.includes('2nd Year') || levelStr.includes('Level 2')) return 4;
  if (levelStr.includes('3rd Year') || levelStr.includes('Level 3')) return 6;
  if (levelStr.includes('4th Year') || levelStr.includes('Level 4')) return 8;
  return 4;
}

function parseCGPA(cgpaBracket: string, expectedCgpaStr: string): number {
  const exp = parseFloat(expectedCgpaStr);
  if (!isNaN(exp) && exp > 0 && exp <= 4.0) {
    return exp;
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
  if (!attBracket) return { attScore: 5.6, attRate: 80 };
  if (attBracket.includes('95%')) return { attScore: 6.8, attRate: 97.5 };
  if (attBracket.includes('85%')) return { attScore: 6.2, attRate: 89.5 };
  if (attBracket.includes('75%')) return { attScore: 5.5, attRate: 79.5 };
  if (attBracket.includes('65%')) return { attScore: 4.8, attRate: 69.5 };
  if (attBracket.includes('Below 65%')) return { attScore: 3.2, attRate: 55.0 };
  return { attScore: 5.5, attRate: 79.5 };
}

function parseStudyHours(hoursStr: string): number {
  if (!hoursStr) return 2.5;
  if (hoursStr.includes('More than 4')) return 4.5;
  if (hoursStr.includes('3 – 4')) return 3.5;
  if (hoursStr.includes('2 – 3')) return 2.5;
  if (hoursStr.includes('1 – 2')) return 1.5;
  if (hoursStr.includes('Less than 1')) return 0.75;
  return 2.5;
}

function parseRevisionFactor(revStr: string): number {
  if (!revStr) return 0.85;
  if (revStr.includes('Within 24–48 hours')) return 1.05;
  if (revStr.includes('Once a week')) return 0.98;
  if (revStr.includes('Before quizzes')) return 0.90;
  if (revStr.includes('Rarely')) return 0.80;
  return 0.90;
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

const transformedRows = parsed.data.map((row, idx) => {
  const studentCode = row['Student ID']?.trim() || `STU${2001 + idx}`;
  const department = row['What is your department?']?.trim() || 'Computer Science';
  const semester = parseStudyLevel(row['Current Study Level / Semester:']);
  const cgpa = parseCGPA(
    row[' Previous Semester / Overall CGPA (approximate):  '],
    row['What CGPA do you expect to achieve in the current semester? ']
  );

  const { attScore, attRate } = parseAttendance(
    row[' Approximate Class Attendance Rate in the current/last completed semester:  ']
  );
  const dailyStudy = parseStudyHours(
    row[' Average Daily Self-Study Hours (outside regular classes):  ']
  );
  const consistency = clamp(
    parseInt(row['How consistently do you complete Quizzes, Lab Tasks, and Assignments on time?  '] || '3', 10),
    1,
    5
  );
  const revFactor = parseRevisionFactor(
    row['How often do you revise lecture notes / topics within a week of class?  ']
  );

  // Performance ratios (0.0 to 1.0)
  // CGPA contributes ~60-70%, consistency contributes ~20-30%, study hours contribute ~10%
  const cgpaRatio = cgpa / 4.0;
  const consistencyRatio = consistency / 5.0;
  const studyRatio = Math.min(dailyStudy / 4.0, 1.0);

  // Component 1: Attendance (Scale 0–7)
  const attendance = round1(clamp(attScore, 0, 7));

  // Component 2: Quiz (Scale 0–15)
  // Quizzes reflect consistency, revision habits, and overall academic grasp
  const quizRatio = 0.50 * cgpaRatio + 0.35 * consistencyRatio + 0.15 * (dailyStudy / 4.0);
  const quiz = round1(clamp(quizRatio * 15 * revFactor, 2.0, 15.0));

  // Component 3: Assignment (Scale 0–5)
  // Assignments directly reflect on-time submission consistency and self-study
  const assignRatio = 0.40 * consistencyRatio + 0.35 * cgpaRatio + 0.25 * studyRatio;
  const assignment = round1(clamp(assignRatio * 5.0, 1.0, 5.0));

  // Component 4: Presentation (Scale 0–8)
  // Presentations reflect overall confidence and conceptual synthesis
  const presRatio = 0.65 * cgpaRatio + 0.25 * consistencyRatio + 0.10 * studyRatio;
  const presentation = round1(clamp(presRatio * 8.0, 2.0, 8.0));

  // Component 5: Mid-term Exam (Scale 0–25)
  const midRatio = 0.65 * cgpaRatio + 0.20 * revFactor + 0.15 * studyRatio;
  const midterm = round1(clamp(midRatio * 25.0, 4.0, 25.0));

  // Component 6: Final Exam (Scale 0–40)
  const finalRatio = 0.70 * cgpaRatio + 0.15 * revFactor + 0.15 * studyRatio;
  const final = round1(clamp(finalRatio * 40.0, 8.0, 40.0));

  // Total Score out of 100
  const totalScore = round1(quiz + assignment + midterm + final + attendance + presentation);

  // Final outcome: 1 if totalScore >= 60 (Pass / on-track), 0 if < 60 (At-risk)
  const finalOutcome = totalScore >= 60.0 ? 1 : 0;

  return {
    studentCode,
    department,
    currentSemester: semester,
    cumulativeGpa: round1(cgpa),
    quiz,
    assignment,
    midterm,
    final,
    attendance,
    presentation,
    totalScore,
    attendanceRate: round1(attRate),
    weeklyStudyHours: round1(dailyStudy * 7),
    finalOutcome,
  };
});

// CSV format for ML raw dataset
const mlHeaders = [
  'studentCode',
  'department',
  'currentSemester',
  'quiz',
  'assignment',
  'midterm',
  'final',
  'attendance',
  'presentation',
  'totalScore',
  'finalOutcome',
];

const mlCsv = Papa.unparse({
  fields: mlHeaders,
  data: transformedRows.map((r) => [
    r.studentCode,
    r.department,
    r.currentSemester,
    r.quiz,
    r.assignment,
    r.midterm,
    r.final,
    r.attendance,
    r.presentation,
    r.totalScore,
    r.finalOutcome,
  ]),
});

fs.writeFileSync(outputPerformancePath, mlCsv);
console.log(`✓ Wrote ${transformedRows.length} rows to ${outputPerformancePath}`);

// CSV format for sample students upload template
const sampleCsv = Papa.unparse({
  fields: [
    'studentCode',
    'department',
    'currentSemester',
    'cumulativeGpa',
    'quiz',
    'assignment',
    'midterm',
    'final',
    'attendance',
    'presentation',
    'totalScore',
    'attendanceRate',
    'weeklyStudyHours',
    'finalOutcome',
  ],
  data: transformedRows.map((r) => [
    r.studentCode,
    r.department,
    r.currentSemester,
    r.cumulativeGpa,
    r.quiz,
    r.assignment,
    r.midterm,
    r.final,
    r.attendance,
    r.presentation,
    r.totalScore,
    r.attendanceRate,
    r.weeklyStudyHours,
    r.finalOutcome,
  ]),
});

fs.writeFileSync(outputSamplePath, sampleCsv);
console.log(`✓ Wrote ${transformedRows.length} rows to ${outputSamplePath}`);
