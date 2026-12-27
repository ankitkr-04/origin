"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PlaybackIcon } from "@/components/icons";
import { ForgeCanvas } from "@/components/scenes/forge-canvas";
import { REDUCED_MOTION, useMediaQuery } from "@/hooks/use-media-query";
import { MAIN_WORKS } from "@/lib/forge/works";
import type { Project } from "@/types/content";

/** The forge begins here and goes on by itself. */
const START = { work: 0 };

/**
 * Six projects, made one after the other from the same blocks. On a phone the
 * forge first glows behind the text and comes to the front on scrolling: it
 * sticks to the bottom of the window until its own place below the text is reached.
 */
export function Forge({
  projects,
}: {
  projects: Pick<Project, "slug" | "name" | "tagline">[];
}) {
  const reducedMotion = useMediaQuery(REDUCED_MOTION);
  const [work, setWork] = useState(START.work);
  const [paused, setPaused] = useState(false);
  const [inFront, setInFront] = useState(false);
  const caption = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!caption.current) return;
    // The caption follows the forge: once it is seen, the forge is in its place.
    const observer = new IntersectionObserver(([entry]) =>
      setInFront(entry.isIntersecting || entry.boundingClientRect.top < 0),
    );
    observer.observe(caption.current);
    return () => observer.disconnect();
  }, []);

  const bySlug = new Map(projects.map((project) => [project.slug, project]));
  const project = bySlug.get(MAIN_WORKS[work].slug);

  return (
    <figure
      aria-label="Projects, forged one after the other"
      className="max-md:contents"
    >
      <div
        data-front={inFront || undefined}
        className="forge-behind relative h-[min(58svh,37.5rem)] min-h-80"
        aria-hidden
      >
        <ForgeCanvas
          works={MAIN_WORKS}
          work={work}
          wanted={START}
          onNext={setWork}
          paused={paused}
        />
      </div>

      <figcaption ref={caption} className="relative px-11 text-center">
        <div className="min-h-20">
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
        {/* Quiet on purpose, but it has to be there: the forge never ends by itself */}
        {reducedMotion ? null : (
          <button
            type="button"
            aria-label={paused ? "Play the animation" : "Pause the animation"}
            className="absolute top-0 right-0 grid size-11 cursor-pointer place-items-center text-mist/70 transition-colors hover:text-flame focus-visible:text-flame"
            onClick={() => setPaused(!paused)}
          >
            <PlaybackIcon paused={paused} className="size-3.5" />
          </button>
        )}
      </figcaption>
    </figure>
  );
}
