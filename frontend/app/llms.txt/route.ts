import { NextResponse } from "next/server";
import { buildLlmsTxt, getSiteUrl } from "@/lib/seo";

export function GET() {
  return new NextResponse(buildLlmsTxt(getSiteUrl()), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
