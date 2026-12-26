import { max } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import {
  experiences,
  identity,
  lessons,
  projects,
  resumes,
  skills,
} from "@/db/schema";
import { CACHE_TAGS, CONTENT_CACHE_LIFE } from "@/lib/cache-config";

export interface LastModified {
  home: Date;
  about: Date;
  contact: Date;
  projects: Date;
  resume: Date;
  lessons: Date;
  /** By slug. */
  project: Record<string, Date>;
}

/** When the content behind each page last changed, for the sitemap. */
export async function getLastModified(): Promise<LastModified> {
  "use cache";
  cacheTag(CACHE_TAGS.projects, CACHE_TAGS.profile, CACHE_TAGS.resume);
  cacheLife(CONTENT_CACHE_LIFE);

  const [projectRows, [who], [work], [skill], [resume], [lesson]] =
    await Promise.all([
      db
        .select({ slug: projects.slug, updatedAt: projects.updatedAt })
        .from(projects),
      db.select({ at: max(identity.updatedAt) }).from(identity),
      db.select({ at: max(experiences.updatedAt) }).from(experiences),
      db.select({ at: max(skills.updatedAt) }).from(skills),
      db.select({ at: max(resumes.updatedAt) }).from(resumes),
      db.select({ at: max(lessons.updatedAt) }).from(lessons),
    ]);

  const allProjects = latest(projectRows.map((row) => row.updatedAt));
  return {
    home: latest([allProjects, who.at]),
    about: latest([who.at, work.at, skill.at]),
    contact: latest([who.at]),
    projects: allProjects,
    resume: latest([resume.at]),
    lessons: latest([lesson.at]),
    project: Object.fromEntries(
      projectRows.map((row) => [row.slug, row.updatedAt]),
    ),
  };
}

function latest(dates: (Date | null)[]): Date {
  return new Date(Math.max(...dates.map((date) => date?.getTime() ?? 0)));
}
