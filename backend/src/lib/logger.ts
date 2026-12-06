/**
 * Minimal logger contract compatible with Fastify/Pino and simple test fakes.
 */
export interface Logger {
  info: (payload: Record<string, unknown>, message?: string) => void;
  warn: (payload: Record<string, unknown>, message?: string) => void;
  error: (payload: Record<string, unknown>, message?: string) => void;
  debug: (payload: Record<string, unknown>, message?: string) => void;
}
