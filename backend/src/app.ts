import Fastify, { type FastifyInstance } from "fastify";
import cookie from "@fastify/cookie";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import { CV_SECTIONS, PROFILE } from "@portfolio/shared";
import { loadConfig, type AppConfig } from "./config/env";
import type { Repositories } from "./db/repository";
import { createMongoRepositories } from "./db/mongo-repositories";
import { AppError, forbiddenOrigin } from "./lib/errors";
import type { Logger } from "./lib/logger";
import { createRequireUser } from "./http/session";
import { SessionService } from "./modules/auth/session";
import { AuthService } from "./modules/auth/service";
import { registerAuthRoutes } from "./modules/auth/routes";
import { QuotaService } from "./modules/quota/service";
import { CvRetriever } from "./modules/cv/retriever";
import { ChatService } from "./modules/chat/service";
import { registerChatRoutes } from "./modules/chat/routes";
import { createAiClient } from "./modules/ai/groq";
import type { AiClient } from "./modules/ai/types";
import { createEmailService } from "./services/email/mailer";
import type { EmailService } from "./services/email/types";
import { isAllowedOrigin } from "./security/origin";

export const SERVICE_VERSION = "2.0.0";

export interface BuildAppOptions {
  config?: AppConfig;
  repositories?: Repositories;
  emailService?: EmailService;
  aiClient?: AiClient | null;
  logger?: boolean;
}

const REDACT_PATHS = [
  "req.headers.authorization",
  "req.headers.cookie",
  "res.headers['set-cookie']",
  "req.body.password",
  "req.body.token",
];

export async function buildApp(options: BuildAppOptions = {}): Promise<FastifyInstance> {
  const config = options.config ?? loadConfig();

  const app = Fastify({
    logger:
      options.logger ??
      (config.nodeEnv === "test"
        ? false
        : {
            level: config.logLevel,
            redact: { paths: REDACT_PATHS, censor: "[redacted]" },
          }),
    trustProxy: config.trustProxy,
    bodyLimit: 64 * 1024,
  });

  const logger = app.log as unknown as Logger;

  let repositories = options.repositories;
  if (!repositories) {
    if (!config.mongodbUri) {
      throw new Error(
        "MONGODB_URI is required. Set it in the environment or pass repositories to buildApp().",
      );
    }
    repositories = await createMongoRepositories(
      config.mongodbUri,
      config.mongodbDbName,
      logger,
    );
  }
  const repos = repositories;

  await app.register(helmet, {
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: "same-site" },
  });
  await app.register(cookie);
  await app.register(rateLimit, {
    global: true,
    max: config.rateLimitMax,
    timeWindow: "1 minute",
    errorResponseBuilder: (_request, context) => ({
      error: {
        code: "RATE_LIMITED",
        message: `Too many requests. Retry in ${Math.ceil(context.ttl / 1000)} seconds.`,
      },
    }),
  });

  app.addHook("onRequest", async (request) => {
    if (!["POST", "PUT", "PATCH", "DELETE"].includes(request.method)) return;
    if (!request.url.startsWith("/api/")) return;
    const origin = request.headers.origin;
    if (typeof origin === "string" && !isAllowedOrigin(origin, config.allowedOrigins)) {
      throw forbiddenOrigin();
    }
  });

  app.addHook("onSend", async (request, reply) => {
    if (
      request.url.startsWith("/api/auth") ||
      request.url.startsWith("/api/chat")
    ) {
      reply.header("cache-control", "no-store");
      reply.header("x-robots-tag", "noindex, nofollow");
    }
  });

  const emailService = options.emailService ?? createEmailService(config, logger);
  const aiClient =
    options.aiClient !== undefined ? options.aiClient : createAiClient(config, logger);
  const sessions = new SessionService(repos, config);
  const auth = new AuthService(repos, config, sessions, emailService, logger);
  const quota = new QuotaService(repos, config.dailyCvQuestionLimit);
  const chat = new ChatService(
    aiClient,
    new CvRetriever(),
    quota,
    config.dailyCvQuestionLimit,
  );
  const requireUser = createRequireUser(config, sessions);

  registerAuthRoutes(app, config, auth);
  registerChatRoutes(app, config, requireUser, chat, quota);

  app.get("/api/health", async (_request, reply) => {
    try {
      await repos.ping();
    } catch (error) {
      app.log.error({ err: error }, "Database health check failed");
      return reply.code(503).send({
        status: "degraded",
        service: "portfolio-backend",
        version: SERVICE_VERSION,
        timestamp: new Date().toISOString(),
      });
    }

    return reply.send({
      status: "ok",
      service: "portfolio-backend",
      version: SERVICE_VERSION,
      database: "ok",
      timestamp: new Date().toISOString(),
    });
  });

  app.get("/api/cv", async (_request, reply) => {
    reply.header("cache-control", "public, max-age=300, s-maxage=3600");
    reply.header("x-robots-tag", "index, follow");
    return reply.send({
      profile: {
        name: PROFILE.name,
        title: PROFILE.title,
        summary: PROFILE.summary,
      },
      sections: CV_SECTIONS,
    });
  });

  app.setNotFoundHandler(async (_request, reply) => {
    return reply.code(404).send({
      error: {
        code: "NOT_FOUND",
        message: "The requested API endpoint does not exist.",
      },
    });
  });

  app.setErrorHandler(async (error, request, reply) => {
    if (error instanceof AppError) {
      if (error.statusCode >= 500) {
        request.log.error({ err: error, code: error.code }, "Request failed");
      }
      return reply.code(error.statusCode).send({
        error: {
          code: error.code,
          message: error.expose ? error.message : "An unexpected error occurred.",
          ...(error.details === undefined ? {} : { details: error.details }),
        },
      });
    }

    request.log.error({ err: error }, "Unhandled request error");
    return reply.code(500).send({
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected error occurred.",
      },
    });
  });

  app.addHook("onClose", async () => {
    await repos.close();
  });

  return app;
}
