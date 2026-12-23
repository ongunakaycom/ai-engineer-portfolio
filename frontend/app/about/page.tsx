import Link from "next/link";
import { CAPABILITY_GROUPS, PRINCIPLES, PROFILE } from "@portfolio/shared";
import { Icon, type IconName } from "@/components/icons";
import { SectionHeading } from "@/components/section-heading";

const capabilityIcons: Record<string, IconName> = {
  cloud: "cloud",
  shield: "shield",
  spark: "spark",
  code: "code",
};

const engagementModels = [
  {
    title: "Architecture & assurance",
    body: "Target-state design, threat modelling, cloud governance, and a pragmatic migration roadmap with explicit trade-offs and risk ownership.",
    icon: "database" as IconName,
  },
  {
    title: "Platform & DevSecOps build",
    body: "Hands-on delivery of Kubernetes platforms, Terraform foundations, secure CI/CD, policy-as-code, and observability from day one.",
    icon: "terminal" as IconName,
  },
  {
    title: "Production AI systems",
    body: "LLM integration, retrieval pipelines, evaluation harnesses, guardrails, quotas, and cost controls for AI features that must be trustworthy.",
    icon: "spark" as IconName,
  },
];

export const metadata = {
  alternates: { canonical: "/about" },
  title: "About",
  description:
    "How Ongun Akay approaches cloud architecture, DevSecOps, and production AI systems: security as a design constraint, measured operations, and safe defaults.",
};

export default function AboutPage() {
  return (
    <div className="page">
      <section className="pb-14 pt-16 md:pt-24">
        <p className="eyebrow">About</p>
        <h1 className="display mt-5 max-w-4xl">
          Senior engineering for systems that cannot fail quietly.
        </h1>
        <p className="lede mt-6">
          I work where cloud architecture, security, and applied AI meet. That usually means
          designing the platform, writing the policy, and staying accountable for how it
          behaves under load, under attack, and under audit.
        </p>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <article className="panel p-7 md:p-9">
          <h2 className="h2 text-2xl">A bias toward operable systems.</h2>
          <div className="prose-cv mt-5 space-y-4 text-sm">
            <p>
              Over the past decade I have moved between software engineering, cloud
              infrastructure, platform security, and AI systems. That range is deliberate:
              the best architecture decisions account for how a service is deployed, who can
              access it, how it fails, and what it costs to run.
            </p>
            <p>
              My platform work centres on Kubernetes, Terraform, and GitOps, with guardrails
              expressed as code rather than documents. My security work focuses on identity,
              least privilege, supply-chain integrity, and controls that developers can
              actually operate. My AI work treats models as one component in a larger
              system: retrieval quality, evaluation, observability, and abuse controls matter
              as much as the prompt.
            </p>
            <p>
              I prefer small, reversible changes, clear ownership, and boring reliability.
              When a decision is expensive to reverse, I make the trade-offs explicit and
              write them down.
            </p>
          </div>
          <div className="mt-7 flex flex-wrap gap-2">
            {PROFILE.knowsAbout.map((item) => (
              <span key={item} className="chip">
                {item}
              </span>
            ))}
          </div>
        </article>

        <aside className="panel p-7">
          <p className="mono-label">At a glance</p>
          <dl className="mt-4 space-y-4">
            {[
              ["Based", PROFILE.location],
              ["Focus", "Cloud · DevSecOps · AI systems"],
              ["AI stack", "Groq · retrieval · guardrails"],
              ["Working style", "Hands-on, architecture + delivery"],
              ["Email", PROFILE.email],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--faint)]">
                  {label}
                </dt>
                <dd className="mt-1 text-sm text-[var(--muted)]">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 border-t border-[var(--line)] pt-5">
            <Link href="/cv" className="btn btn-secondary w-full">
              Full CV <Icon name="arrow-up-right" size={14} />
            </Link>
          </div>
        </aside>
      </section>

      <section className="section">
        <SectionHeading
          eyebrow="Capability map"
          title="Depth where it compounds."
          lede="The overlap between platform engineering, security, and AI is where most production failures hide."
        />
        <div className="grid gap-4 md:grid-cols-2">
          {CAPABILITY_GROUPS.map((group) => (
            <article key={group.title} className="panel p-6">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[rgba(200,241,105,0.2)] bg-[rgba(200,241,105,0.06)] text-[var(--lime)]">
                  <Icon name={capabilityIcons[group.icon] ?? "code"} size={19} />
                </span>
                <h3 className="font-semibold tracking-tight">{group.title}</h3>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span key={item} className="chip">
                    {item}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <hr className="hairline" />

      <section className="section">
        <SectionHeading
          eyebrow="Engagements"
          title="Three ways I usually help."
          lede="From a focused architecture review to hands-on platform delivery and production AI systems."
        />
        <div className="grid gap-4 md:grid-cols-3">
          {engagementModels.map((model) => (
            <article key={model.title} className="panel p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--line)] bg-white/[0.03] text-[var(--cyan)]">
                <Icon name={model.icon} size={19} />
              </span>
              <h3 className="mt-4 font-semibold tracking-tight">{model.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{model.body}</p>
            </article>
          ))}
        </div>
      </section>

      <hr className="hairline" />

      <section className="section">
        <SectionHeading
          eyebrow="Principles"
          title="What stays constant across projects."
        />
        <div className="grid gap-4 md:grid-cols-2">
          {PRINCIPLES.map((principle, index) => (
            <article key={principle.title} className="panel p-6">
              <span className="font-mono text-[11px] text-[var(--faint)]">0{index + 1}</span>
              <h3 className="mt-3 font-semibold tracking-tight">{principle.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                {principle.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="pb-20">
        <div className="panel flex flex-col gap-5 p-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Want to test the CV assistant?
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Create a verified account and ask up to three grounded questions per day.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/chat" className="btn btn-primary">
              Chat with my CV
            </Link>
            <a href={`mailto:${PROFILE.email}`} className="btn btn-secondary">
              Email me
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
