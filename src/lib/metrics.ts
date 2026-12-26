import { getIdentity } from "@/db/identity";
import type { SolvedCounts } from "@/types/content";
import { getCodeforcesStats } from "./api/codeforces";
import { type GithubStats, getGithubStats } from "./api/github";
import { getLeetcodeStats } from "./api/leetcode";

/** Shown when a provider is down. The real total was 556 in December 2026. */
const SOLVED_AT_LEAST = "300+";

export interface SystemMetrics extends SolvedCounts {
  /** LeetCode and Codeforces together, ready to show. */
  totalSolved: string;
  githubData: GithubStats | null;
}

/** Live numbers from GitHub, LeetCode and Codeforces. One may fail alone. */
export async function getSystemMetrics(): Promise<SystemMetrics> {
  const identity = await getIdentity();
  const [github, leetcode, codeforces] = await Promise.allSettled([
    getGithubStats(identity.githubHandle),
    getLeetcodeStats(identity.leetcodeHandle),
    getCodeforcesStats(identity.codeforcesHandle),
  ]);

  const leetcodeSolved =
    leetcode.status === "fulfilled"
      ? (leetcode.value?.totalSolved ?? null)
      : null;
  const codeforcesSolved =
    codeforces.status === "fulfilled"
      ? (codeforces.value?.totalSolved ?? null)
      : null;

  return {
    leetcodeSolved,
    codeforcesSolved,
    totalSolved:
      leetcodeSolved !== null && codeforcesSolved !== null
        ? String(leetcodeSolved + codeforcesSolved)
        : SOLVED_AT_LEAST,
    githubData: github.status === "fulfilled" ? github.value : null,
  };
}
