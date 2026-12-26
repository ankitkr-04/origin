import Link from "next/link";
import type { Project } from "@/types/content";

type ProjectCardProps = {
  project: Project;
};

/** Compact grid card for notable/archive projects — opens the case study. */
export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article
      className="warm-card group relative flex h-full flex-col rounded-lg border border-line/70 bg-abyss p-6"
      data-warm=""
    >
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-xl font-semibold">
          <Link
            href={`/projects/${project.slug}`}
            transitionTypes={["nav"]}
            className="after:absolute after:inset-0 after:content-[''] group-hover:text-ember transition-colors"
          >
            {project.name}
          </Link>
        </h3>
        <span className="font-mono text-xs text-faint">{project.year}</span>
      </div>
      <p className="mt-1 font-mono text-xs text-faint">{project.stack}</p>
      <p className="mt-4 flex-1 text-sm leading-relaxed text-mist">
        {project.summary}
      </p>
      <p className="mt-6 font-mono text-xs text-flame transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:hover)]:opacity-0">
        Open case study →
      </p>
    </article>
  );
}
