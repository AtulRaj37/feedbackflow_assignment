interface RateLimitRecord {
  tokens: number;
  lastRefill: number;
}

const rateLimitCache = new Map<string, RateLimitRecord>();

/**
 * Checks if a specific client IP has exceeded their request limit.
 * Refills tokens dynamically based on the time elapsed.
 * 
 * @param ip Client IP address to limit
 * @param limit Max tokens allowed in the window (default 10)
 * @param windowMs Time window in milliseconds (default 15 minutes / 900,000ms)
 * @returns boolean true if the request is permitted, false if rate limited
 */
export function isRateLimited(ip: string, limit = 10, windowMs = 900000): boolean {
  const now = Date.now();
  const record = rateLimitCache.get(ip) || { tokens: limit, lastRefill: now };

  // Calculate elapsed time and tokens to refill
  const elapsed = now - record.lastRefill;
  const refillAmount = Math.floor(elapsed * (limit / windowMs));

  if (refillAmount > 0) {
    record.tokens = Math.min(limit, record.tokens + refillAmount);
    record.lastRefill = now;
  }

  if (record.tokens > 0) {
    record.tokens -= 1;
    rateLimitCache.set(ip, record);
    return false; // Not rate limited (allowed)
  }

  rateLimitCache.set(ip, record);
  return true; // Rate limited (denied)
}
