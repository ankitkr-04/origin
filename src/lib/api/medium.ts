import { cacheLife, cacheTag } from "next/cache";
import {
  CACHE_TAGS,
  FAILED_FETCH_CACHE_LIFE,
  WRITING_CACHE_LIFE,
} from "@/lib/cache-config";
import { parseFeed } from "@/lib/feed";
import { MEDIUM_HANDLE } from "@/lib/profiles";
import type { Article } from "@/types/content";

const FEED_URL = `https://medium.com/feed/${MEDIUM_HANDLE}`;
const TIMEOUT_MS = 5000;

/** The posts of the Medium feed, or null when it cannot be read. */
export async function getMediumPosts(): Promise<Article[] | null> {
  "use cache";
  cacheTag(CACHE_TAGS.writing);

  const posts = await readFeed();
  cacheLife(posts ? WRITING_CACHE_LIFE : FAILED_FETCH_CACHE_LIFE);
  return posts;
}

async function readFeed(): Promise<Article[] | null> {
  try {
    const response = await fetch(FEED_URL, {
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`status ${response.status}`);
    const posts = parseFeed(await response.text());
    if (posts.length === 0) throw new Error("no posts in the feed");
    return posts;
  } catch (error) {
    console.error(
      JSON.stringify({ event: "medium_unavailable", reason: String(error) }),
    );
    return null;
  }
}
