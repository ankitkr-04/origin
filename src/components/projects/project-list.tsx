import { ProjectCase } from "@/components/projects/project-case";
import { ProjectForge } from "@/components/projects/project-forge";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Project, ProjectTier } from "@/types/content";

const SECTIONS: {
  tier: ProjectTier;
  label: string;
  title: string;
  readout: string;
}[] = [
  {
    tier: "flagship",
    label: "Flagship",
    title: "The ones to open first",
    readout: "θ HOT · IN ACTIVE MEMORY",
  },
  {
    tier: "notable",
    label: "Notable",
    title: "Built to solve something specific",
    readout: "θ WARM · CACHED",
  },
  {
    tier: "archive",
    label: "Earlier",
    title: "Where it started",
    readout: "θ COLD · IMMUTABLE",
  },
];

/** All projects in full, from hot to cold, beside the forge that makes them. */
export function ProjectList({ projects }: { projects: Project[] }) {
  const sections = SECTIONS.map((section) => ({
    ...section,
    projects: projects.filter((project) => project.tier === section.tier),
  }));
  const ordered = sections.flatMap((section) => section.projects);

  return (
    <main className="pt-14">
      <ProjectForge
        projects={ordered.map(({ slug, name, tier }) => ({ slug, name, tier }))}
        intro={
          // No Reveal: the first text must not wait for scripts.
          <div className="hero-ignite py-14 md:py-20 lg:pt-24">
            <p className="font-mono text-xs tracking-[0.25em] text-flame uppercase">
              Projects · {ordered.length}
            </p>
            <h1 className="type-cool mt-6 text-[min(2.25rem,11vw)] leading-[1.06] text-balance md:text-5xl lg:text-6xl xl:text-7xl">
              What I built, from <em className="type-molten">hot</em> to cold.
            </h1>
          </div>
        }
      >
        {sections.map((section, i) => (
          <section key={section.tier} className="pt-10 pb-8 md:pt-14">
            <SectionHeading
              index={`00${i + 1}`}
              label={section.label}
              title={section.title}
              readout={section.readout}
            />
            {section.projects.map((project) => (
              <div
                key={project.slug}
                id={project.slug}
                data-project={project.slug}
                className="project-stop"
              >
                <ProjectCase
                  project={project}
                  index={ordered.indexOf(project)}
                  stacked
                />
              </div>
            ))}
          </section>
        ))}
      </ProjectForge>
    </main>
  );
}
