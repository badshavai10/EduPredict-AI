import fs from 'node:fs';
import path from 'node:path';

// 1. Update src/app/(dashboard)/students/page.tsx
const studentsPagePath = path.resolve(process.cwd(), 'src/app/(dashboard)/students/page.tsx');
let studentsCode = fs.readFileSync(studentsPagePath, 'utf8');

// Replace studentsRoster array with REAL_STUDENT_COHORT import
const rosterStartMarker = 'const studentsRoster: StudentDossier[] = [';
const rosterEndMarker = '];\n\nexport default function StudentsManagementPage() {';
const rosterEndMarkerCRLF = '];\r\n\r\nexport default function StudentsManagementPage() {';

const actualRosterEnd = studentsCode.includes(rosterEndMarker) ? rosterEndMarker : rosterEndMarkerCRLF;
const startIndex = studentsCode.indexOf(rosterStartMarker);
const endIndex = studentsCode.indexOf(actualRosterEnd);

if (startIndex !== -1 && endIndex !== -1) {
  const replacement = `import { REAL_STUDENT_COHORT, type RealStudentCohortRecord } from '@/data/real-cohort-data';

type StudentDossier = RealStudentCohortRecord;
const studentsRoster: StudentDossier[] = REAL_STUDENT_COHORT;

export default function StudentsManagementPage() {`;
  studentsCode = studentsCode.substring(0, startIndex) + replacement + studentsCode.substring(endIndex + actualRosterEnd.length);
  studentsCode = studentsCode.replace(/'stu-01'/g, `'${ 'stu-1' }'`);
  fs.writeFileSync(studentsPagePath, studentsCode);
  console.log('✓ Updated src/app/(dashboard)/students/page.tsx with REAL_STUDENT_COHORT');
} else {
  console.warn('⚠️ Could not locate studentsRoster markers in students/page.tsx');
}

// 2. Update src/app/(dashboard)/student-risk-list/page.tsx
const riskListPagePath = path.resolve(process.cwd(), 'src/app/(dashboard)/student-risk-list/page.tsx');
let riskCode = fs.readFileSync(riskListPagePath, 'utf8');

const mockStudentsStart = 'const mockStudents: StudentRecord[] = [';
const mockStudentsEnd = '];\n\nexport default function StudentRiskListPage() {';
const mockStudentsEndCRLF = '];\r\n\r\nexport default function StudentRiskListPage() {';

const actualMockEnd = riskCode.includes(mockStudentsEnd) ? mockStudentsEnd : mockStudentsEndCRLF;
const rStartIndex = riskCode.indexOf(mockStudentsStart);
const rEndIndex = riskCode.indexOf(actualMockEnd);

if (rStartIndex !== -1 && rEndIndex !== -1) {
  const replacement = `import { REAL_STUDENT_COHORT } from '@/data/real-cohort-data';

const mockStudents: StudentRecord[] = REAL_STUDENT_COHORT.map((s, idx) => ({
  id: s.code,
  name: s.name,
  initials: s.initials,
  major: s.major,
  year: s.year,
  department: s.department,
  attendance: s.attendanceRate,
  attendanceTrend: s.attendanceTrend,
  gpa: s.gpa,
  quizAvg: Math.round((s.quiz / 15) * 100),
  assignmentsText: s.assignment < 2.5 ? '2 Missing' : s.assignment < 3.5 ? '1 Late' : 'All Complete',
  assignmentsStatus: s.assignment < 2.5 ? 'danger' : s.assignment < 3.5 ? 'warning' : 'safe',
  predictedRisk: s.riskStatus,
  riskScore: s.riskScore,
  lastAiRun: \`Today, 0\${8 + (idx % 3)}:\${10 + ((idx * 3) % 45)}\`,
}));

export default function StudentRiskListPage() {`;
  riskCode = riskCode.substring(0, rStartIndex) + replacement + riskCode.substring(rEndIndex + actualMockEnd.length);

  // Update departments filter
  riskCode = riskCode.replace(
    /const departments = \[[^\]]+\];/s,
    `const departments = [
    'All Departments',
    'CSE',
    'Software Engineering',
    'BBA',
    'EEE',
    'English',
  ];`
  );

  fs.writeFileSync(riskListPagePath, riskCode);
  console.log('✓ Updated src/app/(dashboard)/student-risk-list/page.tsx with real student risk list');
} else {
  console.warn('⚠️ Could not locate mockStudents markers in student-risk-list/page.tsx');
}

// 3. Update src/components/dashboard/priority-predictions-table.tsx
const priorityTablePath = path.resolve(process.cwd(), 'src/components/dashboard/priority-predictions-table.tsx');
let priorityCode = fs.readFileSync(priorityTablePath, 'utf8');

