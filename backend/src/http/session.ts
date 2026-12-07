import type { FastifyReply, FastifyRequest } from "fastify";
import type { AuthUser } from "@portfolio/shared";
import type { AppConfig } from "../config/env";
import { unauthenticated } from "../lib/errors";
import type { SessionRecord } from "../modules/auth/session";
import type { SessionService } from "../modules/auth/session";

export interface RequestMeta {
  ip: string | null;
  userAgent: string | null;
}

export function requestMeta(request: FastifyRequest): RequestMeta {
  return {
    ip: request.ip ?? null,
    userAgent: request.headers["user-agent"] ?? null,
  };
}

export function setSessionCookie(
  reply: FastifyReply,
  config: AppConfig,
  session: SessionRecord,
): void {
  reply.setCookie(config.sessionCookieName, session.token, {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: "lax",
    path: "/",
    expires: session.expiresAt,
    maxAge: Math.max(0, Math.floor((session.expiresAt.getTime() - Date.now()) / 1000)),
  });
}

export function clearSessionCookie(reply: FastifyReply, config: AppConfig): void {
  reply.clearCookie(config.sessionCookieName, {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: "lax",
    path: "/",
  });
}

export function sessionToken(request: FastifyRequest, config: AppConfig): string | undefined {
  return request.cookies[config.sessionCookieName];
}

export function createRequireUser(
  config: AppConfig,
  sessions: SessionService,
): (request: FastifyRequest) => Promise<AuthUser> {
  return async (request: FastifyRequest): Promise<AuthUser> => {
    const token = sessionToken(request, config);
    if (!token) throw unauthenticated();
    const user = await sessions.resolve(token);
    if (!user) throw unauthenticated("Your session has expired. Sign in again.");
    return user;
  };
}
