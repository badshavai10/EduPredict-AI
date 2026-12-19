import { describe, it, expect } from 'vitest';
import { mapStudentToSimFeatures } from '@/app/(dashboard)/simulator/page';
import { REAL_STUDENT_COHORT } from '@/data/real-cohort-data';

describe('Simulator slider mapping', () => {
  it('maps a cohort student into bounded SimFeatures', () => {
    const student = REAL_STUDENT_COHORT[0];
    const mapped = mapStudentToSimFeatures(student);

    expect(mapped.attendance).toBeGreaterThanOrEqual(0);
    expect(mapped.attendance).toBeLessThanOrEqual(100);
    expect(mapped.cgpa).toBeGreaterThanOrEqual(0);
    expect(mapped.cgpa).toBeLessThanOrEqual(4);
    expect(mapped.previousExamScore).toBeGreaterThanOrEqual(0);
    expect(mapped.previousExamScore).toBeLessThanOrEqual(100);
  });
});