const pStart = 'const priorityStudents = [';
const pEnd = '];\n\nexport function PriorityPredictionsTable() {';
const pEndCRLF = '];\r\n\r\nexport function PriorityPredictionsTable() {';

const actualPEnd = priorityCode.includes(pEnd) ? pEnd : pEndCRLF;
const pStartIndex = priorityCode.indexOf(pStart);
const pEndIndex = priorityCode.indexOf(actualPEnd);

if (pStartIndex !== -1 && pEndIndex !== -1) {
  const replacement = `import { REAL_STUDENT_COHORT } from '@/data/real-cohort-data';

const priorityStudents = [...REAL_STUDENT_COHORT]
  .sort((a, b) => b.riskScore - a.riskScore)
  .slice(0, 6)
  .map((s) => ({
    id: s.code,
    name: s.name,
    initials: s.initials,
    avatarBg: s.riskStatus === 'High' ? 'bg-red-100 text-red-700' : s.riskStatus === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700',
    meta: \`\${s.cohort} • \${s.department}\`,
    attendance: \`\${s.attendanceRate.toFixed(1)}%\`,
    attendanceNote: s.attendanceRate < 70 ? \`\${s.unexcusedAbsences} unexcused absences\` : s.attendanceRate < 85 ? '1 tardy this month' : 'Consistent on-time',
    attendanceAlert: s.attendanceRate < 75,
    gpa: s.gpa.toFixed(2),
    tierLabel: s.riskClassPill,
    tierType: (s.riskStatus === 'High' ? 'critical' : s.riskStatus === 'Medium' ? 'moderate' : 'low') as 'critical' | 'moderate' | 'low',
    action: s.riskStatus === 'High' ? 'Advisor Intervention Session' : s.riskStatus === 'Medium' ? 'Peer Tutoring & Quiz Review' : 'Maintain Current Plan',
  }));

export function PriorityPredictionsTable() {`;
  priorityCode = priorityCode.substring(0, pStartIndex) + replacement + priorityCode.substring(pEndIndex + actualPEnd.length);
  fs.writeFileSync(priorityTablePath, priorityCode);
  console.log('✓ Updated priority-predictions-table.tsx with real priority students');
} else {
  console.warn('⚠️ Could not locate priorityStudents markers in priority-predictions-table.tsx');
}

// 4. Update src/components/dashboard/audit-intervention-log.tsx
const auditPath = path.resolve(process.cwd(), 'src/components/dashboard/audit-intervention-log.tsx');
let auditCode = fs.readFileSync(auditPath, 'utf8');
auditCode = auditCode.replace('Liam Johnson flagged as High Risk', 'Student 261-33-435 flagged as High Risk');
auditCode = auditCode.replace('Intervention Created for Marcus Vance', 'Intervention Created for Student 241-35-557');
auditCode = auditCode.replace('50 records processed', '100 records processed');
fs.writeFileSync(auditPath, auditCode);
console.log('✓ Updated audit-intervention-log.tsx');

// 5. Update src/app/(dashboard)/prediction/page.tsx
const predictionPagePath = path.resolve(process.cwd(), 'src/app/(dashboard)/prediction/page.tsx');
let predCode = fs.readFileSync(predictionPagePath, 'utf8');

const predPresetsStart = 'const studentPresets: Record<string, StudentPreset> = {';
const predPresetsEnd = '};\n\nexport default function AIPredictionPage() {';
const predPresetsEndCRLF = '};\r\n\r\nexport default function AIPredictionPage() {';

const actualPredEnd = predCode.includes(predPresetsEnd) ? predPresetsEnd : predPresetsEndCRLF;
const predStartIndex = predCode.indexOf(predPresetsStart);
const predEndIndex = predCode.indexOf(actualPredEnd);

