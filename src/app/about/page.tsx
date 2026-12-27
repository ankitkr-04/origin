import type { Metadata } from "next";
import Link from "next/link";
import { CodingStats } from "@/components/about/coding-stats";
import { CpuSchematic } from "@/components/about/cpu-schematic";
import { Credentials } from "@/components/about/credentials";
import { Forge } from "@/components/about/forge";
import { GithubHeatmap } from "@/components/about/github-heatmap";
import { JsonLd } from "@/components/layout/json-ld";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNav } from "@/components/layout/site-nav";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { SkillsMatrix } from "@/components/ui/skills-matrix";
import { getIdentity, getSocialLinks } from "@/db/identity";
import {
  getCertifications,
  getEducation,
  getExperiences,
  getSkills,
} from "@/db/profile";
import { getProjects } from "@/db/projects";
import { personLd, profileLd } from "@/lib/json-ld";
import { getSystemMetrics } from "@/lib/metrics";

export async function generateMetadata(): Promise<Metadata> {
  const { name } = await getIdentity();
  return {
    title: { absolute: `About ${name}: experience, skills and education` },
    alternates: { canonical: "/about" },
    description:
      "Full-stack engineer, mostly backend: projects, experience, skills and education.",
  };
}

const ABOUT_CONFIG = {
  focusAreas: "Backend, full stack and AI features",
  experienceTitle: "Experience",
};

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border border-line/40 bg-abyss/40 px-4 py-3 font-mono">
      <p className="text-xs tracking-[0.2em] text-faint uppercase">{label}</p>
      <p className="mt-1 text-sm text-polar/90">{value}</p>
    </div>
  );
}

export default async function AboutPage() {
  const [
    experiences,
    certifications,
    identity,
    education,
    skills,
    metrics,
    projects,
    socialLinks,
  ] = await Promise.all([
    getExperiences(),
    getCertifications(),
    getIdentity(),
    getEducation(),
    getSkills(),
    getSystemMetrics(),
    getProjects(),
    getSocialLinks(),
  ]);

  const githubStats = metrics.githubData;

  return (
    <>
      <JsonLd
        data={profileLd(
          personLd({
            identity,
            socialLinks,
            current: experiences[0],
            skills: skills.map((skill) => skill.name),
          }),
        )}
      />
      <SiteNav githubUrl={identity.githubUrl} />
      <main className="pt-14">
        <section className="relative overflow-clip py-12 md:py-16">
          <CpuSchematic />

          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <div className="items-center gap-10 md:grid lg:grid-cols-[1fr_1.12fr]">
              {/* No Reveal: the first text must not wait for scripts */}
              <div className="hero-ignite relative z-10 max-md:mb-10">
                <p className="font-mono text-xs tracking-[0.25em] text-flame uppercase">
                  001 / About{" "}
                  <span className="text-faint">· {identity.name}</span>
                </p>
                <h1 className="type-cool mt-6 text-[min(2.25rem,11vw)] leading-[1.06] text-balance md:text-5xl xl:text-6xl">
                  I learn by <span className="type-molten">building</span> the
                  thing.
                </h1>
                <div className="text-halo mt-7 space-y-5">
                  {identity.aboutNarrative.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="leading-relaxed text-mist max-md:text-polar/85"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
                <Link
                  href="/lessons"
                  transitionTypes={["nav"]}
                  className="text-halo mt-4 inline-block py-2 font-mono text-sm text-flame underline decoration-ember/40 underline-offset-4 transition-colors hover:decoration-ember"
                >
                  What I got wrong →
                </Link>
              </div>
              <Forge
                projects={projects.map(({ slug, name, tagline }) => ({
                  slug,
                  name,
                  tagline,
                }))}
              />
            </div>

            <Reveal className="mt-12 grid items-stretch gap-3 md:grid-cols-2 lg:grid-cols-4">
              <Fact label="Location" value={identity.location} />
              <Fact label="Focus" value={ABOUT_CONFIG.focusAreas} />
              <CodingStats identity={identity} metrics={metrics} />
            </Reveal>

            {githubStats && (
              <Reveal delay={250}>
                <GithubHeatmap stats={githubStats} />
              </Reveal>
            )}
          </div>
        </section>

        <section className="border-t border-line/60 bg-abyss/40 py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <SectionHeading
              index="002"
              label="Experience"
              title={ABOUT_CONFIG.experienceTitle}
              readout="θ RECENCY = WARMTH"
            />
            <div className="thermal-rail space-y-14">
              {experiences.map((experience) => (
                <div
                  key={`${experience.company}-${experience.period}`}
                  className="relative grid gap-8 md:grid-cols-[1fr_1.4fr]"
                >
                  <span
                    className={`thermal-node ${
                      /present|current|now/i.test(experience.period)
                        ? "thermal-node-hot"
                        : "thermal-node-cold"
                    }`}
                    aria-hidden
                  />
                  <Reveal>
                    <div>
                      <h3 className="font-display text-2xl font-bold">
                        {experience.company}
                      </h3>
                      <p className="mt-1 font-mono text-sm text-flame">
                        {experience.role}
                      </p>
                      <p className="mt-1 font-mono text-xs text-faint">
                        {experience.period}
                      </p>
                      {experience.summary ? (
                        <p className="mt-5 leading-relaxed text-mist">
                          {experience.summary}
                        </p>
                      ) : null}
                    </div>
                  </Reveal>
                  {experience.highlights.length > 0 ? (
                    <Reveal delay={120}>
                      <ul className="space-y-4">
                        {experience.highlights.map((highlight) => (
                          <li
                            key={highlight}
                            className="flex gap-3 leading-relaxed"
                          >
                            <span
                              className="mt-[9px] size-1 shrink-0 rounded-full bg-ember/70"
                              aria-hidden
                            />
                            <span className="text-sm text-polar/80">
                              {highlight}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </Reveal>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <SectionHeading
              index="003"
              label="Capabilities"
              title="Skills Matrix"
              readout="θ FUNCTIONAL CLUSTERS"
            />
            <SkillsMatrix skills={skills} />
          </div>
        </section>

        <Credentials education={education} certifications={certifications} />
      </main>
      <SiteFooter />
    </>
  );
}
