import Link from "next/link";
import { Icon } from "@/components/icons";

export interface ProjectCardData {
  slug: string;
  name: string;
  description: string;
  stack: readonly string[];
  demo?: string;
  repo?: string;
  highlight?: boolean;
}

export function ProjectCard({ project }: { project: ProjectCardData }) {
  return (
    <article className="panel panel-hover flex h-full flex-col p-6">
      <div className="mb-4 flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold tracking-tight">{project.name}</h3>
        <Icon
          name="arrow-up-right"
          size={17}
          className="mt-1 shrink-0 text-[var(--faint)]"
        />
      </div>
      <p className="mb-5 flex-1 text-sm leading-relaxed text-[var(--muted)]">
        {project.description}
      </p>
      <div className="mb-5 flex flex-wrap gap-1.5">
        {project.stack.map((item) => (
          <span key={item} className="chip">
            {item}
          </span>
        ))}
      </div>
      <div className="mt-auto flex items-center gap-4 border-t border-[var(--line)] pt-4 text-sm">
        {project.demo ? (
          <Link href={project.demo} className="link-underline font-medium">
            Open demo
          </Link>
        ) : null}
        {project.repo ? (
          <a
            href={project.repo}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[var(--muted)] transition hover:text-[var(--text)]"
          >
            Source
          </a>
        ) : null}
      </div>
    </article>
  );
}
