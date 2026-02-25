/**
 * Token bucket rate limiter.
 * BOJ API docs warn against high-frequency access; this enforces conservative limits.
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class RateLimiter {
  private tokens: number;
  private lastRefill: number;
  private queue: Promise<void> = Promise.resolve();

  constructor(
    private capacity: number = 5,
    private refillRate: number = 1, // tokens per second
  ) {
    if (!Number.isFinite(capacity) || capacity <= 0) {
      throw new Error("RateLimiter capacity must be a positive number.");
    }
    if (!Number.isFinite(refillRate) || refillRate <= 0) {
      throw new Error("RateLimiter refillRate must be a positive number.");
    }

    this.tokens = capacity;
    this.lastRefill = Date.now();
  }

  async acquire(): Promise<void> {
    // Serialize token acquisition to avoid over-issuing tokens under concurrency.
    const prev = this.queue;
    let releaseQueue!: () => void;
    this.queue = new Promise<void>((resolve) => {
      releaseQueue = resolve;
    });

    await prev;
    try {
      await this.acquireToken();
    } finally {
      releaseQueue();
    }
  }

  private async acquireToken(): Promise<void> {
    while (true) {
      this.refill();
      if (this.tokens >= 1) {
        this.tokens -= 1;
        return;
      }

      const waitMs = Math.max(1, ((1 - this.tokens) / this.refillRate) * 1000);
      await sleep(waitMs);
    }
  }

  private refill(): void {
    const now = Date.now();
    const elapsed = (now - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillRate);
    this.lastRefill = now;
  }
}
