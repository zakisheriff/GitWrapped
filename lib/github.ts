import "server-only";
import { unstable_cache } from "next/cache";
import { parseUser, parseYears, type UserResponse, type YearsResponse } from "./github-parse";
import { githubToken } from "./token";
import type { RawYear } from "./types";

export type GitHubErrorKind = "no-token" | "not-found" | "rate-limited" | "unavailable";

export class GitHubError extends Error {
  constructor(readonly kind: GitHubErrorKind) {
    super(kind);
  }
}

export const USER_QUERY = `query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    login name createdAt avatarUrl(size: 240)
    contributionsCollection(from: $from, to: $to) {
      contributionYears
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      totalPullRequestReviewContributions
      totalRepositoryContributions
      restrictedContributionsCount
      totalRepositoriesWithContributedCommits
      contributionCalendar { weeks { contributionDays { date contributionCount } } }
      commitContributionsByRepository(maxRepositories: 100) {
        contributions(first: 1, orderBy: { field: OCCURRED_AT, direction: ASC }) {
          totalCount
          nodes { occurredAt }
        }
        repository {
          name description isPrivate stargazerCount
          owner { login }
          primaryLanguage { name }
        }
      }
    }
  }
}`;

export const yearsQuery = (years: number[]) => `query($login: String!) {
  user(login: $login) {
    ${years
      .map(
        (year) =>
          `y${year}: contributionsCollection(from: "${year}-01-01T00:00:00Z", to: "${year}-12-31T23:59:59Z") { contributionCalendar { totalContributions } }`,
      )
      .join("\n    ")}
  }
}`;

async function ask<T>(query: string, variables: Record<string, string>): Promise<T> {
  const token = await githubToken();
  if (!token) throw new GitHubError("no-token");

  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(20_000),
  }).catch(() => {
    throw new GitHubError("unavailable");
  });

  if (response.status === 403 || response.status === 429) throw new GitHubError("rate-limited");
  if (!response.ok) throw new GitHubError("unavailable");

  const body = (await response.json()) as { data?: T; errors?: Array<{ type?: string }> };
  if (body.errors?.some(({ type }) => type === "NOT_FOUND")) throw new GitHubError("not-found");
  if (body.errors?.some(({ type }) => type === "RATE_LIMITED")) throw new GitHubError("rate-limited");
  if (body.errors || !body.data) throw new GitHubError("unavailable");
  return body.data;
}

/** GitHub gives up on busy accounts after ten seconds, but has the answer ready the second time. */
async function graphql<T>(query: string, variables: Record<string, string>): Promise<T> {
  return ask<T>(query, variables).catch((error: unknown) => {
    if (error instanceof GitHubError && error.kind === "unavailable") return ask<T>(query, variables);
    throw error;
  });
}

async function loadYear(login: string, year: number): Promise<RawYear> {
  const user = await graphql<UserResponse>(USER_QUERY, {
    login,
    from: `${year}-01-01T00:00:00Z`,
    to: `${year}-12-31T23:59:59Z`,
  });
  const years = user.user.contributionsCollection.contributionYears.filter((entry) => entry <= year);
  const totals = years.length ? await graphql<YearsResponse>(yearsQuery(years), { login }) : { user: {} };
  return parseUser(user, year, parseYears(totals));
}

/**
 * The minute is part of the key. A copy that has merely expired is still shown once more while a new one
 * loads, so the same search could give an old total and then a new one. A new key always waits for GitHub.
 */
const yearAt = unstable_cache((login: string, year: number, _minute: number) => loadYear(login, year), ["github-year-3"], { revalidate: 60 });

export const fetchYear = (login: string, year: number) => yearAt(login, year, Math.floor(Date.now() / 60_000));
