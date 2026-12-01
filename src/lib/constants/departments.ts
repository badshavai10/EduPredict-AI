/**
 * Daffodil International University (DIU) — Official 30 Academic Departments across 5 Faculties
 */

export type DiuFacultyCode = 'FSIT' | 'FE' | 'FBE' | 'FHLS' | 'FHSS';

export interface DiuDepartment {
  code: string;
  name: string;
  fullLabel: string;
  faculty: string;
  facultyCode: DiuFacultyCode;
  idCode: string; // Two-digit DIU Student ID department code (Batch-DeptCode-Roll)
}

export const DIU_DEPARTMENTS: readonly DiuDepartment[] = [
  // 1. Faculty of Science & Information Technology (FSIT) — 7 Departments
  {
    code: 'CSE',
    name: 'Computer Science and Engineering',
    fullLabel: 'Computer Science and Engineering (CSE)',
    faculty: 'Faculty of Science & Information Technology (FSIT)',
    facultyCode: 'FSIT',
    idCode: '15',
  },
  {
    code: 'SWE',
    name: 'Software Engineering',
    fullLabel: 'Software Engineering (SWE)',
    faculty: 'Faculty of Science & Information Technology (FSIT)',
    facultyCode: 'FSIT',
    idCode: '35',
  },
  {
    code: 'CIS',
    name: 'Computing and Information System',
    fullLabel: 'Computing and Information System (CIS)',
    faculty: 'Faculty of Science & Information Technology (FSIT)',
    facultyCode: 'FSIT',
    idCode: '16',
  },
  {
    code: 'MCT',
    name: 'Multimedia and Creative Technology',
    fullLabel: 'Multimedia and Creative Technology (MCT)',
    faculty: 'Faculty of Science & Information Technology (FSIT)',
    facultyCode: 'FSIT',
    idCode: '17',
  },
  {
    code: 'ITM',
    name: 'Information Technology and Management',
    fullLabel: 'Information Technology and Management (ITM)',
    faculty: 'Faculty of Science & Information Technology (FSIT)',
    facultyCode: 'FSIT',
    idCode: '18',
  },
  {
    code: 'ESDM',
    name: 'Environmental Science and Disaster Management',
    fullLabel: 'Environmental Science and Disaster Management (ESDM)',
    faculty: 'Faculty of Science & Information Technology (FSIT)',
    facultyCode: 'FSIT',
    idCode: '19',
  },
  {
    code: 'PESS',
    name: 'Physical Education and Sports Science',
    fullLabel: 'Physical Education and Sports Science (PESS)',
    faculty: 'Faculty of Science & Information Technology (FSIT)',
    facultyCode: 'FSIT',
    idCode: '20',
  },

  // 2. Faculty of Engineering (FE) — 5 Departments
  {
    code: 'EEE',
    name: 'Electrical and Electronic Engineering',
    fullLabel: 'Electrical and Electronic Engineering (EEE)',
    faculty: 'Faculty of Engineering (FE)',
    facultyCode: 'FE',
    idCode: '33',
  },
  {
    code: 'ETE',
    name: 'Electronics and Telecommunication Engineering',
    fullLabel: 'Electronics and Telecommunication Engineering (ETE)',
    faculty: 'Faculty of Engineering (FE)',
    facultyCode: 'FE',
    idCode: '34',
  },
  {
    code: 'CE',
    name: 'Civil Engineering',
    fullLabel: 'Civil Engineering (CE)',
    faculty: 'Faculty of Engineering (FE)',
    facultyCode: 'FE',
    idCode: '31',
  },
  {
    code: 'TE',
    name: 'Textile Engineering',
    fullLabel: 'Textile Engineering (TE)',
    faculty: 'Faculty of Engineering (FE)',
    facultyCode: 'FE',
    idCode: '32',
  },
  {
    code: 'ARCH',
    name: 'Architecture',
    fullLabel: 'Architecture (ARCH)',
    faculty: 'Faculty of Engineering (FE)',
    facultyCode: 'FE',
    idCode: '36',
  },

  // 3. Faculty of Business & Entrepreneurship (FBE) — 8 Departments
  {
    code: 'BBA',
    name: 'Business Administration',
    fullLabel: 'Business Administration (BBA)',
    faculty: 'Faculty of Business & Entrepreneurship (FBE)',
    facultyCode: 'FBE',
    idCode: '11',
  },
  {
    code: 'MGT',
    name: 'Management',
    fullLabel: 'Management (MGT)',
    faculty: 'Faculty of Business & Entrepreneurship (FBE)',
    facultyCode: 'FBE',
    idCode: '12',
  },
  {
    code: 'RE',
    name: 'Real Estate',
    fullLabel: 'Real Estate (RE)',
    faculty: 'Faculty of Business & Entrepreneurship (FBE)',
    facultyCode: 'FBE',
    idCode: '13',
  },
  {
    code: 'THM',
    name: 'Tourism and Hospitality Management',
    fullLabel: 'Tourism and Hospitality Management (THM)',
    faculty: 'Faculty of Business & Entrepreneurship (FBE)',
    facultyCode: 'FBE',
    idCode: '14',
  },
  {
    code: 'IE',
    name: 'Innovation and Entrepreneurship',
    fullLabel: 'Innovation and Entrepreneurship (IE)',
    faculty: 'Faculty of Business & Entrepreneurship (FBE)',
    facultyCode: 'FBE',
    idCode: '24',
  },
  {
    code: 'FB',
    name: 'Finance and Banking',
    fullLabel: 'Finance and Banking (FB)',
    faculty: 'Faculty of Business & Entrepreneurship (FBE)',
    facultyCode: 'FBE',
    idCode: '25',
  },
  {
    code: 'ACC',
    name: 'Accounting',
    fullLabel: 'Accounting (ACC)',
    faculty: 'Faculty of Business & Entrepreneurship (FBE)',
    facultyCode: 'FBE',
    idCode: '26',
  },
  {
    code: 'MKT',
    name: 'Marketing',
    fullLabel: 'Marketing (MKT)',
    faculty: 'Faculty of Business & Entrepreneurship (FBE)',
    facultyCode: 'FBE',
    idCode: '27',
  },

  // 4. Faculty of Health & Life Sciences (FHLS) — 5 Departments
  {
    code: 'PHARM',
    name: 'Pharmacy',
    fullLabel: 'Pharmacy (PHARM)',
    faculty: 'Faculty of Health & Life Sciences (FHLS)',
    facultyCode: 'FHLS',
    idCode: '41',
  },
  {
    code: 'PH',
    name: 'Public Health',
    fullLabel: 'Public Health (PH)',
    faculty: 'Faculty of Health & Life Sciences (FHLS)',
    facultyCode: 'FHLS',
    idCode: '42',
  },
  {
    code: 'NFE',
    name: 'Nutrition and Food Engineering',
    fullLabel: 'Nutrition and Food Engineering (NFE)',
    faculty: 'Faculty of Health & Life Sciences (FHLS)',
    facultyCode: 'FHLS',
    idCode: '43',
  },
  {
    code: 'AGS',
    name: 'Agricultural Science',
    fullLabel: 'Agricultural Science (AGS)',
    faculty: 'Faculty of Health & Life Sciences (FHLS)',
    facultyCode: 'FHLS',
    idCode: '44',
  },
  {
    code: 'GEB',
    name: 'Genetic Engineering and Biotechnology',
    fullLabel: 'Genetic Engineering and Biotechnology (GEB)',
    faculty: 'Faculty of Health & Life Sciences (FHLS)',
    facultyCode: 'FHLS',
    idCode: '45',
  },

  // 5. Faculty of Humanities & Social Sciences (FHSS) — 5 Departments
  {
    code: 'ENG',
    name: 'English',
    fullLabel: 'English (ENG)',
    faculty: 'Faculty of Humanities & Social Sciences (FHSS)',
    facultyCode: 'FHSS',
    idCode: '22',
  },
  {
    code: 'LAW',
    name: 'Law',
    fullLabel: 'Law (LAW)',
    faculty: 'Faculty of Humanities & Social Sciences (FHSS)',
    facultyCode: 'FHSS',
    idCode: '21',
  },
  {
    code: 'JMC',
    name: 'Journalism, Media and Communication',
    fullLabel: 'Journalism, Media and Communication (JMC)',
    faculty: 'Faculty of Humanities & Social Sciences (FHSS)',
    facultyCode: 'FHSS',
    idCode: '23',
  },
  {
    code: 'DS',
    name: 'Development Studies',
    fullLabel: 'Development Studies (DS)',
    faculty: 'Faculty of Humanities & Social Sciences (FHSS)',
    facultyCode: 'FHSS',
    idCode: '28',
  },
  {
    code: 'ISLM',
    name: 'Information Science and Library Management',
    fullLabel: 'Information Science and Library Management (ISLM)',
    faculty: 'Faculty of Humanities & Social Sciences (FHSS)',
    facultyCode: 'FHSS',
    idCode: '29',
  },
];

