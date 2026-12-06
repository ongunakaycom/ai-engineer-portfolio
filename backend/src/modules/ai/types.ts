export interface AiGenerationInput {
  systemInstruction: string;
  prompt: string;
}

export interface AiClient {
  readonly model: string;
  generate(input: AiGenerationInput): Promise<string>;
}
