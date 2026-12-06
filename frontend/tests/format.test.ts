import { describe, expect, it } from "vitest";
import {
  formatIsoDate,
  formatQuotaReset,
  formatUtcTime,
  initials,
  pluralize,
} from "../lib/format";

describe("quota formatting", () => {
  const now = new Date("2026-12-06T10:00:00.000Z");

  it("formats minute-level resets", () => {
    expect(formatQuotaReset("2026-12-06T10:00:00.000Z", now)).toBe("Resets now");
    expect(formatQuotaReset("2026-12-06T10:12:30.000Z", now)).toBe("Resets in 13m");
  });

  it("formats hour-level resets", () => {
    expect(formatQuotaReset("2026-12-06T14:00:00.000Z", now)).toBe("Resets in 4h");
    expect(formatQuotaReset("2026-12-06T14:30:00.000Z", now)).toBe("Resets in 4h 30m");
  });

  it("handles the next UTC midnight", () => {
    expect(formatQuotaReset("2026-12-07T00:00:00.000Z", now)).toBe("Resets in 14h");
  });

  it("degrades gracefully for invalid input", () => {
    expect(formatQuotaReset("not-a-date", now)).toBe("Resets at the next UTC day");
  });
});

describe("display helpers", () => {
  it("formats dates and times in UTC", () => {
    expect(formatIsoDate("2026-12-06T23:30:00.000Z")).toBe("06 Dec 2026");
    expect(formatUtcTime("2026-12-06T23:30:00.000Z")).toBe("23:30 UTC");
  });

  it("derives initials", () => {
    expect(initials("Ongun Akay")).toBe("OA");
    expect(initials("engineer@example.com")).toBe("E");
  });

  it("pluralizes correctly", () => {
    expect(pluralize(1, "question")).toBe("question");
    expect(pluralize(2, "question")).toBe("questions");
  });
});
