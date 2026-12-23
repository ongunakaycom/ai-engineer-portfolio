import Link from "next/link";
import { PROJECTS } from "@portfolio/shared";
import { ProjectCard } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";
import { Icon } from "@/components/icons";

const categories = [
  { key: "DevSecOps", label: "DevSecOps" },
  { key: "Cloud & IaC", label: "Cloud & IaC" },
  { key: "AI Systems", label: "AI Systems" },
  { key: "Full-Stack", label: "Full-Stack" },
] as const;

export const metadata = {
  alternates: { canonical: "/projects" },
  title: "Projects — Cloud, DevSecOps & AI Systems",
  description:
    "Selected projects by Ongun Akay: AI agents, RAG systems, cloud-native platforms, and engineered systems with measurable results.",
};

export default function ProjectsPage() {
  return (
    <div className="page">
      <section className="pb-12 pt-16 md:pt-24">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Projects</p>
            <h1 className="display mt-5">
              Selected work<span className="text-[var(--lime)]">.</span>
            </h1>
            <p className="lede mt-3">
              A selection of cloud-native platforms, DevSecOps pipelines, AI
              systems, and full-stack applications — each with measurable
              outcomes and open-source code.
            </p>
          </div>
        </div>
      </section>

      {categories.map((cat) => {
        const items = PROJECTS.filter((p) => p.category === cat.key);
        if (items.length === 0) return null;
        return (
          <section key={cat.key} className="section">
            <SectionHeading
              eyebrow={cat.label}
              title={cat.label}
              lede={`${items.length} project${items.length !== 1 ? "s" : ""} in ${cat.label.toLowerCase()}.`}
            />
            <div className="grid gap-5 md:grid-cols-3 lg:grid-cols-4">
              {items.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </div>
          </section>
        );
      })}

      <section className="pb-20">
        <div className="panel flex flex-col gap-5 p-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Want to discuss a project?
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              For architecture reviews, platform builds, or production AI
              systems, reach out directly.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/chat" className="btn btn-primary">
              Chat with my CV
            </Link>
            <a href="mailto:info@ongunakay.com" className="btn btn-secondary">
              <Icon name="mail" size={15} /> Email me
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
