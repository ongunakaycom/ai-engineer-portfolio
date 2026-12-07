import {
  CHAT_QUESTION_MAX_LENGTH,
  CHAT_QUESTION_MIN_LENGTH,
  type ChatResponse,
} from "@portfolio/shared";
import { AppError, validationError } from "../../lib/errors";
import type { AiClient } from "../ai/types";
import { buildRagPrompt, RAG_SYSTEM_INSTRUCTION } from "../cv/prompt";
import { CvRetriever } from "../cv/retriever";
import type { QuotaService } from "../quota/service";

export class ChatService {
  constructor(
    private readonly ai: AiClient | null,
    private readonly retriever: CvRetriever,
    private readonly quota: QuotaService,
    private readonly dailyLimit: number,
  ) {}

  async ask(userId: string, rawQuestion: string): Promise<ChatResponse> {
    if (!this.ai) {
      throw new AppError({
        statusCode: 503,
        code: "AI_NOT_CONFIGURED",
        message: "CV chat is temporarily unavailable because the AI provider is not configured.",
      });
    }

    const question = rawQuestion.trim();
    if (question.length < CHAT_QUESTION_MIN_LENGTH || question.length > CHAT_QUESTION_MAX_LENGTH) {
      throw validationError(
        {
          field: "question",
          minLength: CHAT_QUESTION_MIN_LENGTH,
          maxLength: CHAT_QUESTION_MAX_LENGTH,
        },
        `Ask a question between ${CHAT_QUESTION_MIN_LENGTH} and ${CHAT_QUESTION_MAX_LENGTH} characters.`,
      );
    }

    const consumption = await this.quota.consume(userId);
    if (!consumption.allowed) {
      throw new AppError({
        statusCode: 429,
        code: "QUOTA_EXCEEDED",
        message: `You have used all ${this.dailyLimit} CV questions for today. The quota resets at ${consumption.quota.resetAt}.`,
        details: { quota: consumption.quota },
      });
    }

    try {
      const chunks = this.retriever.retrieve(question);
      const answer = await this.ai.generate({
        systemInstruction: RAG_SYSTEM_INSTRUCTION,
        prompt: buildRagPrompt(question, chunks),
      });

      const citations = Array.from(
        new Map(chunks.map((chunk) => [chunk.id, { id: chunk.id, title: chunk.title }])).values(),
      );

      return {
        answer,
        model: this.ai.model,
        citations,
        quota: await this.quota.getSnapshot(userId),
      };
    } catch (error) {
      // A failed generation should not consume the user's daily allowance.
      await this.quota.refund(userId);
      throw error;
    }
  }
}
