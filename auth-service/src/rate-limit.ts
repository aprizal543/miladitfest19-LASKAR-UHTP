type Bucket = { requests: number[]; windowMs: number };

export class InMemoryRateLimiter {
  private readonly buckets = new Map<string, Bucket>();

  constructor(
    private readonly clock: () => number = Date.now,
    private readonly maxKeys = 10_000,
  ) {}

  check(key: string, limit: number, windowMs: number): number | null {
    const now = this.clock();
    const cutoff = now - windowMs;
    let bucket = this.buckets.get(key);
    if (bucket) {
      bucket.requests = bucket.requests.filter((stamp) => stamp > cutoff);
      if (bucket.requests.length === 0) {
        this.buckets.delete(key);
        bucket = undefined;
      }
    }
    if (!bucket) {
      if (this.buckets.size >= this.maxKeys) {
        for (const [existingKey, existing] of this.buckets) {
          existing.requests = existing.requests.filter((stamp) => stamp > now - existing.windowMs);
          if (existing.requests.length === 0) this.buckets.delete(existingKey);
        }
        if (this.buckets.size >= this.maxKeys) return Math.max(1, Math.ceil(windowMs / 1000));
      }
      bucket = { requests: [], windowMs };
      this.buckets.set(key, bucket);
    }
    if (bucket.requests.length >= limit) {
      const oldestRequest = bucket.requests.at(0) ?? now;
      return Math.max(1, Math.ceil((oldestRequest + windowMs - now) / 1000));
    }
    bucket.requests.push(now);
    return null;
  }
}
