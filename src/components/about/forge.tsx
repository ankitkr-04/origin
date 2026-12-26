"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronIcon, PlaybackIcon } from "@/components/icons";
import { ForgeCanvas } from "@/components/scenes/forge-canvas";
import { REDUCED_MOTION, useMediaQuery } from "@/hooks/use-media-query";
import { MAIN_WORKS } from "@/lib/forge/works";
import type { Project } from "@/types/content";

const control =
  "grid size-11 cursor-pointer place-items-center rounded-full border border-line bg-abyss text-mist transition-colors hover:border-ember/50 hover:text-flame";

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

  const show = (next: number) => {
    const i = (next + MAIN_WORKS.length) % MAIN_WORKS.length;
    setWork(i);
    setWanted({ work: i });
  };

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
        {/* Read out only when the visitor changes it, not every 8 seconds */}
        <div aria-live={paused ? "polite" : "off"} className="min-h-20">
          {project ? (
            <div key={project.slug} className="forge-caption">
              <Link
                href={`/projects/${project.slug}`}
                transitionTypes={["nav"]}
                className="group type-cool inline-block py-1 text-2xl transition-colors hover:text-ember md:text-3xl"
              >
                {project.name}{" "}
                <span
                  className="text-flame transition-[translate] group-hover:translate-x-1 inline-block"
                  aria-hidden
                >
                  →
                </span>
              </Link>
              <p className="text-mist">{project.tagline}</p>
            </div>
          ) : null}
        </div>
        <div className="mt-3 flex justify-center gap-2">
          <button
            type="button"
            aria-label="Previous project"
            className={control}
            onClick={() => show(work - 1)}
          >
            <ChevronIcon className="size-4 rotate-90" />
          </button>
          {reducedMotion ? null : (
            <button
              type="button"
              aria-label={paused ? "Play" : "Pause"}
              className={control}
              onClick={() => setPaused(!paused)}
            >
              <PlaybackIcon paused={paused} className="size-4" />
            </button>
          )}
          <button
            type="button"
            aria-label="Next project"
            className={control}
            onClick={() => show(work + 1)}
          >
            <ChevronIcon className="size-4 -rotate-90" />
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
