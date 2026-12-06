import type { QuotaSnapshot } from "@portfolio/shared";
import type { Db } from "../../db/database";
import { nextUtcMidnight, utcDateKey } from "../../lib/time";

interface UsageRow {
  question_count: number;
}

export interface ConsumeResult {
  allowed: boolean;
  quota: QuotaSnapshot;
}

/**
 * Server-authoritative daily quota. The counter is incremented with a single
 * conditional UPDATE inside a transaction, so concurrent requests cannot
 * exceed the limit.
 */
export class QuotaService {
  constructor(
    private readonly db: Db,
    private readonly limit: number,
  ) {}

  getSnapshot(userId: string, now: Date = new Date()): QuotaSnapshot {
    const date = utcDateKey(now);
    const row = this.db
      .prepare("SELECT question_count FROM cv_usage WHERE user_id = ? AND usage_date = ?")
      .get(userId, date) as UsageRow | undefined;

    const used = Math.max(0, row?.question_count ?? 0);
    return {
      limit: this.limit,
      used: Math.min(used, this.limit),
      remaining: Math.max(0, this.limit - used),
      resetAt: nextUtcMidnight(now).toISOString(),
    };
  }

  consume(userId: string, now: Date = new Date()): ConsumeResult {
    const date = utcDateKey(now);

    const consumeTransaction = this.db.transaction((): boolean => {
      this.db
        .prepare(
          `INSERT INTO cv_usage (user_id, usage_date, question_count)
           VALUES (?, ?, 0)
           ON CONFLICT(user_id, usage_date) DO NOTHING`,
        )
        .run(userId, date);

      const result = this.db
        .prepare(
          `UPDATE cv_usage
           SET question_count = question_count + 1
           WHERE user_id = ? AND usage_date = ? AND question_count < ?`,
        )
        .run(userId, date, this.limit);

      return result.changes === 1;
    });

    const allowed = consumeTransaction();
    return { allowed, quota: this.getSnapshot(userId, now) };
  }

  /** Refund a consumed question when the AI provider fails before answering. */
  refund(userId: string, now: Date = new Date()): QuotaSnapshot {
    const date = utcDateKey(now);
    this.db
      .prepare(
        `UPDATE cv_usage
         SET question_count = question_count - 1
         WHERE user_id = ? AND usage_date = ? AND question_count > 0`,
      )
      .run(userId, date);
    return this.getSnapshot(userId, now);
  }
}
