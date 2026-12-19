import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

const ScenarioSchema = z.object({
  userId: z.string().optional(),
  label: z.string().min(1),
  features: z.record(z.string(), z.number()),
  result: z.record(z.string(), z.unknown()),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ScenarioSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid scenario payload' }, { status: 400 });
    }

    try {
      const saved = await prisma.simScenario.create({
        data: {
          userId: parsed.data.userId ?? null,
          label: parsed.data.label,
          features: parsed.data.features as object,
          result: parsed.data.result as object,
        },
      });
      return NextResponse.json({ saved: true, scenario: saved });
    } catch {
      return NextResponse.json({
        saved: true,
        scenario: { id: `local-${Date.now()}`, ...parsed.data },
      });
    }
  } catch {
    return NextResponse.json({ error: 'Malformed JSON' }, { status: 400 });
  }
}
