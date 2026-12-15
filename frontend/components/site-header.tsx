"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { PROFILE } from "@portfolio/shared";
import { useAuth } from "@/components/auth-provider";
import { Icon } from "@/components/icons";
import { initials } from "@/lib/format";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/cv", label: "CV" },
  { href: "/projects", label: "Projects" },
  { href: "/chat", label: "Chat" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await logout();
      setOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <header className="no-print sticky top-0 z-50 border-b border-[var(--line)] bg-[rgba(6,8,12,0.82)] backdrop-blur-xl">
      <div className="page flex min-h-[68px] items-center justify-between gap-4">
        <Link href="/" className="group flex items-center gap-3" aria-label="Ongun Akay home">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(200,241,105,0.35)] bg-[rgba(200,241,105,0.08)] font-mono text-xs font-semibold text-[var(--lime)]">
            OA
          </span>
          <span className="hidden flex-col leading-tight sm:flex">
            <span className="text-sm font-semibold tracking-tight">{PROFILE.name}</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--faint)]">
              Cloud · DevSecOps · AI
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {links.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3 py-2 text-sm transition ${
                  active
                    ? "bg-white/[0.06] text-[var(--text)]"
                    : "text-[var(--muted)] hover:bg-white/[0.03] hover:text-[var(--text)]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {loading ? (
            <span className="h-9 w-28 animate-pulse rounded-lg bg-white/[0.04]" />
          ) : user ? (
            <>
              <span className="flex items-center gap-2 rounded-lg border border-[var(--line)] bg-white/[0.02] px-3 py-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[rgba(200,241,105,0.12)] font-mono text-[10px] font-bold text-[var(--lime)]">
                  {initials(user.name ?? user.email)}
                </span>
                <span className="max-w-[150px] truncate text-xs text-[var(--muted)]">
                  {user.email}
                </span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={signingOut}
                className="btn btn-ghost"
              >
                {signingOut ? "Signing out…" : "Sign out"}
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost">
                Sign in
              </Link>
              <Link href="/register" className="btn btn-primary">
                Create account
              </Link>
            </>
          )}
        </div>

        {/* The wrapper owns the responsive hide: the unlayered .btn rule sets
            display, which would otherwise beat Tailwind's md:hidden utility. */}
        <div className="md:hidden">
          <button
            type="button"
            className="btn btn-ghost"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <Icon name={open ? "close" : "menu"} size={20} />
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-nav" className="border-t border-[var(--line)] md:hidden">
          <div className="page flex flex-col gap-2 py-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm text-[var(--muted)] hover:bg-white/[0.04] hover:text-[var(--text)]"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 border-t border-[var(--line)] pt-3">
              {user ? (
                <div className="flex flex-col gap-2">
                  <span className="px-3 text-xs text-[var(--muted)]">{user.email}</span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={signingOut}
                    className="btn btn-secondary"
                  >
                    {signingOut ? "Signing out…" : "Sign out"}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="btn btn-secondary"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setOpen(false)}
                    className="btn btn-primary"
                  >
                    Create account
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
