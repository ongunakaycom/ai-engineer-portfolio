import { createHash, randomBytes, randomUUID } from "node:crypto";

/** Generate an opaque, URL-safe token. The raw value never touches the database. */
export function createOpaqueToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

/** Store only a deterministic hash so database dumps cannot be replayed. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function createId(): string {
  return randomUUID();
}
