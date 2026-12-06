import Link from "next/link";
import { PROFILE } from "@portfolio/shared";
import { Icon } from "@/components/icons";

export function SiteFooter() {
  return (
    <footer className="no-print border-t border-[var(--line)] py-10">
      <div className="page flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-md">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--faint)]">
            {PROFILE.name}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            Senior Cloud, DevSecOps & AI Systems Architect / Engineer. Building secure
            platforms and production AI systems.
          </p>
          <p className="mt-3 font-mono text-[10px] text-[var(--faint)]">
            © {new Date().getFullYear()} {PROFILE.name}. All rights reserved.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a href={`mailto:${PROFILE.email}`} className="chip">
            <Icon name="mail" size={13} /> {PROFILE.email}
          </a>
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            className="chip"
          >
            <Icon name="github" size={13} /> GitHub
          </a>
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="chip"
          >
            <Icon name="linkedin" size={13} /> LinkedIn
          </a>
          <Link href="/chat" className="chip chip-accent">
            Chat with my CV
          </Link>
        </div>
      </div>
    </footer>
  );
}
