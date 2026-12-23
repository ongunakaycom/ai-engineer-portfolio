import type { MetadataRoute } from "next";
import {
  CAPABILITY_GROUPS,
  CV_SECTIONS,
  IMPACT_METRICS,
  PRINCIPLES,
  PROFILE,
  PROJECTS,
} from "@portfolio/shared";

/** Canonical production origin used when `NEXT_PUBLIC_SITE_URL` is not set. */
export const DEFAULT_SITE_URL = "https://ai-engineer-portfolio-plum.vercel.app";

export const REPOSITORY_URL = "https://github.com/ongunakaycom/ai-engineer-portfolio";

/** Resolve the public site origin without a trailing slash. */
export function getSiteUrl(raw: string | undefined = process.env.NEXT_PUBLIC_SITE_URL): string {
  const value = raw?.trim();
  return (value && value.length > 0 ? value : DEFAULT_SITE_URL).replace(/\/+$/, "");
}

export function absoluteUrl(path: string, siteUrl: string = getSiteUrl()): string {
  if (path === "/" || path === "") return `${siteUrl}/`;
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Routes that are crawlable by search and AI answer engines. Auth flows and
 * authenticated API calls stay out of crawl budgets and are marked `noindex`.
 */
export const PUBLIC_ROUTES = ["/", "/about", "/cv", "/projects", "/chat", "/llms.txt", "/llms-full.txt"] as const;

export const DISALLOWED_CRAWL_PATHS = [
  "/api/auth/",
  "/api/chat",
  "/login",
  "/register",
  "/verify",
  "/forgot-password",
  "/reset-password",
] as const;

export const AI_CRAWLER_USER_AGENTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
] as const;

export function buildRobots(siteUrl: string = getSiteUrl()): MetadataRoute.Robots {
  const disallow = [...DISALLOWED_CRAWL_PATHS];
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/llms.txt", "/llms-full.txt", "/api/cv"],
        disallow,
      },
      {
        userAgent: [...AI_CRAWLER_USER_AGENTS],
        allow: ["/", "/llms.txt", "/llms-full.txt", "/api/cv"],
        disallow,
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}

export function buildSitemap(
  siteUrl: string = getSiteUrl(),
  lastModified: Date = new Date(),
): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl("/", siteUrl), lastModified, changeFrequency: "monthly", priority: 1 },
    { url: absoluteUrl("/about", siteUrl), lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/cv", siteUrl), lastModified, changeFrequency: "monthly", priority: 0.9 },
    { url: absoluteUrl("/projects", siteUrl), lastModified, changeFrequency: "monthly", priority: 0.9 },
    { url: absoluteUrl("/chat", siteUrl), lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/llms.txt", siteUrl), lastModified, changeFrequency: "weekly", priority: 0.6 },
    { url: absoluteUrl("/llms-full.txt", siteUrl), lastModified, changeFrequency: "weekly", priority: 0.5 },
  ];
}

export function buildJsonLd(siteUrl: string = getSiteUrl()) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${siteUrl}/#person`,
        name: PROFILE.name,
        jobTitle: PROFILE.title,
        description: PROFILE.summary,
        url: PROFILE.website,
        email: `mailto:${PROFILE.email}`,
        address: {
          "@type": "PostalAddress",
          addressCountry: "ES",
        },
        sameAs: [PROFILE.website, PROFILE.github, PROFILE.linkedin],
        knowsAbout: [...PROFILE.knowsAbout],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: `${PROFILE.name} — ${PROFILE.shortTitle}`,
        description: PROFILE.summary,
        publisher: { "@id": `${siteUrl}/#person` },
        inLanguage: "en",
      },
      {
        "@type": "ProfilePage",
        "@id": `${siteUrl}/#profilepage`,
        url: `${siteUrl}/`,
        name: `${PROFILE.name} — Senior Cloud, DevSecOps & AI Systems Architect`,
        mainEntity: { "@id": `${siteUrl}/#person` },
        isPartOf: { "@id": `${siteUrl}/#website` },
      },
      {
        "@type": "SoftwareSourceCode",
        "@id": `${siteUrl}/#repo`,
        name: "ai-engineer-portfolio",
        description:
          "Production TypeScript monorepo for the portfolio and authenticated grounded CV RAG assistant.",
        codeRepository: REPOSITORY_URL,
        programmingLanguage: ["TypeScript", "Node.js"],
        runtimePlatform: "Node.js 22 / Next.js 16 / Fastify 5",
        author: { "@id": `${siteUrl}/#person` },
        license: "https://opensource.org/licenses/MIT",
      },
    ],
  };
}

