type Bucket = { tokens: number; updatedAt: number };

const BUCKETS = new Map<string, Bucket>();

const DEFAULTS = {
  capacity: 8,
  refillPerSec: 8 / 300,
};

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  retryAfterSec: number;
}

export function rateLimit(
  key: string,
  opts: { capacity?: number; refillPerSec?: number } = {},
): RateLimitResult {
  const capacity = opts.capacity ?? DEFAULTS.capacity;
  const refillPerSec = opts.refillPerSec ?? DEFAULTS.refillPerSec;
  const now = Date.now();

  const existing = BUCKETS.get(key);
  let tokens = existing ? existing.tokens : capacity;
  if (existing) {
    const dt = (now - existing.updatedAt) / 1000;
    tokens = Math.min(capacity, tokens + dt * refillPerSec);
  }

  if (tokens < 1) {
    BUCKETS.set(key, { tokens, updatedAt: now });
    const retryAfterSec = Math.ceil((1 - tokens) / refillPerSec);
    return { ok: false, remaining: 0, retryAfterSec };
  }

  tokens -= 1;
  BUCKETS.set(key, { tokens, updatedAt: now });

  if (BUCKETS.size > 5_000) {
    const cutoff = now - 60 * 60 * 1000;
    for (const [k, b] of BUCKETS) {
      if (b.updatedAt < cutoff) BUCKETS.delete(k);
    }
  }

  return { ok: true, remaining: Math.floor(tokens), retryAfterSec: 0 };
}

export function clientKey(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]!.trim();
  const real = req.headers.get("x-real-ip");
  if (real) return real.trim();
  return "anon";
}
