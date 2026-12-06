const UTC = "UTC";

/** Human-readable quota reset relative to now, always expressed in UTC. */
export function formatQuotaReset(resetAt: string, now: Date = new Date()): string {
  const target = new Date(resetAt);
  if (Number.isNaN(target.getTime())) return "Resets at the next UTC day";

  const diffMs = target.getTime() - now.getTime();
  if (diffMs <= 0) return "Resets now";

  const totalMinutes = Math.ceil(diffMs / 60_000);
  if (totalMinutes < 60) return `Resets in ${totalMinutes}m`;

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes === 0 ? `Resets in ${hours}h` : `Resets in ${hours}h ${minutes}m`;
}

export function formatIsoDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: UTC,
  }).format(date);
}

export function formatUtcTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: UTC,
  }).format(date)} UTC`;
}

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return count === 1 ? singular : plural;
}
