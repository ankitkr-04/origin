import { asc, desc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { resumes } from "@/db/schema";
import { CACHE_TAGS, CONTENT_CACHE_LIFE } from "@/lib/cache-config";
import type { Resume } from "@/types/content";

export async function getCurrentResume() {
  "use cache";
  cacheTag(CACHE_TAGS.resume);
  cacheLife(CONTENT_CACHE_LIFE);

  const [current] = await db
    .select()
    .from(resumes)
    .where(eq(resumes.isCurrent, true))
    .limit(1);

  if (current) return current;

  const [latestPublic] = await db
    .select()
    .from(resumes)
    .where(eq(resumes.isPublic, true))
    .orderBy(desc(resumes.updatedAt))
    .limit(1);

  return latestPublic || null;
}

/** One for each role, with its older versions. The full-stack resume first, then by name. */
export async function getResumes(): Promise<Resume[]> {
  "use cache";
  cacheTag(CACHE_TAGS.resume);
  cacheLife(CONTENT_CACHE_LIFE);

  const rows = await db
    .select()
    .from(resumes)
    .where(eq(resumes.isPublic, true))
    .orderBy(
      desc(resumes.isCurrent),
      asc(resumes.label),
      desc(resumes.updatedAt),
    );

  const byRole = new Map<string, Resume>();
  for (const { label, fileUrl, focusAreas, updatedAt } of rows) {
    const newest = byRole.get(label);
    if (newest) {
      const focus = focusAreas.join(", ");
      newest.earlier.push({ fileUrl, focus, date: updatedAt });
    } else {
      byRole.set(label, { label, fileUrl, focusAreas, earlier: [] });
    }
  }
  return [...byRole.values()];
}
