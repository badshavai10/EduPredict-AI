import 'dotenv/config';
import fs from 'node:fs';
import { prisma } from '../src/lib/prisma';
import {
  parseStudentAcademicCsv,
  type ParsedAcademicStudentRow,
} from '../src/lib/csv-parser';
import { resolveStudentAcademicCsvPath } from '../src/lib/survey-file';
import { generateRecommendations } from '../src/ml/recommendations/generate-recommendations';
import type {
  ModelAlgorithm,
  RecommendationStatus,
  RecommendationType,
  RiskLevel,
  Role,
  RootCauseTag,
} from '../src/generated/prisma';

function mapRecommendationCategory(category: string, roadmapGroup: string): RecommendationType {
  if (roadmapGroup === 'CRITICAL_IMMEDIATE') return 'CRITICAL_IMMEDIATE';
  if (roadmapGroup === 'HABIT_STUDY_ROUTINE') return 'HABIT_STUDY_ROUTINE';
  if (category === 'ATTENDANCE') return 'ATTENDANCE_INTERVENTION';
  if (category === 'SUPPORT') return 'TUTORING_REFERRAL';
  return 'ACADEMIC_RECOVERY';
}

async function seedFeaturedPredictionsAndRoadmaps(rows: ParsedAcademicStudentRow[]) {
  // Select representative students across all risk tiers (prioritizing critical/high + first survey rows)
  const criticalOrHigh = rows.filter(
    (r) => r.currentRiskLevel === 'CRITICAL' || r.currentRiskLevel === 'HIGH'
  );
  const moderate = rows.filter((r) => r.currentRiskLevel === 'MEDIUM');
  const low = rows.filter((r) => r.currentRiskLevel === 'LOW');

  const featured = [
    ...rows.slice(0, 5),
    ...criticalOrHigh.slice(0, 12),
    ...moderate.slice(0, 5),
    ...low.slice(0, 3),
  ];

  // Deduplicate by studentCode
  const uniqueFeatured = Array.from(
    new Map(featured.map((item) => [item.studentCode, item])).values()
  );

  for (const data of uniqueFeatured) {
    const student = await prisma.student.findUnique({
      where: { studentCode: data.studentCode },
    });
    if (!student) continue;

    // Ensure name is always synced
    if (student.name !== data.name) {
      await prisma.student.update({
        where: { id: student.id },
        data: { name: data.name },
      });
    }

    const predictedOutcome: 'PASS' | 'FAIL' | 'AT_RISK' =
      data.totalScore >= 60 ? 'PASS' : data.totalScore >= 45 ? 'AT_RISK' : 'FAIL';
    const predictedClass = predictedOutcome === 'PASS' ? 1 : 0;
    const riskProbability =
      data.currentRiskLevel === 'CRITICAL'
        ? 0.92
        : data.currentRiskLevel === 'HIGH'
        ? 0.76
        : data.currentRiskLevel === 'MEDIUM'
        ? 0.46
        : 0.08;

    const plan = generateRecommendations(
      {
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
        preferredSupport: data.preferredSupport,
        attendanceRate: data.attendanceRate,
        weeklyStudyHours: data.weeklyStudyHours,
        priorFailures: 0,
        predictedOutcome,
      },
      predictedClass,
      0.93
    );

    const prediction = await prisma.prediction.create({
      data: {
        studentId: student.id,
        algorithm: 'RANDOM_FOREST' as ModelAlgorithm,
        predictedRisk: data.currentRiskLevel as RiskLevel,
        riskProbability,
        confidenceScore: 0.93,
        recoveryTarget: plan.recoveryTarget as any,
        modelVersion: 'v2.4-100mark-rootcause',
      },
    });

    await prisma.recommendation.deleteMany({
      where: { studentId: student.id },
    });

    for (const rec of plan.recommendations.slice(0, 3)) {
      await prisma.recommendation.create({
        data: {
          studentId: student.id,
          predictionId: prediction.id,
          title: rec.title,
          description: rec.description,
          category: mapRecommendationCategory(rec.category, rec.roadmapGroup ?? 'ACADEMIC_RECOVERY'),
          priority: rec.priority,
          status: (rec.status === 'COMPLETED' ? 'COMPLETED' : 'PENDING') as RecommendationStatus,
          actionSteps: rec.suggestedActions as any,
          expectedImpact: `Target Final: ${plan.recoveryTarget.requiredFinalForPass}/40 (Pass) • ${plan.recoveryTarget.requiredFinalForSafe}/40 (Safe 75+)`,
        },
      });
    }
  }

  console.log(`✓ Generated predictions & recovery roadmaps for ${uniqueFeatured.length} representative students.`);
}

