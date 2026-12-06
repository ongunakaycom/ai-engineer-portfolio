import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-mono text-sm text-[var(--lime)]">404</p>
      <h1 className="h2 mt-4">This route does not exist.</h1>
      <p className="lede mt-3 text-center">
        The page may have moved, or the link may be incorrect. Try the CV, the chat demo, or
        the home page.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">
          Home
        </Link>
        <Link href="/cv" className="btn btn-secondary">
          CV
        </Link>
        <Link href="/chat" className="btn btn-secondary">
          Chat with my CV
        </Link>
      </div>
    </div>
  );
}