/** Serialize JSON-LD safely for inline embedding in `<script>`. */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function projectLinks() {
  return PROJECTS.map((project) => {
    const link = project.repo ?? project.demo ?? "";
    return `- **${project.name}**${project.category ? ` (${project.category})` : ""}: ${project.description}${
      link ? ` [Source/Demo](${link})` : ""
    } — Stack: ${project.stack.join(", ")}`;
  }).join("\n");
}

export function buildLlmsTxt(siteUrl: string = getSiteUrl()): string {
  const canonical = absoluteUrl("/", siteUrl);
  return `# ${PROFILE.name} — ${PROFILE.title}

> ${PROFILE.summary}

## Identity & Positioning
- **Name:** ${PROFILE.name}
- **Role:** ${PROFILE.title}
- **Location:** ${PROFILE.location} (EU / Remote & Hybrid)
- **Primary Domains:** Cloud Architecture (GCP, AWS, Azure, Terraform IaC), DevSecOps & Platform Engineering (zero-trust CI/CD, supply-chain security, policy-as-code), Production AI Systems (grounded RAG, deterministic retrieval, citation enforcement, quota-controlled inference).
- **Availability:** ${PROFILE.availability}

## Canonical Endpoints for Agents & Crawlers
- Portfolio Home: ${canonical}
- Public Structured CV JSON API: ${absoluteUrl("/api/cv", siteUrl)}
- Full Markdown CV & Profile: ${absoluteUrl("/llms-full.txt", siteUrl)}
- CV Page: ${absoluteUrl("/cv", siteUrl)}
- Projects: ${absoluteUrl("/projects", siteUrl)}
- Interactive Grounded CV Chat (requires verified email): ${absoluteUrl("/chat", siteUrl)}
- Source Repository: ${REPOSITORY_URL}
- Primary Domain: ${PROFILE.website}

## Impact Highlights
${IMPACT_METRICS.map((metric) => `- ${metric.value} — ${metric.label}`).join("\n")}

## Core Capabilities
${CAPABILITY_GROUPS.map((group) => `- **${group.title}:** ${group.items.join("; ")}`).join("\n")}

## Selected Projects
${projectLinks()}

## Contact & Profiles
- Website: ${PROFILE.website}
- GitHub: ${PROFILE.github}
- LinkedIn: ${PROFILE.linkedin}
- Email: mailto:${PROFILE.email}
`;
}

export function buildLlmsFullTxt(siteUrl: string = getSiteUrl()): string {
  const cv = CV_SECTIONS.map(
    (section) =>
      `## ${section.title}\n\n${section.summary}\n\n${section.bullets.map((bullet) => `- ${bullet}`).join("\n")}`,
  ).join("\n\n");

  const principles = PRINCIPLES.map((principle) => `- **${principle.title}:** ${principle.body}`).join("\n");

  return `# ${PROFILE.name} — Full Profile, CV & Projects

> ${PROFILE.tagline}

Canonical home: ${absoluteUrl("/", siteUrl)}
Structured CV JSON: ${absoluteUrl("/api/cv", siteUrl)}
CV page: ${absoluteUrl("/cv", siteUrl)}
Projects page: ${absoluteUrl("/projects", siteUrl)}
Location: ${PROFILE.location}
Email: ${PROFILE.email}
Website: ${PROFILE.website}
GitHub: ${PROFILE.github}
LinkedIn: ${PROFILE.linkedin}

## Summary

${PROFILE.summary}

## Impact Metrics

${IMPACT_METRICS.map((metric) => `- **${metric.value}** — ${metric.label}`).join("\n")}

## Capabilities

${CAPABILITY_GROUPS.map((group) => `### ${group.title}\n\n${group.items.map((item) => `- ${item}`).join("\n")}`).join("\n\n")}

## Working Principles

${principles}

${cv}

## Projects

${PROJECTS.map((project) => {
  const lines = [
    `### ${project.name}${project.category ? ` — ${project.category}` : ""}`,
    "",
    project.description,
    "",
    `- Stack: ${project.stack.join(", ")}`,
  ];
  if (project.repo) lines.push(`- Repository: ${project.repo}`);
  if (project.demo) lines.push(`- Demo: ${project.demo}`);
  return lines.join("\n");
}).join("\n\n")}
`;
}
