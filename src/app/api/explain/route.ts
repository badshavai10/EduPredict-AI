import { NextResponse } from 'next/server';
import { z } from 'zod';
import { checkRateLimit } from '@/lib/rate-limit';

const ExplainRequestSchema = z.object({
  features: z.record(z.string(), z.number()),
  model: z.string().min(1).default('random_forest'),
});

// Simple in-memory LRU cache (max 100 entries)
const MAX_CACHE = 100;
const shapCache = new Map<string, unknown>();

function getCached(key: string) {
  if (!shapCache.has(key)) return undefined;
  const val = shapCache.get(key);
  shapCache.delete(key);
  shapCache.set(key, val);
  return val;
}

function setCached(key: string, val: unknown) {
  if (shapCache.size >= MAX_CACHE) {
    const firstKey = shapCache.keys().next().value;
    if (firstKey !== undefined) shapCache.delete(firstKey);
  }
  shapCache.set(key, val);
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

    const cacheKey = JSON.stringify(parsed.data);
    const cached = getCached(cacheKey);
    if (cached) {
      return NextResponse.json(cached);
    }

    const mlServiceUrl = process.env.ML_SERVICE_URL || 'http://localhost:8000';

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
        const payload = { available: true, ...data };
        setCached(cacheKey, payload);
        return NextResponse.json(payload);
      }
    } catch {
      // Python FastAPI service is offline
    }

    return NextResponse.json({
      available: false,
      message: 'SHAP explainability service is currently offline. Start ml-service on port 8000 to view live SHAP values.',
      shap_values: [],
    });
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
  }
}
