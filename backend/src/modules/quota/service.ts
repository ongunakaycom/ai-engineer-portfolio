import type { QuotaSnapshot } from "@portfolio/shared";
import type { Repositories } from "../../db/repository";
import { nextUtcMidnight, utcDateKey } from "../../lib/time";

export interface ConsumeResult {
  allowed: boolean;
  quota: QuotaSnapshot;
}

/**
 * Server-authoritative daily quota. The counter is incremented with a single
 * conditional update, so concurrent requests cannot exceed the limit.
 */
export class QuotaService {
  constructor(
    private readonly repositories: Repositories,
    private readonly limit: number,
  ) {}

  async getSnapshot(userId: string, now: Date = new Date()): Promise<QuotaSnapshot> {
    const used = Math.max(
      0,
      await this.repositories.usage.getCount(userId, utcDateKey(now)),
    );

    return {
      limit: this.limit,
      used: Math.min(used, this.limit),
      remaining: Math.max(0, this.limit - used),
      resetAt: nextUtcMidnight(now).toISOString(),
    };
  }

  async consume(userId: string, now: Date = new Date()): Promise<ConsumeResult> {
    const allowed = await this.repositories.usage.tryIncrement(
      userId,
      utcDateKey(now),
      this.limit,
      now,
    );
    return { allowed, quota: await this.getSnapshot(userId, now) };
  }

  /** Refund a consumed question when the AI provider fails before answering. */
  async refund(userId: string, now: Date = new Date()): Promise<QuotaSnapshot> {
    await this.repositories.usage.decrement(userId, utcDateKey(now));
    return this.getSnapshot(userId, now);
  }
}
