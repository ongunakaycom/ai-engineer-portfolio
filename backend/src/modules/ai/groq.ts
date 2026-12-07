import type { AppConfig } from "../../config/env";
import { AppError } from "../../lib/errors";
import type { Logger } from "../../lib/logger";
import type { AiClient, AiGenerationInput } from "./types";

const GROQ_CHAT_COMPLETIONS_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_TIMEOUT_MS = 30_000;

interface GroqChatCompletion {
  choices?: Array<{ message?: { content?: string | null } }>;
}

function providerError(message: string): AppError {
  return new AppError({
    statusCode: 502,
    code: "AI_PROVIDER_ERROR",
    message,
    expose: true,
  });
}

export class GroqClient implements AiClient {
  readonly model: string;

  constructor(private readonly config: AppConfig) {
    this.model = config.groqModel;
  }

  async generate(input: AiGenerationInput): Promise<string> {
    const body: Record<string, unknown> = {
      model: this.model,
      messages: [
        { role: "system", content: input.systemInstruction },
        { role: "user", content: input.prompt },
      ],
      temperature: this.config.aiTemperature,
      max_tokens: this.config.aiMaxOutputTokens,
      top_p: 0.9,
    };

    // Groq's GPT-OSS models spend tokens on reasoning by default. Low effort is
    // enough for grounded CV answers and keeps latency and token usage down.
    if (this.model.includes("gpt-oss")) {
      body.reasoning_effort = "low";
    }

    let response: Response;
    try {
      response = await fetch(GROQ_CHAT_COMPLETIONS_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.config.groqApiKey ?? ""}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(GROQ_TIMEOUT_MS),
      });
    } catch {
      throw providerError("The AI provider could not be reached. Please try again shortly.");
    }

    if (!response.ok) {
      throw providerError(
        "The AI provider could not complete the request. Please try again shortly.",
      );
    }

    let data: GroqChatCompletion;
    try {
      data = (await response.json()) as GroqChatCompletion;
    } catch {
      throw providerError("The AI provider returned an unreadable response. Please try again.");
    }

    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) {
      throw providerError("The AI provider returned an empty response. Please try again.");
    }
    return text;
  }
}

/**
 * Returns null when the API key is absent so the API can return a clear 503
 * instead of failing on the first user question.
 */
export function createAiClient(config: AppConfig, logger: Logger): AiClient | null {
  if (!config.groqApiKey) {
    logger.warn(
      { provider: "groq" },
      "GROQ_API_KEY is missing. CV chat is disabled until credentials are configured.",
    );
    return null;
  }

  return new GroqClient(config);
}
