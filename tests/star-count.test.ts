import { expect, it } from "vitest";
import { sortRepos, starsIn } from "@/lib/star-count";

const at = (date: string) => Date.parse(`${date}T00:00:00Z`) / 1000;

it("only counts the days inside the year", () => {
  // 2025-12-28 is a Sunday, so its week holds four days of 2025 and three of 2026.
  const weeks = [{ week: at("2026-12-27"), days: [1, 1, 1, 1, 1, 9, 9] }, { week: at("2025-12-28"), days: [9, 9, 9, 9, 2, 2, 2] }];
  expect(starsIn(weeks, 2026)).toBe(11);
});

it("leaves forks out and only looks up older repos that have stars", () => {
  const repo = (full_name: string, stargazers_count: number, created_at: string, fork = false) => ({ full_name, stargazers_count, created_at, fork });
  const repos = [repo("a/new", 5, "2026-02-01T00:00:00Z"), repo("a/old", 7, "2020-02-01T00:00:00Z"), repo("a/none", 0, "2020-02-01T00:00:00Z"), repo("a/fork", 99, "2020-02-01T00:00:00Z", true)];
  expect(sortRepos(repos, 2026)).toEqual({ overall: 12, fresh: 5, older: ["a/old"] });
});
