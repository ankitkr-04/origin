import { cacheLife, cacheTag } from "next/cache";
import {
  CACHE_TAGS,
  FAILED_FETCH_CACHE_LIFE,
  GITHUB_CACHE_LIFE,
} from "@/lib/cache-config";

interface ContributionDay {
  contributionCount: number;
  date: string;
}

interface Week {
  contributionDays: ContributionDay[];
}

export interface GithubStats {
  totalContributions: number;
  totalRepos: number;
  weeks: Week[];
  /** ISO time of this answer. */
  fetchedAt: string;
}

interface GithubGraphQLResponse {
  data?: {
    user?: {
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: number;
          weeks: Week[];
        };
      };
      repositories: {
        totalCount: number;
      };
    };
  };
  errors?: unknown[];
}

const GITHUB_GRAPHQL_API = "https://api.github.com/graphql";

const USER_CONTRIBUTIONS_QUERY = `
  query($userName: String!) {
    user(login: $userName) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              contributionCount
              date
            }
          }
        }
      }
      repositories(privacy: PUBLIC) {
        totalCount
      }
    }
  }
`;

/**
 * Contribution data for the last 12 months, or null when GitHub cannot be
 * read. It must not throw: an error inside "use cache" stops the whole build,
 * so one expired token would block every deploy.
 */
export async function getGithubStats(
  username: string,
): Promise<GithubStats | null> {
  "use cache";
  cacheTag(CACHE_TAGS.githubContributions);

  const stats = await fetchGithubStats(username);
  cacheLife(stats ? GITHUB_CACHE_LIFE : FAILED_FETCH_CACHE_LIFE);
  return stats;
}

async function fetchGithubStats(username: string): Promise<GithubStats | null> {
  const token = process.env.GITHUB_PERSONAL_ACCESS_TOKEN;
  if (!token) return unavailable("GITHUB_PERSONAL_ACCESS_TOKEN is not set");

  const response = await fetch(GITHUB_GRAPHQL_API, {
    cache: "no-store", // "use cache" above keeps the result
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query: USER_CONTRIBUTIONS_QUERY,
      variables: { userName: username },
    }),
  }).catch(() => null);

  if (!response) return unavailable("no connection");
  if (!response.ok) return unavailable(`HTTP ${response.status}`);

  const { data, errors }: GithubGraphQLResponse = await response.json();
  if (errors || !data?.user) return unavailable("GraphQL error");

  const { contributionsCollection, repositories } = data.user;
  return {
    totalContributions:
      contributionsCollection.contributionCalendar.totalContributions,
    totalRepos: repositories.totalCount,
    weeks: contributionsCollection.contributionCalendar.weeks,
    fetchedAt: new Date().toISOString(),
  };
}

function unavailable(reason: string): null {
  console.error(JSON.stringify({ event: "github_stats_unavailable", reason }));
  return null;
}
