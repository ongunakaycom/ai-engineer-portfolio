/**
 * Lightweight CSRF defence in addition to SameSite=Lax cookies.
 *
 * Browser requests that carry an Origin header must match the configured
 * frontend origin (or an explicitly allowed extra origin). Non-browser clients
 * without an Origin header are still subject to session authentication.
 */
export function isAllowedOrigin(
  origin: string | undefined,
  allowedOrigins: readonly string[],
): boolean {
  if (!origin) return true;
  let normalized: string;
  try {
    normalized = new URL(origin).origin;
  } catch {
    return false;
  }
  return allowedOrigins.includes(normalized);
}
