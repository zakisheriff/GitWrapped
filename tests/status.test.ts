import { expect, it } from "vitest";
import { commitStatus } from "@/lib/status";

const repos = (...commits: number[]) => commits.map((count, at) => ({ owner: "a", name: `r${at}`, description: null, commits: count, stars: 0, language: null, firstCommit: null }));
const signs = { activeRatio: 0.75, activeDays: 270, weekendShare: 0.25, repos: repos(50, 40, 30), repoCount: 8 };
const verdict = (changes: Partial<typeof signs>) => commitStatus({ ...signs, ...changes }).id;

it("gives equally active people different verdicts when something else stands out", () => {
  expect(verdict({})).toBe("committed");
  expect(verdict({ repos: repos(95, 5) })).toBe("steady");
  expect(verdict({ repoCount: 40 })).toBe("open");
  expect(verdict({ weekendShare: 0.4 })).toBe("weekend");
});

it("still calls someone committed when they hardly missed a day", () => {
  expect(verdict({ activeRatio: 0.98, repos: repos(90, 10), repoCount: 20 })).toBe("committed");
});

it("does not read much into a handful of commits", () => {
  expect(verdict({ activeRatio: 0.1, activeDays: 5, weekendShare: 1, repos: repos(6), repoCount: 1 })).toBe("complicated");
  expect(verdict({ activeRatio: 0, activeDays: 0, weekendShare: 0, repos: [], repoCount: 0 })).toBe("complicated");
});
