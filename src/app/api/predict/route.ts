import { NextResponse } from 'next/server';
import { z } from 'zod';
import { checkRateLimit } from '@/lib/rate-limit';

const PredictSchema = z.object({
  attendance: z.number().min(0).max(100),
  studyHours: z.number().min(0).max(60),
  assignmentCompletion: z.number().min(0).max(100),
  cgpa: z.number().min(0).max(4),
  previousExamScore: z.number().min(0).max(100),
});

export async function POST(request: Request) {
  const { allowed } = await checkRateLimit(request);
  if (!allowed) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }
  try {
    const body = await request.json();
    const parsed = PredictSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid simulation parameters', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { attendance, studyHours, assignmentCompletion, cgpa, previousExamScore } = parsed.data;

    const score =
      (attendance / 100) * 20 +
      Math.min(1, studyHours / 25) * 15 +
      (assignmentCompletion / 100) * 15 +
      (cgpa / 4) * 25 +
      (previousExamScore / 100) * 25;

    const passProbability = Math.max(5, Math.min(99, Math.round(score)));
    const confidence = Math.max(78, Math.min(98, Math.round(80 + (passProbability / 100) * 16)));

    let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
    if (passProbability < 45) riskLevel = 'CRITICAL';
    else if (passProbability < 60) riskLevel = 'HIGH';
    else if (passProbability < 75) riskLevel = 'MEDIUM';

    return NextResponse.json({
      passProbability,
      confidence,
      riskLevel,
    });
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
  }
}
