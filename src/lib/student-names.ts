/**
 * Deterministic Bangladeshi student full name mapping & university ID helpers.
 * Standard university ID format: Batch-DeptCode-Roll (XXX-XX-XXX), e.g., 261-33-435.
 */

export const BANGLADESHI_STUDENT_NAMES: readonly string[] = [
  'Tanvir Ahmed',
  'Nusrat Jahan',
  'Samiul Islam',
  'Farhana Akter',
  'Mehedi Hasan',
  'Rafiul Karim',
  'Sadia Afrin',
  'Tahmid Chowdhury',
  'Maliha Tabassum',
  'Nayeem Hossain',
  'Tasnim Sultana',
  'Fardin Rahman',
  'Lamia Islam',
  'Rakibul Hasan',
  'Sabiha Yasmin',
  'Mahmudul Hasan',
  'Jannatul Ferdous',
  'Ashfaqur Rahman',
  'Nafisa Anjum',
  'Shafiqul Alam',
  'Mim Akter',
  'Ariful Islam',
  'Samira Khanom',
  'Zarif Hossain',
  'Sumaiya Khatun',
  'Imran Mahmud',
  'Tania Sultana',
  'Sabbir Ahmed',
  'Nabila Chowdhury',
  'Hasibul Islam',
  'Anika Tabassum',
  'Rashedul Karim',
  'Farzana Yasmin',
  'Kazi Nafis',
  'Humayra Kabir',
  'Fahim Faisal',
  'Moushumi Akter',
  'Niaz Morshed',
  'Sinthia Rahman',
  'Redwanul Haque',
  'Ishrat Jahan',
  'Shouvik Das',
  'Fabiha Noshin',
  'Tarek Aziz',
  'Nusrat Sharmin',
  'Mushfiqur Rahman',
  'Raisa Hossain',
  'Ahsan Habib',
  'Zarin Tasnim',
  'Shakib Mahmud',
  'Orpa Rahman',
  'Tareq Mahmud',
  'Mehjabin Chowdhury',
  'Mahfuzur Rahman',
  'Sanjida Islam',
  'Ashikur Rahman',
  'Shaila Parvin',
  'Rezaul Karim',
  'Tanjila Akter',
  'Yasin Arafat',
];

export const CANONICAL_STUDENT_NAMES: Record<string, string> = {
  '232-15-072': 'Ruhul Amin Badsha',
  '253-15-214': 'Ayesha Parvin',
  '253-15-502': 'Mst. Fatema Sultana',
  '263-15-531': 'Muntasir Alam',
  '241-11-946': 'Ariful Ahmed',
  '263-15-896': 'Habibur Rahman',
  '253-35-808': 'Muntasir Siddiqui',
  '251-15-340': 'Tania Akter',
  '243-33-078': 'Israt Akter',
  '263-15-816': 'Rakibul Talukder',
  '261-33-199': 'Al-Amin Islam',
  '253-33-343': 'Raisa Sultana',
  '241-33-044': 'Tanjina Afrin',
  '231-11-130': 'Tasfia Rahman',
  '261-33-435': 'Tanvir Ahmed',
  '241-35-557': 'Nusrat Jahan',
  '242-33-536': 'Samiul Islam',
  '262-15-706': 'Farhana Akter',
  '243-34-601': 'Mehedi Hasan',
  '241-33-118': 'Fardin Rahman',
  '251-15-204': 'Sadia Afrin',
  '233-11-309': 'Tahmid Chowdhury',
  '262-35-145': 'Maliha Tabassum',
  '253-15-869': 'Nayeem Hossain',
  '231-33-750': 'Tasnim Sultana',
  '243-15-324': 'Lamia Islam',
  '231-15-412': 'Rakibul Hasan',
};

const PLACEHOLDER_NAME_REGEX = /^student\b/i;

/**
 * Computes deterministic 2-letter uppercase initials from a student's full name.
 * Falls back cleanly if a single token name is provided.
 */
export function getNameInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0);

  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Deterministically maps a university Student ID (e.g. `261-33-435`) to a realistic
 * Bangladeshi full name whenever no real name is supplied.
 */
export function getBangladeshiStudentName(
  studentId: string,
  providedName?: string | null
): string {
  const cleanedProvided = providedName?.trim();
  if (cleanedProvided && !PLACEHOLDER_NAME_REGEX.test(cleanedProvided)) {
    return cleanedProvided;
  }

  const normalizedId = studentId.trim();
  if (CANONICAL_STUDENT_NAMES[normalizedId]) {
    return CANONICAL_STUDENT_NAMES[normalizedId];
  }

  let hash = 0;
  for (let i = 0; i < normalizedId.length; i++) {
    hash = (hash * 31 + normalizedId.charCodeAt(i)) >>> 0;
  }

  return BANGLADESHI_STUDENT_NAMES[hash % BANGLADESHI_STUDENT_NAMES.length];
}

/**
 * Formats legacy or raw student identifiers into the standard `XXX-XX-XXX` format when needed.
 */
export function formatUniversityStudentId(rawId?: string | null, fallbackIndex = 0): string {
  const trimmed = (rawId ?? '').trim();
  if (/^\d{3}-\d{2}-\d{3}$/.test(trimmed)) {
    return trimmed;
  }

  // Convert legacy `STU...` codes deterministically into `251-15-XXX` format
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length >= 3) {
    const roll = digits.slice(-3).padStart(3, '0');
    return `251-15-${roll}`;
  }

  const roll = String(204 + fallbackIndex).padStart(3, '0');
  return `251-15-${roll}`;
}
