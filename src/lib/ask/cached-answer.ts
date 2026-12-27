import { cacheLife, cacheTag } from "next/cache";
import { getIdentity } from "@/db/identity";
import {
  getEducation,
  getExperiences,
  getSkills,
  getStoredStats,
} from "@/db/profile";
import { getProjects } from "@/db/projects";
import { getResumes } from "@/db/resume";
import { getLessons } from "@/db/writing";
import { type Worded, wordAnswer } from "@/lib/ask/answer";
import { buildFacts, type Fact } from "@/lib/ask/facts";
import { factsToSend } from "@/lib/ask/pick";
import { CACHE_TAGS, CONTENT_CACHE_LIFE } from "@/lib/cache-config";
import { env } from "@/lib/env";

/** A failure is not worth keeping: the next visitor tries again. */
const NOT_KEPT = { stale: 0, revalidate: 1, expire: 1 } as const;

export type Answered =
  ({ ok: true; model: string } & Worded) | { ok: false; reason: string };

/** Everything the terminal may say, and the names of all projects. */
export async function loadFacts(): Promise<{
  facts: Fact[];
  projectNames: string[];
}> {
  const [
    identity,
    projects,
    experiences,
    education,
    skills,
    resumes,
    stats,
    lessons,
  ] = await Promise.all([
    getIdentity(),
    getProjects(),
    getExperiences(),
    getEducation(),
    getSkills(),
    getResumes(),
    getStoredStats(),
    getLessons(),
  ]);
  return {
    facts: buildFacts({
      identity,
      projects,
      experiences,
      education,
      skills,
      resumes,
      stats,
      lessons,
    }),
    projectNames: projects.map((project) => project.name),
  };
}

/**
 * The answer to a question, kept for all visitors until the content changes,
 * so that a question asked twice costs one request.
 */
export async function answerOnce(question: string): Promise<Answered> {
  "use cache: remote";
  cacheTag(
    CACHE_TAGS.profile,
    CACHE_TAGS.projects,
    CACHE_TAGS.resume,
    CACHE_TAGS.writing,
  );
  const { facts, projectNames } = await loadFacts();
  try {
    const { model, value, failed } = await wordAnswer(
      env.ASK_MODELS,
      question,
      factsToSend(question, facts),
      projectNames,
    );
    if (failed.length > 0) {
      console.warn(
        JSON.stringify({ event: "ask_model_skipped", reasons: failed }),
      );
    }
    cacheLife(CONTENT_CACHE_LIFE);
    return { ok: true, model, ...value };
  } catch (error) {
    // Returned, not thrown: a thrown error loses its message on the way out.
    cacheLife(NOT_KEPT);
    return {
      ok: false,
      reason: error instanceof Error ? error.message : String(error),
    };
  }
}
