// FIX: Simple in-memory rate limiter for API routes
// In production, use Redis-based rate limiting

interface RateLimitConfig {
  windowMs: number;      // Time window in milliseconds
  maxRequests: number;   // Max requests per window
  keyPrefix?: string;    // Prefix for rate limit keys
}

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const store = new Map<string, RateLimitEntry>();

// Export for testing
export function clearRateLimitStore() {
  store.clear();
}

export function createRateLimiter(config: RateLimitConfig) {
  const { windowMs, maxRequests, keyPrefix = "ratelimit" } = config;

  return function rateLimit(key: string): { allowed: boolean; remaining: number; resetTime: number } {
    const fullKey = `${keyPrefix}:${key}`;
    const now = Date.now();
    const entry = store.get(fullKey);

    if (!entry || now > entry.resetTime) {
      // First request or window expired
      const resetTime = now + windowMs;
      store.set(fullKey, { count: 1, resetTime });
      return { allowed: true, remaining: maxRequests - 1, resetTime };
    }

    if (entry.count >= maxRequests) {
      // Rate limited
      return { allowed: false, remaining: 0, resetTime: entry.resetTime };
    }

    // Increment count
    entry.count++;
    store.set(fullKey, entry);
    return { allowed: true, remaining: maxRequests - entry.count, resetTime: entry.resetTime };
  };
}

// FIX: Pre-configured rate limiters for different endpoints
export const apiRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 60,     // 60 requests per minute
  keyPrefix: "api",
});

export const authRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 100,    // 100 requests per minute (lenient for testing)
  keyPrefix: "auth",
});

export const filterRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 30,     // 30 filter requests per minute
  keyPrefix: "filter",
});

export const searchRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 30,     // 30 search requests per minute
  keyPrefix: "search",
});

// Email-based rate limiter for registration (stricter)
export const emailRateLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  maxRequests: 3,           // 3 registrations per email per hour
  keyPrefix: "email",
});

// Cleanup old entries periodically (run every 5 minutes)
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store.entries()) {
      if (now > entry.resetTime) {
        store.delete(key);
      }
    }
  }, 5 * 60 * 1000);
}