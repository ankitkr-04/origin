import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNav } from "@/components/layout/site-nav";
import { ProjectCase } from "@/components/projects/project-case";
import { Button } from "@/components/ui/button";
import { getIdentity } from "@/db/identity";
import { getAchievementStats } from "@/db/profile";
import { getProjects } from "@/db/projects";
import { getResumes } from "@/db/resume";
import { findRole, rolePages } from "@/lib/roles";

type Props = { params: Promise<{ role: string }> };

export function generateStaticParams() {
  return rolePages.map(({ slug }) => ({ role: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const role = findRole((await params).role);
  if (!role) return {};
  return {
    title: role.title,
    description: role.sentence,
    // For the people who got the link; search results should show the home page.
    robots: { index: false },
  };
}

export default async function RolePageView({ params }: Props) {
  const role = findRole((await params).role);
  if (!role) notFound();

  const [identity, allProjects, allStats, resumes] = await Promise.all([
    getIdentity(),
    getProjects(),
    getAchievementStats(),
    getResumes(),
  ]);
  const projects = role.projects.flatMap(
    (slug) => allProjects.find((project) => project.slug === slug) ?? [],
  );
  const stats = role.stats.flatMap(
    (label) => allStats.find((stat) => stat.label.startsWith(label)) ?? [],
  );
  const resume = resumes.find(({ label }) => label === role.resume);

  return (
    <>
      <SiteNav githubUrl={identity.githubUrl} />
      <main className="pt-14">
        <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
          <p className="font-mono text-xs text-flame">
            {identity.name} · {identity.location}
          </p>
          <h1 className="type-frozen mt-5 text-[min(1.5rem,8vw)] text-balance max-md:leading-[1.33] md:text-4xl">
            {role.title}
          </h1>
          <p className="mt-6 max-w-3xl text-xl leading-relaxed text-balance text-polar/90 md:text-2xl">
            {role.sentence}
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            {resume ? (
              <Button variant="ignite" href={resume.fileUrl}>
                Download the resume
              </Button>
            ) : null}
            <Button variant="frost" href="/contact">
              Get in touch
            </Button>
          </div>

          <dl className="mt-14 grid gap-6 border-t border-line/60 pt-8 sm:grid-cols-3">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col">
                <dt className="order-2 text-sm text-polar/90">
                  {stat.label}
                  {stat.detail ? (
                    <span className="block text-xs text-mist">
                      {stat.detail}
                    </span>
                  ) : null}
                </dt>
                <dd className="font-display text-3xl font-bold text-flame">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-14">
            {projects.map((project, i) => (
              <ProjectCase
                key={project.slug}
                project={project}
                index={i}
                as="h2"
              />
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
