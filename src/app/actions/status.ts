"use server";

import { sql } from "drizzle-orm";
import { cacheLife } from "next/cache";
import { db } from "@/db";
import { getSystemMetrics } from "@/lib/metrics";
import type { SiteStatus } from "@/types/content";

/** Facts about the running site, for the terminal's `status` command. */
export async function getSiteStatus(): Promise<SiteStatus> {
  const [{ githubData }, databaseMs] = await Promise.all([
    getSystemMetrics(),
    measureDatabase(),
  ]);

  return {
    commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
    builtAt: process.env.BUILD_TIME ?? null,
    githubCheckedAt: githubData?.fetchedAt ?? null,
    databaseMs,
  };
}

/** Round trip of one query, or null when the database does not answer. */
async function measureDatabase(): Promise<number | null> {
  "use cache";
  // Anyone can run `status`: measure at most once a minute.
  cacheLife({ stale: 30, revalidate: 60, expire: 60 * 10 });

  const start = performance.now();
  try {
    await db.execute(sql`select 1`);
  } catch {
    console.error(JSON.stringify({ event: "status_database_unreachable" }));
    return null;
  }
  return Math.round(performance.now() - start);
}
