import type { FastifyInstance } from "fastify";
import type { AuthUser } from "@portfolio/shared";
import type { FastifyRequest } from "fastify";
import type { AppConfig } from "../../config/env";
import { parse, questionSchema } from "../../http/validation";
import type { ChatService } from "./service";
import type { QuotaService } from "../quota/service";

export function registerChatRoutes(
  app: FastifyInstance,
  config: AppConfig,
  requireUser: (request: FastifyRequest) => Promise<AuthUser>,
  chat: ChatService,
  quota: QuotaService,
): void {
  app.get("/api/chat/quota", async (request, reply) => {
    const user = await requireUser(request);
    return reply.send(await quota.getSnapshot(user.id));
  });

  app.post(
    "/api/chat",
    { config: { rateLimit: { max: config.chatRateLimitMax, timeWindow: "1 minute" } } },
    async (request, reply) => {
      const user = await requireUser(request);
      const body = parse(questionSchema, request.body);
      const result = await chat.ask(user.id, body.question);
      return reply.send(result);
    },
  );
}
