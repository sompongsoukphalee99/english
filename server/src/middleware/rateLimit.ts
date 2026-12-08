import { createMiddleware } from "hono/factory";

interface Bucket {
  count: number;
  resetAt: number;
}

/**
 * Lightweight sliding-window rate limiter keyed by client IP and route bucket.
 */
export function rateLimit(opts: { windowMs: number; max: number; keyPrefix: string }) {
  const buckets = new Map<string, Bucket>();

  // Periodic cleanup to avoid unbounded memory growth
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [k, b] of buckets.entries()) {
      if (b.resetAt <= now) buckets.delete(k);
    }
  }, Math.max(30_000, opts.windowMs));
  cleanup.unref();

  return createMiddleware(async (c, next) => {
    const ip =
      c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ||
      c.req.header("x-real-ip") ||
      "local";
    const key = `${opts.keyPrefix}:${ip}`;
    const now = Date.now();
    const cur = buckets.get(key);

    if (!cur || cur.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + opts.windowMs });
      await next();
      return;
    }

    if (cur.count >= opts.max) {
      const retrySec = Math.max(1, Math.ceil((cur.resetAt - now) / 1000));
      c.header("Retry-After", String(retrySec));
      return c.json(
        {
          ok: false,
          error: {
            code: "RATE_LIMITED",
            message: `ສົ່ງຄຳຂໍຫຼາຍເກີນໄປ — ກະລຸນາລໍຖ້າ ${retrySec} ວິນາທີແລ້ວລອງໃໝ່`,
          },
        },
        429
      );
    }

    cur.count++;
    await next();
  });
}
