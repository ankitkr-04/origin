"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { ForgeCanvas } from "@/components/scenes/forge-canvas";
import { worksOf } from "@/lib/forge/works";
import type { Project, ProjectTier } from "@/types/content";

const CLIMATE: Record<ProjectTier, string> = {
  flagship: "text-ember",
  notable: "text-plasma",
  archive: "text-ice",
};

const twoDigits = (n: number) => String(n).padStart(2, "0");

/**
 * Lays the projects out beside the forge. The project that crosses the middle
 * of the window is the one on the anvil. The texts stay complete without it. On
 * a wide screen they lie over the edge of the wheel, so that both are one.
 */
export function ProjectForge({
  projects,
  intro,
  children,
}: {
  projects: Pick<Project, "slug" | "name" | "tier">[];
  intro: ReactNode;
  /** Holds one element with `data-project` for each project. */
  children: ReactNode;
}) {
  const list = useRef<HTMLDivElement>(null);
  const [works] = useState(() => worksOf(projects.map(({ slug }) => slug)));
  const [wanted, setWanted] = useState({ work: 0 });
  const [current, setCurrent] = useState(projects[0]?.slug);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          target.toggleAttribute("data-current", isIntersecting);
          const slug = target.getAttribute("data-project");
          if (!isIntersecting || !slug) continue;
          setCurrent(slug);
          const work = works.findIndex((one) => one.slug === slug);
          // The first one is on the anvil already.
          setWanted((now) => (work < 0 || work === now.work ? now : { work }));
        }
      },
      // A line across the middle of the window.
      { rootMargin: "-50% 0px -50% 0px" },
    );
    const stops = list.current?.querySelectorAll("[data-project]") ?? [];
    for (const stop of stops) observer.observe(stop);
    return () => observer.disconnect();
  }, [works]);

  const index = projects.findIndex(({ slug }) => slug === current);
  const project = projects[index];

  return (
    <div className="mx-auto max-w-6xl px-5 md:px-8 lg:grid lg:grid-cols-12">
      <div className="lg:relative lg:z-20 lg:col-span-9 lg:col-start-1 lg:row-start-1">
        {intro}
      </div>

      <div className="forge-stage">
        <div className="absolute inset-0" aria-hidden>
          <div
            className={`forge-climate ${CLIMATE[project?.tier ?? "flagship"]}`}
          />
          <ForgeCanvas works={works} work={wanted.work} wanted={wanted} />
        </div>
        <div className="pointer-events-none absolute inset-x-5 bottom-3 md:inset-x-8 lg:right-24 lg:bottom-6 lg:left-36">
          <p
            className="flex justify-between gap-4 font-mono text-xs text-mist"
            aria-hidden
          >
            <span key={project?.slug} className="forge-caption text-polar">
              {project?.name}
            </span>
            <span>
              {twoDigits(index + 1)} / {twoDigits(projects.length)}
            </span>
          </p>
          <nav
            aria-label="Projects on this page"
            className="pointer-events-auto mt-1 max-lg:hidden"
          >
            <ul className="flex gap-1">
              {projects.map(({ slug, name }) => (
                <li key={slug} className="flex-1">
                  <a
                    href={`#${slug}`}
                    title={name}
                    aria-current={slug === current ? "true" : undefined}
                    className="group/tick block py-3"
                  >
                    <span className="sr-only">{name}</span>
                    <span className="block h-0.5 rounded-full bg-line transition-colors group-hover/tick:bg-mist group-aria-[current=true]/tick:bg-ember" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <div
        ref={list}
        className="lg:relative lg:z-20 lg:col-span-7 lg:col-start-1 lg:row-start-2"
      >
        {children}
      </div>
    </div>
  );
}