export const DIU_FACULTIES: Array<{
  facultyCode: DiuFacultyCode;
  faculty: string;
  departments: DiuDepartment[];
}> = (['FSIT', 'FE', 'FBE', 'FHLS', 'FHSS'] as DiuFacultyCode[]).map((facultyCode) => {
  const departments = DIU_DEPARTMENTS.filter((d) => d.facultyCode === facultyCode);
  return {
    facultyCode,
    faculty: departments[0].faculty,
    departments,
  };
});

/**
 * Finds a matching DIU department by short code, full name, or full label.
 */
export function findDiuDepartment(input?: string | null): DiuDepartment | undefined {
  const q = (input ?? '').trim().toLowerCase();
  if (!q) return undefined;

  return DIU_DEPARTMENTS.find(
    (d) =>
      d.code.toLowerCase() === q ||
      d.name.toLowerCase() === q ||
      d.fullLabel.toLowerCase() === q
  );
}

/**
 * Normalizes a department string to its clean DIU short code (e.g., `CSE`, `SWE`) when matched.
 */
export function normalizeDepartmentValue(input: string): string {
  const match = findDiuDepartment(input);
  return match ? match.code : input.trim();
}

/**
 * Returns a contextual Student ID format hint with the matching DIU department code.
 */
export function getStudentIdHintForDepartment(deptInput?: string): {
  idCode: string;
  sampleId: string;
  hintText: string;
} {
  const dept = findDiuDepartment(deptInput);
  const idCode = dept?.idCode ?? '15';
  const deptCode = dept?.code ?? 'CSE';
  const sampleId = `241-${idCode}-104`;
  return {
    idCode,
    sampleId,
    hintText: `DIU Format: Batch-${idCode}-Roll (e.g. ${sampleId} for ${deptCode})`,
  };
}

/**
 * Matches a student's department string against a filter value (supporting both code & full name).
 */
export function matchesDepartmentFilter(studentDept: string, filterValue: string): boolean {
  if (!filterValue || filterValue.startsWith('All ')) return true;

  const normalizedStudent = studentDept.trim().toLowerCase();
  const normalizedFilter = filterValue.trim().toLowerCase();
  if (normalizedStudent === normalizedFilter || normalizedStudent.includes(normalizedFilter)) {
    return true;
  }

  const matchedFilterDept = findDiuDepartment(filterValue);
  const matchedStudentDept = findDiuDepartment(studentDept);
  if (matchedFilterDept && matchedStudentDept) {
    return matchedFilterDept.code === matchedStudentDept.code;
  }

  if (matchedFilterDept) {
    return (
      normalizedStudent.includes(matchedFilterDept.code.toLowerCase()) ||
      normalizedStudent.includes(matchedFilterDept.name.toLowerCase())
    );
  }

  return false;
}
