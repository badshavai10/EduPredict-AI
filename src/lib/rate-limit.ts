import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const memoryHits = new Map<string, { count: number; resetAt: number }>();

const upstashLimiter =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? new Ratelimit({
        redis: Redis.fromEnv(),
        limiter: Ratelimit.slidingWindow(30, '1 m'),
        analytics: true,
      })
    : null;

export async function checkRateLimit(request: Request): Promise<{ allowed: boolean }> {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    '127.0.0.1';

  if (upstashLimiter) {
    const { success } = await upstashLimiter.limit(ip);
    return { allowed: success };
  }

  const now = Date.now();
  const entry = memoryHits.get(ip);
  if (!entry || now > entry.resetAt) {
    memoryHits.set(ip, { count: 1, resetAt: now + 60_000 });
    return { allowed: true };
  }

  entry.count += 1;
  return { allowed: entry.count <= 60 };
}
