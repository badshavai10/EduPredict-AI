import supabaseAdmin from '@/lib/supabase-admin';
import prisma from '@/lib/prisma';
import { REAL_STUDENT_COHORT } from '@/data/real-cohort-data';
import { diagnoseRootCauses } from '@/ml/recommendations/rules';
import type { StudentFormValues } from '@/validations/student.schema';

export class StudentService {
  public static async getAllStudents() {
    // 1. Try Prisma DB if connected
    try {
      const prismaStudents = await prisma.student.findMany({
        include: {
          academicRecords: true,
          predictions: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
        orderBy: { studentCode: 'asc' },
      });
      if (prismaStudents && prismaStudents.length > 0) {
        return prismaStudents;
      }
    } catch {
      // Fall through to Supabase
    }

    // 2. Try Supabase
    try {
      const { data, error } = await supabaseAdmin
        .from('students')
        .select('*, academic_records(*), predictions(*)')
        .order('studentCode', { ascending: true });

      if (!error && data && data.length > 0) {
        return data;
      }
    } catch {
      // Fall through to local cohort
    }

    // 3. Fallback to calibrated local cohort
    return REAL_STUDENT_COHORT.map((s) => ({
      id: s.id,
      studentCode: s.code,
      name: s.name,
      initials: s.initials,
      department: s.department,
      currentSemester: parseInt(s.cohort, 10) || 4,
      cumulativeGpa: s.gpa,
      quiz: s.quiz,
      assignment: s.assignment,
      midterm: s.midterm,
      final: s.final,
      attendance: s.attendance,
      presentation: s.presentation,
      totalScore: s.totalScore,
      attendanceRate: s.attendanceRate,
      weeklyStudyHours: s.lmsWeeklyHours,
      selfStudyHours: s.lmsWeeklyHours / 7,
      revisionFrequency: 'WEEKLY',
      aiDependency: 'MODERATE',
      preferredSupport: 'PEER_TUTORING',
      primaryRootCause: s.riskStatus === 'High' ? 'Exam & Conceptual Gap' : 'Balanced Standing',
      priorFailures: 0,
      currentRiskLevel: s.riskStatus === 'High' ? 'HIGH' : s.riskStatus === 'Medium' ? 'MEDIUM' : 'LOW',
      academicRecords: [],
      predictions: [],
    }));
  }

  public static async getStudentById(id: string) {
    // 1. Try Prisma
    try {
      const prismaStudent = await prisma.student.findUnique({
        where: { id },
        include: {
          academicRecords: true,
          predictions: true,
          recommendations: true,
        },
      });
      if (prismaStudent) return prismaStudent;
    } catch {
      // Fall through
    }

    // 2. Try Supabase
    try {
      const { data } = await supabaseAdmin
        .from('students')
        .select('*, academic_records(*), predictions(*), recommendations(*)')
        .eq('id', id)
        .single();
      if (data) return data;
    } catch {
      // Fall through
    }

    // 3. Local cohort match
    const local = REAL_STUDENT_COHORT.find((s) => s.id === id || s.code === id);
    if (local) {
      return {
        id: local.id,
        studentCode: local.code,
        name: local.name,
        initials: local.initials,
        department: local.department,
        currentSemester: parseInt(local.cohort, 10) || 4,
        cumulativeGpa: local.gpa,
        quiz: local.quiz,
        assignment: local.assignment,
        midterm: local.midterm,
        final: local.final,
        attendance: local.attendance,
        presentation: local.presentation,
        totalScore: local.totalScore,
        attendanceRate: local.attendanceRate,
        weeklyStudyHours: local.lmsWeeklyHours,
        selfStudyHours: local.lmsWeeklyHours / 7,
        revisionFrequency: 'WEEKLY',
        aiDependency: 'MODERATE',
        preferredSupport: 'PEER_TUTORING',
        primaryRootCause: local.riskStatus === 'High' ? 'Exam & Conceptual Gap' : 'Balanced Standing',
        priorFailures: 0,
        currentRiskLevel: local.riskStatus === 'High' ? 'HIGH' : local.riskStatus === 'Medium' ? 'MEDIUM' : 'LOW',
        academicRecords: [],
        predictions: [],
        recommendations: [],
      };
    }
    return null;
  }

  public static async createStudent(data: StudentFormValues) {
    const totalScore = Number(
      (
        data.quiz +
        data.assignment +
        data.midterm +
        data.final +
        data.attendance +
        data.presentation
      ).toFixed(2)
    );

    let currentRiskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
    if (totalScore < 45 || data.attendance < 3.0 || data.final < 14) {
      currentRiskLevel = 'CRITICAL';
    } else if (totalScore < 60 || data.midterm < 11 || data.attendance < 3.5) {
      currentRiskLevel = 'HIGH';
    } else if (totalScore < 75) {
      currentRiskLevel = 'MEDIUM';
    }

    const diagnosis = diagnoseRootCauses({
      studentCode: data.studentCode,
      quiz: data.quiz,
      assignment: data.assignment,
      midterm: data.midterm,
      final: data.final,
      attendance: data.attendance,
      presentation: data.presentation,
      selfStudyHours: data.selfStudyHours,
      revisionFrequency: data.revisionFrequency,
      aiDependency: data.aiDependency,
      predictedOutcome: currentRiskLevel === 'LOW' ? 'PASS' : currentRiskLevel === 'MEDIUM' ? 'AT_RISK' : 'FAIL',
    });

    const payload = {
      studentCode: data.studentCode,
      department: data.department,
      currentSemester: data.currentSemester,
      cumulativeGpa: data.cumulativeGpa,
      quiz: data.quiz,
      assignment: data.assignment,
      midterm: data.midterm,
      final: data.final,
      attendance: data.attendance,
      presentation: data.presentation,
      totalScore,
      attendanceRate: data.attendanceRate ?? (data.attendance / 7) * 100,
      weeklyStudyHours: data.weeklyStudyHours ?? 14,
      selfStudyHours: data.selfStudyHours ?? 2.5,
      revisionFrequency: data.revisionFrequency ?? 'WEEKLY',
      aiDependency: data.aiDependency ?? 'MODERATE',
      preferredSupport: data.preferredSupport ?? 'PEER_TUTORING',
      primaryRootCause: diagnosis.primary,
      priorFailures: data.priorFailures ?? 0,
      currentRiskLevel,
    };

    // Try Prisma first
    try {
      const created = await prisma.student.create({
        data: payload as any,
      });
      if (created) return created;
    } catch {
      // Fall through to Supabase
    }

    try {
      const { data: created } = await supabaseAdmin
        .from('students')
        .insert(payload)
        .select()
        .single();
      if (created) return created;
    } catch {
      // Fall through
    }

    return { id: `stu-${Date.now()}`, ...payload };
  }
}
