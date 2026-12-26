/** Shared cache tags and lifetimes for DB-backed reads. */

export const CACHE_TAGS = {
  projects: "projects",
  profile: "profile",
  resume: "resume",
  github: "github",
  githubContributions: "githubContributions",
  coding: "coding",
  writing: "writing",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

const DAY = 60 * 60 * 24;

/** Portfolio content is write-once and rarely changes — cache it for weeks. */
export const CONTENT_CACHE_LIFE = {
  stale: DAY,
  revalidate: DAY * 15,
  expire: DAY * 30,
} as const;

const HOUR = 60 * 60;

/** GitHub activity changes during the day. */
export const GITHUB_CACHE_LIFE = {
  stale: 60 * 5,
  revalidate: HOUR,
  expire: DAY * 7,
} as const;

/** After a failed request: ask again soon, but do not hammer the provider. */
export const FAILED_FETCH_CACHE_LIFE = {
  stale: 60,
  revalidate: 60 * 5,
  expire: DAY,
} as const;

/** New posts are rare: the Medium feed is read once a day. */
export const WRITING_CACHE_LIFE = {
  stale: HOUR,
  revalidate: DAY,
  expire: DAY * 7,
} as const;

/** LeetCode and Codeforces counts move slowly. */
export const LIVE_STATS_CACHE_LIFE = {
  stale: DAY,
  revalidate: DAY * 2,
  expire: DAY * 7,
} as const;
