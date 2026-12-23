import { buildJsonLd, serializeJsonLd } from "@/lib/seo";

/**
 * Unified structured data graph for search and answer engines.
 * `application/ld+json` blocks are inert data and intentionally allowed by CSP.
 */
export function JsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildJsonLd()) }}
    />
  );
}
