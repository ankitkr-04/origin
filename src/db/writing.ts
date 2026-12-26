import { asc, desc } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { articles, lessons } from "@/db/schema";
import { getMediumPosts } from "@/lib/api/medium";
import { CACHE_TAGS, CONTENT_CACHE_LIFE } from "@/lib/cache-config";
import type { Article, Lesson } from "@/types/content";

const SHOWN = 3;

export async function getLessons(): Promise<Lesson[]> {
  "use cache";
  cacheTag(CACHE_TAGS.projects);
  cacheLife(CONTENT_CACHE_LIFE);
  return db
    .select({
      projectSlug: lessons.projectSlug,
      title: lessons.title,
      believed: lessons.believed,
      measured: lessons.measured,
      changed: lessons.changed,
      sourceUrl: lessons.sourceUrl,
    })
    .from(lessons)
    .orderBy(asc(lessons.sortOrder));
}

async function getStoredArticles(): Promise<Article[]> {
  "use cache";
  cacheTag(CACHE_TAGS.writing);
  cacheLife(CONTENT_CACHE_LIFE);
  return db
    .select({
      title: articles.title,
      url: articles.url,
      publishedAt: articles.publishedAt,
    })
    .from(articles)
    .orderBy(desc(articles.publishedAt));
}

/** The newest posts from Medium, or the stored ones when it cannot be read. */
export async function getArticles(): Promise<Article[]> {
  const live = await getMediumPosts();
  return (live ?? (await getStoredArticles())).slice(0, SHOWN);
}
