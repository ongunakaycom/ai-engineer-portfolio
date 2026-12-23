import { describe, expect, it } from "vitest";
import {
  DEFAULT_SITE_URL,
  absoluteUrl,
  buildJsonLd,
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildRobots,
  buildSitemap,
  getSiteUrl,
  serializeJsonLd,
} from "../lib/seo";

const SITE = "https://portfolio.example.test";

describe("canonical site URL", () => {
  it("falls back to the production origin and strips trailing slashes", () => {
    expect(getSiteUrl(undefined)).toBe(DEFAULT_SITE_URL);
    expect(getSiteUrl("")).toBe(DEFAULT_SITE_URL);
    expect(getSiteUrl("   ")).toBe(DEFAULT_SITE_URL);
    expect(getSiteUrl("https://portfolio.example.test/")).toBe(SITE);
    expect(getSiteUrl("https://portfolio.example.test///")).toBe(SITE);
  });

  it("builds absolute URLs", () => {
    expect(absoluteUrl("/", SITE)).toBe(`${SITE}/`);
    expect(absoluteUrl("/cv", SITE)).toBe(`${SITE}/cv`);
    expect(absoluteUrl("cv", SITE)).toBe(`${SITE}/cv`);
  });
});

describe("llms.txt discovery files", () => {
  it("renders identity, canonical endpoints, projects, and contact details", () => {
    const body = buildLlmsTxt(SITE);
    expect(body).toContain("# Ongun Akay");
    expect(body).toContain("**Location:** Spain");
    expect(body).toContain(`${SITE}/api/cv`);
    expect(body).toContain(`${SITE}/llms-full.txt`);
    expect(body).toContain("https://github.com/ongunakaycom/ai-engineer-portfolio");
    expect(body).toContain("mailto:info@ongunakay.com");
    expect(body).toContain("Workspace Provisioning Demo");
  });

  it("renders the full CV and project catalog", () => {
    const body = buildLlmsFullTxt(SITE);
    expect(body).toContain("## Core Competencies");
    expect(body).toContain("## Professional Summary");
    expect(body).toContain("## Projects");
    expect(body).toContain("Oracle Cloud Enterprise Infrastructure");
    expect(body).toContain("Duobingo");
    expect(body).toContain(`${SITE}/cv`);
  });
});

describe("JSON-LD graph", () => {
  it("includes Person, WebSite, ProfilePage, and SoftwareSourceCode nodes", () => {
    const graph = buildJsonLd(SITE);
    expect(graph["@context"]).toBe("https://schema.org");
    const types = graph["@graph"].map((node) => node["@type"]);
    expect(types).toEqual(["Person", "WebSite", "ProfilePage", "SoftwareSourceCode"]);

    const person = graph["@graph"][0];
    expect(person).toMatchObject({
      "@id": `${SITE}/#person`,
      name: "Ongun Akay",
      url: "https://ongunakay.com",
      address: { "@type": "PostalAddress", addressCountry: "ES" },
    });

    const profilePage = graph["@graph"][2];
    expect(profilePage).toMatchObject({
      "@id": `${SITE}/#profilepage`,
      mainEntity: { "@id": `${SITE}/#person` },
    });

    const repo = graph["@graph"][3];
    expect(repo).toMatchObject({
      "@type": "SoftwareSourceCode",
      codeRepository: "https://github.com/ongunakaycom/ai-engineer-portfolio",
      author: { "@id": `${SITE}/#person` },
    });
  });

  it("escapes script-breaking characters when serialized", () => {
    const serialized = serializeJsonLd({ value: "</script><script>alert(1)</script>" });
    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script>");
    expect(JSON.parse(serialized)).toEqual({ value: "</script><script>alert(1)</script>" });
  });
});

describe("robots and sitemap", () => {
  it("allows AI crawlers on public and CV endpoints while blocking auth/chat", () => {
    const robots = buildRobots(SITE);
    const rules = Array.isArray(robots.rules) ? robots.rules : [robots.rules];
    expect(rules).toHaveLength(2);
    for (const rule of rules) {
      expect(rule.allow).toEqual(["/", "/llms.txt", "/llms-full.txt", "/api/cv"]);
      expect(rule.disallow).toEqual(
        expect.arrayContaining(["/api/auth/", "/api/chat", "/login", "/register", "/verify"]),
      );
    }
    expect(rules[1]?.userAgent).toEqual(
      expect.arrayContaining(["GPTBot", "OAI-SearchBot", "ClaudeBot", "PerplexityBot"]),
    );
    expect(robots.sitemap).toBe(`${SITE}/sitemap.xml`);
    expect(robots.host).toBe(SITE);
  });

  it("lists canonical public routes and excludes noindex auth pages", () => {
    const sitemap = buildSitemap(SITE, new Date("2026-12-06T00:00:00.000Z"));
    const urls = sitemap.map((entry) => entry.url);
    expect(urls).toEqual([
      `${SITE}/`,
      `${SITE}/about`,
      `${SITE}/cv`,
      `${SITE}/projects`,
      `${SITE}/chat`,
      `${SITE}/llms.txt`,
      `${SITE}/llms-full.txt`,
    ]);
    expect(urls.some((url) => /\/(login|register|verify|reset-password)/.test(url))).toBe(false);
  });
});
