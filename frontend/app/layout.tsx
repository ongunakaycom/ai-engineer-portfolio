import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { PROFILE } from "@portfolio/shared";
import "./globals.css";
import { AuthProvider } from "@/components/auth-provider";
import { JsonLd } from "@/components/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSiteUrl } from "@/lib/seo";

const siteUrl = getSiteUrl();
const siteName = `${PROFILE.name} — Cloud, DevSecOps & AI Systems`;
const titleDefault = `${PROFILE.name} | Senior Cloud, DevSecOps & AI Systems Architect`;
const description =
  "Production Cloud, DevSecOps & AI Systems Portfolio by Ongun Akay. Featuring Terraform IaC, zero-trust CI/CD, and an authenticated Groq-powered RAG assistant grounded in his CV.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: titleDefault,
    template: `%s | ${PROFILE.name}`,
  },
  description,
  applicationName: `${PROFILE.name} AI Systems Portfolio`,
  authors: [{ name: PROFILE.name, url: PROFILE.website }],
  creator: PROFILE.name,
  publisher: PROFILE.name,
  keywords: [
    "Ongun Akay",
    "Senior Cloud Architect",
    "DevSecOps Engineer",
    "AI Systems Architect",
    "Production RAG Engineering",
    "Platform Engineering",
    "Google Cloud Architect",
    "Terraform IaC",
    "Keyless OIDC CI/CD",
    "Zero Trust",
    "Groq LLM",
    "Fastify Next.js Monorepo",
    "Retrieval-Augmented Generation",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: `${siteUrl}/`,
    siteName,
    title: titleDefault,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: titleDefault,
    description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  category: "technology",
  other: {
    // Country-only geographic metadata (matches the public profile location policy).
    "geo.region": "ES",
    "geo.placename": PROFILE.location,
    "content-language": "en",
    "ai-content-declaration": "human-authored-portfolio-with-grounded-rag",
    "llms-txt": `${siteUrl}/llms.txt`,
  },
};

export const viewport: Viewport = {
  themeColor: "#06080c",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <JsonLd />
      </head>
      <body>
        <AuthProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[var(--lime)] focus:px-4 focus:py-2 focus:text-black"
          >
            Skip to content
          </a>
          <SiteHeader />
          <main id="main" className="min-h-[70vh]">
            {children}
          </main>
          <SiteFooter />
        </AuthProvider>
      </body>
    </html>
  );
}