async function main() {
  console.log('============================================================');
  console.log('EduPredict-AI — Database Seeding from Student_Academic.csv');
  console.log('============================================================');

  try {
    const csvPath = resolveStudentAcademicCsvPath();
    if (!csvPath) {
      throw new Error(
        'Could not locate Student_Academic.csv in data/raw/, project root, prisma/, or data/.'
      );
    }

    console.log(`Reading dataset from: ${csvPath}`);
    const csvRaw = fs.readFileSync(csvPath, 'utf8');
    const parsed = parseStudentAcademicCsv(csvRaw);
    console.log(
      `Parsed ${parsed.totalRows} student rows (${parsed.detectedFormat}) — LOW: ${parsed.riskBreakdown.LOW}, MEDIUM: ${parsed.riskBreakdown.MEDIUM}, HIGH: ${parsed.riskBreakdown.HIGH}, CRITICAL: ${parsed.riskBreakdown.CRITICAL}`
    );

    // 1. Bulk insert all 5,000 students in chunks of 500
    const batchSize = 500;
    for (let i = 0; i < parsed.records.length; i += batchSize) {
      const chunk = parsed.records.slice(i, i + batchSize);
      await prisma.student.createMany({
        data: chunk.map((r) => ({
          studentCode: r.studentCode,
          name: r.name,
          department: r.department,
          currentSemester: r.currentSemester,
          cumulativeGpa: r.cumulativeGpa,
          quiz: r.quiz,
          assignment: r.assignment,
          midterm: r.midterm,
          final: r.final,
          attendance: r.attendance,
          presentation: r.presentation,
          totalScore: r.totalScore,
          attendanceRate: r.attendanceRate,
          weeklyStudyHours: r.weeklyStudyHours,
          selfStudyHours: r.selfStudyHours,
          revisionFrequency: r.revisionFrequency,
          aiDependency: r.aiDependency,
          preferredSupport: r.preferredSupport,
          primaryRootCause: r.primaryRootCause as RootCauseTag,
          currentRiskLevel: r.currentRiskLevel as RiskLevel,
        })),
        skipDuplicates: true,
      });
      console.log(
        `  ✓ Inserted/verified batch ${Math.floor(i / batchSize) + 1} (${Math.min(i + batchSize, parsed.records.length)}/${parsed.records.length})`
      );
    }

    // 2. Seed Predictions & Personalized Recovery Roadmaps
    await seedFeaturedPredictionsAndRoadmaps(parsed.records);

    // 3. Seed Role-Based Demo User Accounts (CHAIRMAN, ADVISOR, FACULTY, STUDENT)
    console.log('\n--- Seeding Role-Based Demo User Accounts ---');
    const primaryStudent =
      (await prisma.student.findUnique({ where: { studentCode: '232-15-072' } })) ??
      (await prisma.student.findFirst({ orderBy: { createdAt: 'asc' } }));

    const demoUsers = [
      {
        email: 'chairman@edupredict.ai',
        name: 'Prof. Julian Ross',
        role: 'CHAIRMAN' as Role,
        studentId: null,
      },
      {
        email: 'advisor@edupredict.ai',
        name: 'Dr. Aris Thorne',
        role: 'ADVISOR' as Role,
        studentId: null,
      },
      {
        email: 'faculty@edupredict.ai',
        name: 'Dr. Elena Vance',
        role: 'FACULTY' as Role,
        studentId: null,
      },
      {
        email: 'student@edupredict.ai',
        name: primaryStudent?.name || 'Ruhul Amin Badsha',
        role: 'STUDENT' as Role,
        studentId: primaryStudent ? primaryStudent.id : null,
      },
    ];

    for (const u of demoUsers) {
      await prisma.user.upsert({
        where: { email: u.email },
        update: {
          name: u.name,
          role: u.role,
          studentId: u.studentId,
        },
        create: {
          email: u.email,
          name: u.name,
          role: u.role,
          studentId: u.studentId,
        },
      });
      console.log(`  ✓ Demo User [${u.role}] ${u.name} (${u.email}) seeded.`);
    }

    console.log('\n============================================================');
    console.log(`✓ Seeding completed! ${parsed.records.length} students from Student_Academic.csv ready.`);
    console.log('============================================================\n');
  } catch (error: any) {
    console.warn('\n⚠️ Database connection note during seed:');
    console.warn(error?.message || error);
    console.warn(
      '\nℹ️ Note: If PostgreSQL is not yet connected or `pnpm exec prisma db push` has not been run, the app falls back to calibrated local Student_Academic.csv cohort data.'
    );
  } finally {
    await prisma.$disconnect().catch(() => {});
  }
}

main();
