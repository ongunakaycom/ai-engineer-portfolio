import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { PROFILE } from "@portfolio/shared";
import "./globals.css";
import { AuthProvider } from "@/components/auth-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://ai-engineer-portfolio-plum.vercel.app";
const description =
  "Portfolio of Ongun Akay — Senior Cloud, DevSecOps & AI Systems Architect / Engineer. Secure cloud platforms, zero-trust delivery, and production AI systems powered by Gemini.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${PROFILE.name} — Senior Cloud, DevSecOps & AI Systems Architect`,
    template: `%s | ${PROFILE.name}`,
  },
  description,
  keywords: [
    "Cloud Architect",
    "DevSecOps Engineer",
    "AI Systems Architect",
    "Platform Engineering",
    "Site Reliability Engineering",
    "Kubernetes",
    "Terraform",
    "Zero Trust",
    "Gemini",
    "Retrieval-Augmented Generation",
    "Ongun Akay",
  ],
  authors: [{ name: PROFILE.name, url: PROFILE.website }],
  creator: PROFILE.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: PROFILE.name,
    title: `${PROFILE.name} — Senior Cloud, DevSecOps & AI Systems Architect`,
    description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${PROFILE.name} — Senior Cloud, DevSecOps & AI Systems Architect`,
    description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: "#06080c",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: PROFILE.name,
    url: PROFILE.website,
    email: PROFILE.email,
    jobTitle: PROFILE.title,
    description: PROFILE.summary,
    sameAs: [PROFILE.github, PROFILE.linkedin],
    knowsAbout: PROFILE.knowsAbout,
  };

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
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
