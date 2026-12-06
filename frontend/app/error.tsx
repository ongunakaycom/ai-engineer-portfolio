"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface the digest in the browser console without leaking internals to the UI.
    console.error("Unhandled UI error", error.digest);
  }, [error]);

  return (
    <div className="page flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-mono text-sm text-[var(--danger)]">Unexpected error</p>
      <h1 className="h2 mt-4">Something went wrong.</h1>
      <p className="lede mt-3 text-center">
        The page could not be rendered. Retry the request, or return to the home page.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-primary">
          Try again
        </button>
        <Link href="/" className="btn btn-secondary">
          Home
        </Link>
      </div>
    </div>
  );
}
