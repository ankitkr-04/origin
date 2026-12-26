import Link from "next/link";
import { NumberChips } from "@/components/projects/number-chips";
import { Reveal } from "@/components/ui/reveal";
import type { Project } from "@/types/content";

type ProjectCaseProps = {
  project: Project;
  index: number;
  /** "h2" where the page title is directly above the list. */
  as?: "h2" | "h3";
  /** Everything below each other, for a column beside the forge. */
  stacked?: boolean;
};

/** A project with all its facts, as a wide row or stacked in a column. */
export function ProjectCase({
  project,
  index,
  as: Heading = "h3",
  stacked = false,
}: ProjectCaseProps) {
  return (
    <Reveal>
      <article
        className={`group relative grid gap-8 border-t border-line/60 py-12 md:py-16 ${stacked ? "" : "md:grid-cols-[1fr_1.4fr]"}`}
      >
        <div>
          <div className="flex items-baseline gap-4">
            <span className="font-mono text-xs text-faint">
              {String(index + 1).padStart(2, "0")}
              {stacked ? ` · ${project.year}` : null}
            </span>
            {project.status === "active" ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ember/30 px-2.5 py-0.5 font-mono text-xs tracking-wider text-flame uppercase">
                <span className="size-1.5 animate-pulse rounded-full [animation-iteration-count:2] bg-ember" />
                Active development
              </span>
            ) : null}
          </div>
          <Heading
            className={`mt-3 font-display text-[min(1.875rem,9vw)] max-md:leading-[1.2] font-bold tracking-tight md:text-4xl ${stacked ? "lg:w-max lg:text-5xl" : ""}`}
          >
            <Link
              href={`/projects/${project.slug}`}
              transitionTypes={["nav"]}
              className="transition-colors group-hover:text-ember"
            >
              {project.name}
            </Link>
          </Heading>
          <p className="mt-2 font-mono text-xs text-mist">{project.stack}</p>
          <p
            className={`mt-4 text-lg text-balance text-polar/90 ${stacked ? "lg:text-xl" : ""}`}
          >
            {project.tagline}
          </p>

          <div className="mt-6">
            <NumberChips numbers={project.numbers} idPrefix={project.slug} />
          </div>

          <div className="mt-6 flex flex-wrap gap-x-6">
            <Link
              href={`/projects/${project.slug}`}
              transitionTypes={["nav"]}
              className="py-2 font-mono text-sm text-flame underline decoration-ember/40 underline-offset-4 transition-colors hover:decoration-ember"
            >
              Case study<span className="sr-only">: {project.name}</span> →
            </Link>
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2 font-mono text-sm text-mist underline decoration-line underline-offset-4 transition-colors hover:text-ember hover:decoration-ember"
            >
              Source<span className="sr-only"> of {project.name}</span> ↗
            </a>
          </div>
        </div>

        <div className={stacked ? "max-w-xl" : ""}>
          <p className="leading-relaxed text-mist">{project.summary}</p>
          <ul className="mt-6 space-y-3">
            {project.highlights.map((highlight) => (
              <li
                key={highlight}
                className="flex gap-3 text-sm leading-relaxed"
              >
                <span
                  className="mt-[7px] size-1 shrink-0 rounded-full bg-ember/70"
                  aria-hidden
                />
                <span className="text-polar/80">{highlight}</span>
              </li>
            ))}
          </ul>
        </div>
      </article>
    </Reveal>
  );
}
