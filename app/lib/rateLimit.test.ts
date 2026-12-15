import { createRateLimiter, clearRateLimitStore } from "./rateLimit";

describe("rateLimit", () => {
  beforeEach(() => {
    clearRateLimitStore();
  });

  it("should allow first request", () => {
    const limiter = createRateLimiter({ windowMs: 60000, maxRequests: 5 });
    const result = limiter("test-key");
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(4);
  });

  it("should allow requests up to maxRequests", () => {
    const limiter = createRateLimiter({ windowMs: 60000, maxRequests: 3 });
    expect(limiter("key1").allowed).toBe(true);
    expect(limiter("key1").allowed).toBe(true);
    expect(limiter("key1").allowed).toBe(true);
    expect(limiter("key1").remaining).toBe(0);
  });

  it("should block requests exceeding maxRequests", () => {
    const limiter = createRateLimiter({ windowMs: 60000, maxRequests: 2 });
    limiter("key1");
    limiter("key1");
    const result = limiter("key1");
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
  });

  it("should track different keys separately", () => {
    const limiter = createRateLimiter({ windowMs: 60000, maxRequests: 1 });
    expect(limiter("key1").allowed).toBe(true);
    expect(limiter("key2").allowed).toBe(true);
    expect(limiter("key1").allowed).toBe(false);
    expect(limiter("key2").allowed).toBe(false);
  });

  it("should return resetTime in future", () => {
    const limiter = createRateLimiter({ windowMs: 60000, maxRequests: 1 });
    const result = limiter("key1");
    expect(result.resetTime).toBeGreaterThan(Date.now());
    expect(result.resetTime).toBeLessThanOrEqual(Date.now() + 60000);
  });
});