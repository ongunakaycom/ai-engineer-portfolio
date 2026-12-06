import { GoogleGenAI } from "@google/genai";
import type { AppConfig } from "../../config/env";
import { AppError } from "../../lib/errors";
import type { Logger } from "../../lib/logger";
import type { AiClient, AiGenerationInput } from "./types";

export class GeminiClient implements AiClient {
  readonly model: string;
  private readonly client: GoogleGenAI;

  constructor(private readonly config: AppConfig, client?: GoogleGenAI) {
    this.model = config.geminiModel;
    this.client =
      client ??
      (config.aiProvider === "vertex"
        ? new GoogleGenAI({
            vertexai: true,
            project: config.vertexProject,
            location: config.vertexLocation,
          })
        : new GoogleGenAI({ apiKey: config.geminiApiKey }));
  }

  async generate(input: AiGenerationInput): Promise<string> {
    try {
      const response = await this.client.models.generateContent({
        model: this.model,
        contents: input.prompt,
        config: {
          systemInstruction: input.systemInstruction,
          temperature: this.config.aiTemperature,
          maxOutputTokens: this.config.aiMaxOutputTokens,
          topP: 0.9,
        },
      });

      const text = response.text?.trim();
      if (!text) {
        throw new AppError({
          statusCode: 502,
          code: "AI_PROVIDER_ERROR",
          message: "The AI provider returned an empty response. Please try again.",
        });
      }
      return text;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError({
        statusCode: 502,
        code: "AI_PROVIDER_ERROR",
        message: "The AI provider could not complete the request. Please try again shortly.",
        details: undefined,
        expose: true,
      });
    }
  }
}

/**
 * Returns null when no provider credentials are present so the API can return a
 * clear 503 instead of failing on the first user question.
 */
export function createAiClient(config: AppConfig, logger: Logger): AiClient | null {
  if (config.aiProvider === "vertex") {
    if (!config.vertexProject) {
      logger.warn(
        { provider: "vertex" },
        "Vertex AI selected but GOOGLE_CLOUD_PROJECT is missing. CV chat is disabled.",
      );
      return null;
    }
    return new GeminiClient(config);
  }

  if (!config.geminiApiKey) {
    logger.warn(
      { provider: "gemini" },
      "GEMINI_API_KEY is missing. CV chat is disabled until credentials are configured.",
    );
    return null;
  }

  return new GeminiClient(config);
}
