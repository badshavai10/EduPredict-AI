import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { REAL_STUDENT_COHORT } from '@/data/real-cohort-data';

function toRiskLevel(score: number): string {
  if (score >= 75) return 'CRITICAL';
  if (score >= 55) return 'HIGH';
  if (score >= 35) return 'MEDIUM';
  return 'LOW';
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const department = searchParams.get('department') || 'ALL';
  const risk = searchParams.get('risk') || 'ALL';

  try {
    const where: Record<string, unknown> = {};
    if (department !== 'ALL') where.department = department;

    const students = await prisma.student.findMany({
      where,
      take: 120,
      include: {
        predictions: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    if (students.length > 0) {
      const mapped = students
        .map((s) => {
          const latest = s.predictions[0];
          const score = latest ? Math.round(latest.riskProbability * 100) : 25;
          const level = latest ? String(latest.predictedRisk) : toRiskLevel(score);
          return {
            id: s.id,
            studentId: s.id,
            name: s.name,
            department: s.department,
            semester: s.currentSemester ?? 'Fall 2024',
            cgpa: (s as { gpa?: number }).gpa ?? 3.0,
            riskScore: score,
            riskLevel: level,
          };
        })
        .filter((s) => risk === 'ALL' || s.riskLevel === risk);

      return NextResponse.json({ source: 'prisma', students: mapped });
    }
  } catch {
    // Graceful fallback when database is offline
  }

  const filtered = REAL_STUDENT_COHORT.filter((s) => {
    const level = toRiskLevel(s.riskScore);
    const matchDept = department === 'ALL' || s.department === department;
    const matchRisk = risk === 'ALL' || level === risk;
    return matchDept && matchRisk;
  }).slice(0, 120);

  return NextResponse.json({
    source: 'cohort-fallback',
    students: filtered.map((s) => ({
      id: s.id,
      studentId: s.id,
      name: s.name,
      department: s.department,
      semester: 'Fall 2024',
      cgpa: s.gpa,
      riskScore: s.riskScore,
      riskLevel: toRiskLevel(s.riskScore),
    })),
  });
}
