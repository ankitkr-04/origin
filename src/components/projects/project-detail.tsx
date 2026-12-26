import { FlowDiagram } from "@/components/projects/flow-diagram";
import { projectFlows } from "@/components/projects/project-flows";
import {
  BulletList,
  CaseSection,
  HardCases,
  NumberTable,
} from "@/components/projects/project-sections";
import { WalVisualizer } from "@/components/projects/wal-visualizer";
import { RaceLab } from "@/components/race-lab/race-lab";
import { Button } from "@/components/ui/button";
import type { Project } from "@/types/content";

/** Full project write-up for /projects/[slug]. */
export function ProjectDetail({ project }: { project: Project }) {
  const flow = projectFlows[project.slug];

  return (
    <article>
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-mono text-xs text-faint">{project.year}</span>
        {project.status === "active" ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-ember/30 px-2.5 py-0.5 font-mono text-xs tracking-wider text-flame uppercase">
            <span className="size-1.5 animate-pulse rounded-full [animation-iteration-count:2] bg-ember" />
            Active development
          </span>
        ) : null}
      </div>

      <h1 className="mt-3 font-display text-3xl font-bold tracking-tight md:text-5xl">
        {project.name}
      </h1>
      <p className="mt-2 font-mono text-xs text-mist">{project.stack}</p>
      <p className="mt-5 text-lg text-balance text-polar/90 md:text-xl">
        {project.tagline}
      </p>

      {project.slug === "ticketledger" && (
        <section className="mt-10 mb-14">
          <h2 className="mb-4 text-mist">
            <span className="font-semibold text-polar">Race lab.</span> Two
            people tap seat F7 at the same moment. Break it yourself.
          </h2>
          <RaceLab />
        </section>
      )}

      {project.slug === "stratadb" && (
        <div className="mt-10 mb-14">
          <WalVisualizer />
        </div>
      )}

      <div className="mt-8 space-y-5">
        {project.story.map((paragraph) => (
          <p key={paragraph} className="leading-relaxed text-mist">
            {paragraph}
          </p>
        ))}
      </div>

      {flow ? (
        <CaseSection title="How it works">
          <FlowDiagram id={project.slug} flow={flow} />
        </CaseSection>
      ) : null}

      {project.hardCases.length > 0 ? (
        <CaseSection title="The hard cases">
          <HardCases cases={project.hardCases} />
        </CaseSection>
      ) : null}

      <CaseSection title="Key decisions">
        <BulletList items={project.highlights} />
      </CaseSection>

      {project.numbers.length > 0 ? (
        <CaseSection title="Numbers, and how to check them">
          <NumberTable numbers={project.numbers} />
        </CaseSection>
      ) : null}

      {project.limits.length > 0 ? (
        <CaseSection title="Limits">
          <BulletList items={project.limits} />
        </CaseSection>
      ) : null}

      <div className="mt-14 flex flex-wrap gap-4">
        <Button variant="ignite" href={project.repoUrl}>
          Read the source ↗
        </Button>
        {project.demoUrl ? (
          <Button variant="frost" href={project.demoUrl}>
            Live demo ↗
          </Button>
        ) : null}
      </div>
    </article>
  );
}
