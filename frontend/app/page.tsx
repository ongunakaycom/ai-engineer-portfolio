import type { Metadata } from "next";
import Link from "next/link";
import {
  AI_SYSTEM_FLOW,
  CAPABILITY_GROUPS,
  IMPACT_METRICS,
  PRINCIPLES,
  PROFILE,
  PROJECTS,
} from "@portfolio/shared";
import { Icon, type IconName } from "@/components/icons";
import { ProjectCard } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";

const capabilityIcons: Record<string, IconName> = {
  cloud: "cloud",
  shield: "shield",
  spark: "spark",
  code: "code",
};

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <div className="page">
      <section className="grid gap-12 pb-16 pt-16 md:pt-24 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
        <div className="animate-rise">
          <span className="chip chip-accent">
            <span className="status-dot" />
            {PROFILE.availability}
          </span>

          <h1 className="display mt-7">
            Ongun
            <br />
            Akay<span className="text-[var(--lime)]">.</span>
          </h1>

          <p className="mt-5 max-w-xl text-lg font-medium leading-snug tracking-tight text-[var(--text)] md:text-xl">
            {PROFILE.title}
          </p>

          <p className="lede mt-5">{PROFILE.tagline}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/chat" className="btn btn-primary">
              <Icon name="spark" size={16} />
              Chat with my CV
            </Link>
            <Link href="/cv" className="btn btn-secondary">
              Read the CV
            </Link>
            <a href={`mailto:${PROFILE.email}`} className="btn btn-secondary">
              <Icon name="mail" size={16} />
              Contact
            </a>
          </div>
        </div>

        <aside className="panel animate-rise overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-3">
            <span className="mono-label">system.profile</span>
            <span className="flex items-center gap-1.5 font-mono text-[10px] text-[var(--lime)]">
              <span className="status-dot" /> available
            </span>
          </div>
          <dl className="divide-y divide-[var(--line)]">
            {[
              ["Role", "Cloud · DevSecOps · AI Systems"],
              ["Cloud", "AWS · Azure · Google Cloud"],
              ["Platform", "Kubernetes · Terraform · GitOps"],
              ["AI", "Groq · RAG · Guardrails"],
              ["Security", "Zero Trust · Policy-as-code · SLSA"],
              ["Location", PROFILE.location],
            ].map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-5 px-5 py-3.5">
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--faint)]">
                  {label}
                </dt>
                <dd className="max-w-[62%] text-right text-xs leading-relaxed text-[var(--muted)]">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <div className="border-t border-[var(--line)] bg-black/20 px-5 py-3 font-mono text-[10px] text-[var(--faint)]">
            <span className="text-[var(--lime)]">$</span> status --secure --observable --measured
          </div>
        </aside>
      </section>

      <hr className="hairline" />

      <section className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--line)] md:grid-cols-4">
        {IMPACT_METRICS.map((metric) => (
          <div key={metric.label} className="bg-[var(--bg-soft)] p-5 md:p-6">
            <p className="font-mono text-2xl font-semibold tracking-tight text-[var(--lime)] md:text-3xl">
              {metric.value}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{metric.label}</p>
          </div>
        ))}
      </section>

      <section className="section">
        <SectionHeading
          eyebrow="Capabilities"
          title="Architecture with operational consequences in mind."
          lede="Four disciplines that reinforce each other: platform foundations, security engineering, AI systems, and the software craft that holds them together."
        />
        <div className="grid gap-4 md:grid-cols-2">
          {CAPABILITY_GROUPS.map((group) => (
            <article key={group.title} className="panel panel-hover p-6">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[rgba(200,241,105,0.2)] bg-[rgba(200,241,105,0.06)] text-[var(--lime)]">
                  <Icon name={capabilityIcons[group.icon] ?? "code"} size={19} />
                </span>
                <h3 className="font-semibold tracking-tight">{group.title}</h3>
              </div>
              <ul className="space-y-2.5">
                {group.items.map((item) => (
                  <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-[var(--muted)]">
                    <Icon name="check" size={14} className="mt-1 shrink-0 text-[var(--lime)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <hr className="hairline" />

      <section className="section">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div className="lg:sticky lg:top-24">
            <p className="eyebrow">Flagship demo</p>
            <h2 className="h2 mt-3">Chat with my CV, not with a generic model.</h2>
            <p className="lede mt-4">
              A retrieval-augmented assistant grounded in this CV, orchestrated by a Fastify
              API and powered by Groq. It is deliberately constrained: authenticated users
              only, verified email required, and three questions per UTC day.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="chip chip-accent">
                <Icon name="lock" size={12} /> Auth required
              </span>
              <span className="chip">
                <Icon name="clock" size={12} /> 3 questions / day
              </span>
              <span className="chip">
                <Icon name="mail" size={12} /> Verified email
              </span>
              <span className="chip">
                <Icon name="shield" size={12} /> Disposable domains blocked
              </span>
            </div>
            <Link href="/chat" className="btn btn-primary mt-6">
              Open the demo <Icon name="arrow-up-right" size={15} />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {AI_SYSTEM_FLOW.map((item) => (
              <article key={item.step} className="panel p-5">
                <p className="font-mono text-[11px] text-[var(--lime)]">{item.step}</p>
                <h3 className="mt-2 text-sm font-semibold tracking-tight">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{item.body}</p>
              </article>
            ))}
            <div className="panel flex items-center gap-3 p-5 sm:col-span-2">
              <Icon name="terminal" size={18} className="shrink-0 text-[var(--cyan)]" />
              <p className="font-mono text-[11px] leading-relaxed text-[var(--faint)]">
                POST /api/chat · session cookie · quota counter · TF-IDF retrieval · Groq
                generation · grounded citations
              </p>
            </div>
          </div>
        </div>
      </section>

      <hr className="hairline" />

      <section className="section">
        <SectionHeading
          eyebrow="Selected work"
          title="Systems built for production, not for screenshots."
          lede="Representative work across secure cloud foundations, AI gateways, and developer platforms."
          action={
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              <Icon name="github" size={16} /> GitHub profile
            </a>
          }
        />
        <div className="grid gap-4 md:grid-cols-2">
          {PROJECTS.filter((project) => project.highlight).map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </section>

      <hr className="hairline" />

      <section className="section">
        <SectionHeading
          eyebrow="Operating principles"
          title="How I make technical decisions."
          lede="The constraints I optimise for when the system has real users, real data, and a real security budget."
        />
        <div className="grid gap-4 md:grid-cols-2">
          {PRINCIPLES.map((principle, index) => (
            <article key={principle.title} className="panel p-6">
              <span className="font-mono text-[11px] text-[var(--faint)]">
                0{index + 1}
              </span>
              <h3 className="mt-3 font-semibold tracking-tight">{principle.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                {principle.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="pb-20 pt-6">
        <div className="panel overflow-hidden">
          <div className="grid gap-8 p-8 md:grid-cols-[1.2fr_0.8fr] md:items-center md:p-10">
            <div>
              <p className="eyebrow">Next conversation</p>
              <h2 className="h2 mt-3">
                Need a platform that survives contact with production?
              </h2>
              <p className="lede mt-3">
                Available for cloud architecture, DevSecOps transformation, platform
                engineering, and production AI system design.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <a href={`mailto:${PROFILE.email}`} className="btn btn-primary">
                <Icon name="mail" size={16} /> {PROFILE.email}
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                <Icon name="linkedin" size={16} /> Connect on LinkedIn
              </a>
              <Link href="/cv" className="btn btn-ghost">
                Review the full CV <Icon name="arrow-up-right" size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
