import type {
  AchievementStat,
  Education,
  Experience,
  Identity,
  Lesson,
  Project,
  Resume,
} from "@/types/content";

/** One checkable statement from the database, and the page that shows it. */
export interface Fact {
  id: string;
  text: string;
  label: string;
  href: string;
  /** Belongs to a short introduction of Ankit. */
  intro?: true;
  /** Sent with every question, so that a model understands other words too. */
  card?: true;
}

export interface FactSource {
  identity: Identity;
  projects: Project[];
  experiences: Experience[];
  education: Education;
  skills: { category: string; name: string }[];
  resumes: Resume[];
  stats: AchievementStat[];
  lessons: Lesson[];
}

/** Every fact the terminal may use. Nothing else reaches the model. */
export function buildFacts(source: FactSource): Fact[] {
  const { identity } = source;
  const about = { label: "About", href: "/about" };
  const facts: Omit<Fact, "id">[] = [
    {
      ...about,
      intro: true,
      card: true,
      text: `Ankit: ${identity.positioning}`,
    },
    ...source.experiences.slice(0, 1).map((job) => ({
      ...about,
      intro: true as const,
      card: true as const,
      text: `Present job, where Ankit works: ${job.role} at ${job.company}, ${job.period}.`,
    })),
    {
      label: "Projects",
      href: "/projects",
      intro: true,
      card: true,
      text: `Projects, what Ankit has built: ${source.projects
        .map((p) => `${p.name}: ${p.tagline}`)
        .join(" ")}`,
    },
    { ...about, card: true, text: `Ankit is based in ${identity.location}.` },
    {
      label: "Contact",
      href: "/contact",
      card: true,
      text: "Contact, hire or email: Ankit is open to backend, full-stack and AI engineering roles. The contact page has the email address.",
    },
    {
      ...about,
      card: true,
      text: `Education, degree and college: ${source.education.degree}, ${source.education.institution}, ${source.education.period}, CGPA ${source.education.cgpa}.`,
    },
    {
      label: "Resumes",
      href: "/resume",
      text: `Resume or CV: ${source.resumes.map((r) => r.label).join(", ")}.`,
    },
    ...source.experiences.map((job) => ({
      ...about,
      text: [
        `Experience, job at ${job.company}: ${job.role}, ${job.period}.`,
        job.summary,
        ...job.highlights,
      ]
        .filter(Boolean)
        .join(" "),
    })),
    ...source.stats.map((stat) => ({
      ...about,
      card: true as const,
      text: `Achievement: ${stat.label}: ${stat.value}${stat.detail ? `, ${stat.detail}` : ""}.`,
    })),
    ...[...new Set(source.skills.map((s) => s.category))].map((category) => ({
      ...about,
      card: true as const,
      text: `Skills, ${category}: ${source.skills
        .filter((s) => s.category === category)
        .map((s) => s.name)
        .join(", ")}.`,
    })),
    ...source.projects.flatMap(projectFacts),
    ...source.lessons.map((lesson) => ({
      label: "What I got wrong",
      href: "/lessons",
      text: `Lesson, a mistake in ${
        source.projects.find((p) => p.slug === lesson.projectSlug)?.name ??
        lesson.projectSlug
      }: ${lesson.title}. Believed: ${lesson.believed} Measured: ${lesson.measured} Changed: ${lesson.changed}`,
    })),
  ];
  return facts.map((fact, i) => ({ id: `f${i + 1}`, ...fact }));
}

function projectFacts(project: Project): Omit<Fact, "id">[] {
  const page = { label: project.name, href: `/projects/${project.slug}` };
  const say = (text: string) => ({ ...page, text: `${project.name}: ${text}` });
  return [
    say(`${project.tagline} ${project.summary} Built with ${project.stack}.`),
    say(project.story.join(" ")),
    say(`Decisions: ${project.highlights.join(". ")}.`),
    ...project.numbers.map((n) =>
      say(`${n.value} ${n.label}. Measured: ${n.conditions}`),
    ),
    ...(project.hardCases.length > 0
      ? [
          say(
            `Hard cases: ${project.hardCases
              .map((c) => `${c.case}: ${c.whatHappens}`)
              .join(" ")}`,
          ),
        ]
      : []),
    ...(project.limits.length > 0
      ? [say(`Limits, what is missing: ${project.limits.join(" ")}`)]
      : []),
  ];
}
