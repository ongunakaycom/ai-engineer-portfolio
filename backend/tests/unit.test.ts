import { describe, expect, it } from "vitest";
import { buildApp } from "../src/app";
import {
  emailDomain,
  isDisposableEmail,
  normalizeEmail,
} from "../src/security/email";
import { isAllowedOrigin } from "../src/security/origin";
import { CvRetriever, tokenize } from "../src/modules/cv/retriever";
import { nextUtcMidnight, utcDateKey } from "../src/lib/time";
import { testConfig } from "./helpers";

describe("disposable email policy", () => {
  it("normalises addresses", () => {
    expect(normalizeEmail("  Engineer@Example.COM ")).toBe("engineer@example.com");
    expect(emailDomain("Engineer@Example.COM")).toBe("example.com");
  });

  it("blocks known disposable domains and their subdomains", () => {
    expect(isDisposableEmail("a@mailinator.com")).toBe(true);
    expect(isDisposableEmail("a@inbox.mailinator.com")).toBe(true);
    expect(isDisposableEmail("a@yopmail.com")).toBe(true);
    expect(isDisposableEmail("a@sub.tempmail.com")).toBe(true);
  });

  it("accepts durable providers and allows runtime extensions", () => {
    expect(isDisposableEmail("engineer@gmail.com")).toBe(false);
    expect(isDisposableEmail("engineer@outlook.com")).toBe(false);
    expect(isDisposableEmail("engineer@company.co.uk")).toBe(false);
    expect(isDisposableEmail("a@blocked.example", new Set(["blocked.example"]))).toBe(true);
  });

  it("rejects malformed domains", () => {
    expect(isDisposableEmail("not-an-email")).toBe(true);
    expect(isDisposableEmail("a@localhost")).toBe(true);
  });
});

describe("origin policy", () => {
  it("accepts configured origins and same-origin requests without an Origin header", () => {
    expect(isAllowedOrigin(undefined, ["http://localhost:3000"])).toBe(true);
    expect(isAllowedOrigin("http://localhost:3000", ["http://localhost:3000"])).toBe(true);
    expect(isAllowedOrigin("http://localhost:3000/", ["http://localhost:3000"])).toBe(true);
  });

  it("rejects unknown or malformed origins", () => {
    expect(isAllowedOrigin("https://evil.example", ["http://localhost:3000"])).toBe(false);
    expect(isAllowedOrigin("not a url", ["http://localhost:3000"])).toBe(false);
  });
});

describe("CV retrieval", () => {
  const retriever = new CvRetriever();

  it("removes stopwords from queries", () => {
    expect(tokenize("What is the Kubernetes and Terraform experience?")).toEqual([
      "kubernetes",
      "terraform",
      "experience",
    ]);
  });

  it("retrieves cloud and platform content for infrastructure questions", () => {
    const results = retriever.retrieve("What is the Kubernetes and Terraform experience?");
    expect(results.length).toBeGreaterThanOrEqual(2);
    expect(results.map((result) => result.title)).toContain("Cloud & Platform Architecture");
  });

  it("retrieves AI systems content for Groq and RAG questions", () => {
    const results = retriever.retrieve("How does Ongun use Groq and retrieval augmented generation?");
    const titles = results.map((result) => result.title);
    expect(titles).toContain("AI Systems Engineering");
  });

  it("retrieves security content for zero-trust questions", () => {
    const results = retriever.retrieve("Describe the zero trust and supply chain security work.");
    const titles = results.map((result) => result.title);
    expect(
      titles.includes("DevSecOps & Security") || titles.includes("Core Competencies"),
    ).toBe(true);
  });

  it("always returns grounding even for an off-topic question", () => {
    const results = retriever.retrieve("quantum basket weaving");
    expect(results.length).toBeGreaterThanOrEqual(2);
    expect(results.every((result) => Number.isFinite(result.score))).toBe(true);
  });
});

describe("UTC quota clock", () => {
  it("buckets by UTC date and resets at the next UTC midnight", () => {
    const date = new Date("2026-12-06T23:30:00.000Z");
    expect(utcDateKey(date)).toBe("2026-12-06");
    expect(nextUtcMidnight(date).toISOString()).toBe("2026-12-07T00:00:00.000Z");
  });
});

describe("environment validation", () => {
  it("defaults the daily quota to three and derives safe cookie settings", () => {
    const config = testConfig();
    expect(config.dailyCvQuestionLimit).toBe(3);
    expect(config.cookieSecure).toBe(false);
    expect(config.signupNotificationEmail).toBe("info@ongunakay.com");
  });

  it("enables secure cookies by default in production", () => {
    const config = testConfig({ NODE_ENV: "production" });
    expect(config.cookieSecure).toBe(true);
    expect(config.isProduction).toBe(true);
  });

  it("rejects invalid configuration loudly", () => {
    expect(() => testConfig({ PORT: "not-a-port" })).toThrow(/Invalid environment configuration/);
  });

  it("reads the MongoDB connection and defaults the database name", () => {
    const config = testConfig({ MONGODB_URI: "mongodb://localhost:27017" });
    expect(config.mongodbUri).toBe("mongodb://localhost:27017");
    expect(config.mongodbDbName).toBe("ai-engineer-portfolio");
  });

  it("fails fast when no repositories are injected and MONGODB_URI is missing", async () => {
    await expect(buildApp({ config: testConfig(), logger: false })).rejects.toThrow(
      /MONGODB_URI is required/,
    );
  });
});
