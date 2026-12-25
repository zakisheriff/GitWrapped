import type { RawYear, YearTotal } from "./types";

export type UserResponse = {
  user: {
    login: string;
    name: string | null;
    avatarUrl: string;
    createdAt: string;
    contributionsCollection: {
      contributionYears: number[];
      totalCommitContributions: number;
      totalPullRequestContributions: number;
      totalIssueContributions: number;
      totalPullRequestReviewContributions: number;
      totalRepositoryContributions: number;
      restrictedContributionsCount: number;
      totalRepositoriesWithContributedCommits: number;
      contributionCalendar: {
        weeks: Array<{ contributionDays: Array<{ date: string; contributionCount: number }> }>;
      };
      commitContributionsByRepository: Array<{
        contributions: { totalCount: number; nodes: Array<{ occurredAt: string }> };
        repository: {
          name: string;
          description: string | null;
          isPrivate: boolean;
          stargazerCount: number;
          owner: { login: string };
          primaryLanguage: { name: string } | null;
        };
      }>;
    };
  };
};

export type YearsResponse = {
  user: Record<string, { contributionCalendar: { totalContributions: number } }>;
};

const REPO_LIMIT = 100;

export function parseYears({ user }: YearsResponse): YearTotal[] {
  return Object.entries(user).map(([key, value]) => ({
    year: Number(key.slice(1)),
    total: value.contributionCalendar.totalContributions,
  }));
}

export function parseUser({ user }: UserResponse, year: number, years: YearTotal[]): RawYear {
  const source = user.contributionsCollection;
  const listed = source.commitContributionsByRepository;
  // The token's owner can see their own private repos through this query.
  // These pages are public, so private repos must never reach them.
  const visible = listed.filter(({ repository }) => !repository.isPrivate);

  return {
    login: user.login,
    name: user.name,
    avatar: user.avatarUrl,
    createdAt: user.createdAt,
    year,
    days: source.contributionCalendar.weeks.flatMap(({ contributionDays }) =>
      contributionDays.map(({ date, contributionCount }) => ({ date, count: contributionCount })),
    ),
    commits: source.totalCommitContributions,
    pullRequests: source.totalPullRequestContributions,
    issues: source.totalIssueContributions,
    reviews: source.totalPullRequestReviewContributions,
    created: source.totalRepositoryContributions,
    hidden: source.restrictedContributionsCount,
    repos: visible.map(({ contributions, repository }) => ({
      owner: repository.owner.login,
      name: repository.name,
      description: repository.description,
      commits: contributions.totalCount,
      stars: repository.stargazerCount,
      language: repository.primaryLanguage?.name ?? null,
      firstCommit: contributions.nodes[0]?.occurredAt ?? null,
    })),
    repoCount: listed.length < REPO_LIMIT ? visible.length : source.totalRepositoriesWithContributedCommits,
    years,
  };
}
