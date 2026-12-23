import Link from "next/link";
import { CV_SECTIONS, IMPACT_METRICS, PROFILE } from "@portfolio/shared";
import { CvPrintButton } from "@/components/cv-print-button";
import { Icon } from "@/components/icons";

export const metadata = {
  alternates: { canonical: "/cv" },
  title: "CV",
  description:
    "Full CV of Ongun Akay — Senior Cloud, DevSecOps & AI Systems Architect / Engineer. Cloud architecture, platform security, and production AI systems.",
};

export default function CvPage() {
  return (
    <div className="page">
      <section className="pb-12 pt-16 md:pt-24">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Curriculum vitae</p>
            <h1 className="display mt-5">
              Ongun Akay<span className="text-[var(--lime)]">.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-lg font-medium tracking-tight text-[var(--text)]">
              {PROFILE.title}
            </p>
            <p className="lede mt-3">{PROFILE.summary}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a href={`mailto:${PROFILE.email}`} className="chip">
                <Icon name="mail" size={12} /> {PROFILE.email}
              </a>
              <span className="chip">
                <Icon name="user" size={12} /> {PROFILE.location}
              </span>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="chip"
              >
                <Icon name="github" size={12} /> github.com/ongunakaycom
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="chip"
              >
                <Icon name="linkedin" size={12} /> linkedin.com/in/ongunakay
              </a>
            </div>
          </div>
          <CvPrintButton />
        </div>
      </section>

      <section className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--line)] md:grid-cols-4">
        {IMPACT_METRICS.map((metric) => (
          <div key={metric.label} className="bg-[var(--bg-soft)] p-5">
            <p className="font-mono text-2xl font-semibold tracking-tight text-[var(--lime)]">
              {metric.value}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{metric.label}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-8 py-14 lg:grid-cols-[0.28fr_0.72fr]">
        <aside className="no-print lg:sticky lg:top-24 lg:self-start">
          <p className="mono-label">Sections</p>
          <nav className="mt-4 flex flex-wrap gap-1.5 lg:flex-col lg:items-start" aria-label="CV sections">
            {CV_SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="rounded-md px-2 py-1.5 text-xs text-[var(--muted)] transition hover:bg-white/[0.04] hover:text-[var(--text)]"
              >
                {section.title}
              </a>
            ))}
          </nav>
          <div className="mt-6 rounded-xl border border-[var(--line)] bg-white/[0.02] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--faint)]">
              Ask the assistant
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
              Three grounded questions per day for verified users.
            </p>
            <Link href="/chat" className="link-underline mt-3 inline-block text-xs font-medium">
              Chat with my CV →
            </Link>
          </div>
        </aside>

        <div className="space-y-4">
          {CV_SECTIONS.map((section) => (
            <article key={section.id} id={section.id} className="panel scroll-mt-24 p-7">
              <header className="mb-4 border-b border-[var(--line)] pb-4">
                <h2 className="text-lg font-semibold tracking-tight">{section.title}</h2>
                <p className="mt-1 text-sm text-[var(--faint)]">{section.summary}</p>
              </header>
              <div className="prose-cv">
                <ul>
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}

          <div className="panel p-7">
            <h2 className="text-lg font-semibold tracking-tight">Contact</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
              For architecture reviews, platform builds, DevSecOps programmes, or production
              AI systems, reach out directly.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={`mailto:${PROFILE.email}`} className="btn btn-primary">
                <Icon name="mail" size={15} /> {PROFILE.email}
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                <Icon name="linkedin" size={15} /> LinkedIn
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
