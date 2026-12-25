import { expect, it } from "vitest";
import { parseUser, parseYears, type UserResponse } from "@/lib/github-parse";

const entry = (name: string, isPrivate: boolean) => ({
  contributions: { totalCount: 4, nodes: [{ occurredAt: "2026-02-03T08:00:00Z" }] },
  repository: { name, description: null, isPrivate, stargazerCount: 1, owner: { login: "a" }, primaryLanguage: null },
});

const response: UserResponse = {
  user: {
    login: "a", name: null, avatarUrl: "https://example.com/a.png", createdAt: "2020-01-01T00:00:00Z",
    contributionsCollection: {
      contributionYears: [2026],
      totalCommitContributions: 8, totalPullRequestContributions: 0, totalIssueContributions: 0,
      totalPullRequestReviewContributions: 0, totalRepositoryContributions: 1, restrictedContributionsCount: 3, totalRepositoriesWithContributedCommits: 2,
      contributionCalendar: { weeks: [{ contributionDays: [{ date: "2026-02-03", contributionCount: 8 }] }] },
      commitContributionsByRepository: [entry("public", false), entry("secret", true)],
    },
  },
};

it("never lets a private repo through", () => {
  const raw = parseUser(response, 2026, []);
  expect(raw.repos.map(({ name }) => name)).toEqual(["public"]);
  expect(raw.repoCount).toBe(1);
  expect(JSON.stringify(raw)).not.toContain("secret");
});

it("keeps new repos and private work apart", () => {
  expect(parseUser(response, 2026, [])).toMatchObject({ commits: 8, created: 1, hidden: 3 });
});

it("reads aliased year totals", () => {
  expect(parseYears({ user: { y2024: { contributionCalendar: { totalContributions: 7 } } } })).toEqual([
    { year: 2024, total: 7 },
  ]);
});
