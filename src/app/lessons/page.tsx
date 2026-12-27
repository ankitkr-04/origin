import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNav } from "@/components/layout/site-nav";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { getIdentity } from "@/db/identity";
import { getProjects } from "@/db/projects";
import { getLessons } from "@/db/writing";

export const metadata: Metadata = {
  title: "What I got wrong: engineering lessons",
  alternates: { canonical: "/lessons" },
  description:
    "Four things I believed about my own projects, what I measured, and what I changed.",
};

export default async function LessonsPage() {
  const [lessons, projects, identity] = await Promise.all([
    getLessons(),
    getProjects(),
    getIdentity(),
  ]);
  const nameOf = (slug: string) =>
    projects.find((project) => project.slug === slug)?.name ?? slug;

  return (
    <>
      <SiteNav githubUrl={identity.githubUrl} />
      <main className="pt-14">
        <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
          <SectionHeading
            as="h1"
            index="001"
            label="Lessons"
            title="What I got wrong"
          />
          <p className="-mt-4 max-w-2xl text-lg leading-relaxed text-mist">
            I learn by building the thing, measuring it, and writing down where
            I was wrong. These are written down in the repositories too.
          </p>

          <div className="mt-14">
            {lessons.map((lesson) => (
              <Reveal key={lesson.title}>
                <article className="border-t border-line/60 py-12">
                  <Link
                    href={`/projects/${lesson.projectSlug}`}
                    transitionTypes={["nav"]}
                    className="inline-block py-1.5 font-mono text-xs text-flame underline decoration-ember/40 underline-offset-4 transition-colors hover:decoration-ember"
                  >
                    {nameOf(lesson.projectSlug)}
                  </Link>
                  <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-balance md:text-3xl">
                    {lesson.title}
                  </h2>
                  <dl className="mt-8 grid gap-8 md:grid-cols-3">
                    <Part name="I believed" tone="bg-ice">
                      {lesson.believed}
                    </Part>
                    <Part name="I measured" tone="bg-plasma">
                      {lesson.measured}
                    </Part>
                    <Part name="What changed" tone="bg-ember">
                      {lesson.changed}
                    </Part>
                  </dl>
                  <a
                    href={lesson.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-block py-2 font-mono text-xs text-mist underline decoration-line underline-offset-4 transition-colors hover:text-ember hover:decoration-ember"
                  >
                    Where it is written down
                    <span className="sr-only">: {lesson.title}</span> ↗
                  </a>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function Part({
  name,
  tone,
  children,
}: {
  name: string;
  tone: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-sm font-semibold text-polar">
        <span className={`mb-3 block h-0.5 w-10 ${tone}`} aria-hidden />
        {name}
      </dt>
      <dd className="mt-2 leading-relaxed text-mist">{children}</dd>
    </div>
  );
}
