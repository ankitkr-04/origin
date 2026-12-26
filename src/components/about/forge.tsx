"use client";

import Link from "next/link";
import { useState } from "react";
import { ForgeCanvas } from "@/components/scenes/forge-canvas";
import { REDUCED_MOTION, useMediaQuery } from "@/hooks/use-media-query";
import { MAIN_WORKS } from "@/lib/forge/works";
import type { Project } from "@/types/content";

const chip =
  "cursor-pointer rounded-full border border-line bg-abyss px-3 py-2 font-mono text-xs text-mist transition-colors hover:text-polar aria-pressed:border-ember/50 aria-pressed:bg-ember/10 aria-pressed:text-flame";

/** Six projects, made one after the other from the same blocks. */
export function Forge({
  projects,
}: {
  projects: Pick<Project, "slug" | "name" | "tagline">[];
}) {
  const reducedMotion = useMediaQuery(REDUCED_MOTION);
  const [work, setWork] = useState(0);
  const [wanted, setWanted] = useState({ work: 0 });
  const [paused, setPaused] = useState(false);

  const bySlug = new Map(projects.map((project) => [project.slug, project]));
  const project = bySlug.get(MAIN_WORKS[work].slug);

  return (
    <figure aria-label="Projects, forged one after the other">
      <div className="relative h-[min(58svh,37.5rem)] min-h-80" aria-hidden>
        <ForgeCanvas
          works={MAIN_WORKS}
          work={work}
          wanted={wanted}
          onNext={setWork}
          paused={paused}
        />
      </div>

      <figcaption className="text-center">
        {project ? (
          <div key={project.slug} className="forge-caption">
            <p className="type-cool text-2xl md:text-3xl">{project.name}</p>
            <p className="mt-1 text-mist">{project.tagline}</p>
            <Link
              href={`/projects/${project.slug}`}
              transitionTypes={["nav"]}
              className="melt inline-block py-2 font-mono text-sm"
            >
              Case study
              <span className="sr-only"> of {project.name}</span> →
            </Link>
          </div>
        ) : null}
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {MAIN_WORKS.map(({ slug }, i) => {
            const name = bySlug.get(slug)?.name;
            return name ? (
              <button
                key={slug}
                type="button"
                aria-pressed={i === work}
                className={chip}
                onClick={() => {
                  setWork(i);
                  setWanted({ work: i });
                }}
              >
                {name}
              </button>
            ) : null;
          })}
          {reducedMotion ? null : (
            <button
              type="button"
              className={`${chip} border-dashed`}
              onClick={() => setPaused(!paused)}
            >
              {paused ? "Play" : "Pause"}
            </button>
          )}
        </div>
      </figcaption>
    </figure>
  );
}
