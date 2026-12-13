import { NextResponse } from 'next/server';
import { z } from 'zod';
import { checkRateLimit } from '@/lib/rate-limit';

const ExplainRequestSchema = z.object({
  features: z.record(z.string(), z.number()),
  model: z.string().min(1).default('random_forest'),
});

const FEATURE_BASELINES: Record<string, { baseline: number; weight: number }> = {
  quiz: { baseline: 10, weight: 0.025 },
  assignment: { baseline: 3.5, weight: 0.02 },
  midterm: { baseline: 16, weight: 0.028 },
  final: { baseline: 26, weight: 0.032 },
  attendance: { baseline: 5, weight: 0.03 },
  presentation: { baseline: 5.5, weight: 0.015 },
  studyHours: { baseline: 3, weight: 0.022 },
  previousCgpa: { baseline: 3.0, weight: 0.045 },
};

function computeFallbackShap(features: Record<string, number>, model: string) {
  const shap_values = Object.entries(features).map(([feature, value]) => {
    const meta = FEATURE_BASELINES[feature] ?? { baseline: 50, weight: 0.005 };
    const contribution = Number(((value - meta.baseline) * meta.weight).toFixed(4));
    return { feature, value, contribution };
  });

  shap_values.sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));

  return {
    base_value: 0.5,
    model,
    source: 'fallback-ts',
    shap_values,
  };
}

export async function POST(request: Request) {
  const { allowed } = await checkRateLimit(request);
  if (!allowed) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }
  try {
    const body = await request.json();
    const parsed = ExplainRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request payload', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const mlServiceUrl = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);

      const res = await fetch(`${mlServiceUrl}/explain`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        return NextResponse.json({ ...data, source: 'fastapi-shap' });
      }
    } catch {
      // Gracefully fall back when Python FastAPI service is offline
    }

    return NextResponse.json(computeFallbackShap(parsed.data.features, parsed.data.model));
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
  }
}