if (predStartIndex !== -1 && predEndIndex !== -1) {
  const replacement = `const studentPresets: Record<string, StudentPreset> = {
  '261-33-435': {
    id: '261-33-435',
    name: 'Student 261-33-435',
    major: 'CSE',
    cohort: '2nd Sem',
    credits: 16.0,
    advisor: 'Dr. Aris Thorne',
    office: 'Hall B-216',
    earlyFlags: 'Low Quiz & Formative Consistency',
    flagDate: 'Flagged this week',
    quiz: 5.5,
    assignment: 1.9,
    midterm: 15.1,
    finalExam: 23.5,
    attendance: 4.8,
    presentation: 3.6,
    deficitProbability: 88.5,
  },
  '241-35-557': {
    id: '241-35-557',
    name: 'Student 241-35-557',
    major: 'CSE',
    cohort: '6th Sem',
    credits: 18.0,
    advisor: 'Dr. Aris Thorne',
    office: 'Hall B-216',
    earlyFlags: 'Attendance below 65%',
    flagDate: 'Flagged this week',
    quiz: 5.7,
    assignment: 2.1,
    midterm: 14.6,
    finalExam: 23.0,
    attendance: 4.8,
    presentation: 4.1,
    deficitProbability: 86.2,
  },
  '242-33-536': {
    id: '242-33-536',
    name: 'Student 242-33-536',
    major: 'Software Engineering',
    cohort: '6th Sem',
    credits: 18.0,
    advisor: 'Prof. Sarah Jenkins',
    office: 'Hall C-104',
    earlyFlags: 'Marginal 59.8/100 Total Score',
    flagDate: 'Flagged this week',
    quiz: 7.5,
    assignment: 2.5,
    midterm: 15.5,
    finalExam: 24.2,
    attendance: 5.5,
    presentation: 4.6,
    deficitProbability: 62.0,
  },
  '262-15-706': {
    id: '262-15-706',
    name: 'Student 262-15-706',
    major: 'EEE',
    cohort: '2nd Sem',
    credits: 17.0,
    advisor: 'Prof. Sarah Jenkins',
    office: 'Hall C-104',
    earlyFlags: 'Good Standing (93.4/100 Total)',
    flagDate: 'Verified this week',
    quiz: 14.4,
    assignment: 4.9,
    midterm: 23.5,
    finalExam: 37.5,
    attendance: 5.5,
    presentation: 7.6,
    deficitProbability: 3.5,
  },
};

export default function AIPredictionPage() {`;
  predCode = predCode.substring(0, predStartIndex) + replacement + predCode.substring(predEndIndex + actualPredEnd.length);

  predCode = predCode.replace(
    "const [selectedStudentCode, setSelectedStudentCode] = useState('STU-2024-041');",
    "const [selectedStudentCode, setSelectedStudentCode] = useState('261-33-435');"
  );

  predCode = predCode.replace(
    /Student Marcus Vance cited conflicting[^\n']+/g,
    'Student 261-33-435 cited commuting difficulty and study habit gaps. Recommended for peer tutoring and structured quiz revision sessions.'
  );

  predCode = predCode.replace(
    /Contribution breakdown explaining why Marcus Vance is currently scored at \+91\.4% risk/g,
    'Contribution breakdown explaining why selected student is scored at current risk level'
  );

  // Update option list
  const oldOptionsRegex = /<option value="STU-2024-041">[\s\S]*?<\/option>\s*<option value="STU-2024-114">[\s\S]*?<\/option>/;
  const newOptions = `<option value="261-33-435">
                  261-33-435 • Student 261-33-435 — CSE (2nd Sem)
                </option>
                <option value="241-35-557">
                  241-35-557 • Student 241-35-557 — CSE (6th Sem)
                </option>
                <option value="242-33-536">
                  242-33-536 • Student 242-33-536 — Software Engineering (6th Sem)
                </option>
                <option value="262-15-706">
                  262-15-706 • Student 262-15-706 — EEE (2nd Sem)
                </option>`;
  predCode = predCode.replace(oldOptionsRegex, newOptions);

  fs.writeFileSync(predictionPagePath, predCode);
  console.log('✓ Updated prediction/page.tsx with real student presets');
} else {
  console.warn('⚠️ Could not locate studentPresets markers in prediction/page.tsx');
}

// 6. Update src/app/(dashboard)/recommendations/page.tsx
const recPath = path.resolve(process.cwd(), 'src/app/(dashboard)/recommendations/page.tsx');
let recCode = fs.readFileSync(recPath, 'utf8');

recCode = recCode.replace("studentId: 'STU-88214',\n    studentName: 'Marcus Vance'", "studentId: '261-33-435',\n    studentName: 'Student 261-33-435'");
recCode = recCode.replace("studentId: 'STU-88214',\r\n    studentName: 'Marcus Vance'", "studentId: '261-33-435',\r\n    studentName: 'Student 261-33-435'");

recCode = recCode.replace("studentId: 'STU-94112',\n    studentName: 'Liam Gallagher'", "studentId: '241-35-557',\n    studentName: 'Student 241-35-557'");
recCode = recCode.replace("studentId: 'STU-94112',\r\n    studentName: 'Liam Gallagher'", "studentId: '241-35-557',\r\n    studentName: 'Student 241-35-557'");

recCode = recCode.replace("studentId: 'STU-88129',\n    studentName: 'Devonte Washington'", "studentId: '242-33-536',\n    studentName: 'Student 242-33-536'");
recCode = recCode.replace("studentId: 'STU-88129',\r\n    studentName: 'Devonte Washington'", "studentId: '242-33-536',\r\n    studentName: 'Student 242-33-536'");

fs.writeFileSync(recPath, recCode);
console.log('✓ Updated recommendations/page.tsx with real students');
