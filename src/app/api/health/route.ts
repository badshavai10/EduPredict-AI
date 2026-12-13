import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  let dbStatus: 'connected' | 'disconnected' = 'disconnected';
  let mlStatus: 'up' | 'down' = 'down';

  try {
    await prisma.$queryRaw`SELECT 1`;
    dbStatus = 'connected';
  } catch {
    dbStatus = 'disconnected';
  }

  const mlServiceUrl = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(`${mlServiceUrl}/health`, { signal: controller.signal });
    clearTimeout(timeoutId);
    if (res.ok) mlStatus = 'up';
  } catch {
    mlStatus = 'down';
  }

  return NextResponse.json(
    {
      status: 'ok',
      db: dbStatus,
      ml: mlStatus,
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
