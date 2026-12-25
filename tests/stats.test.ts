import { describe, expect, it } from "vitest";
import { demoYear } from "@/lib/demo";
import { buildWrapped, longestStreak, rankLanguages } from "@/lib/stats";
import type { Repo } from "@/lib/types";

const day = (date: string, count: number) => ({ date, count });
const repo = (name: string, commits: number, language: string | null): Repo => ({
  owner: "a", name, description: null, commits, stars: 0, language, firstCommit: null,
});

describe("longestStreak", () => {
  it("finds the longest run and its dates", () => {
    const days = [day("2026-01-01", 1), day("2026-01-02", 0), day("2026-01-03", 2), day("2026-01-04", 1)];
    expect(longestStreak(days)).toEqual({ length: 2, start: "2026-01-03", end: "2026-01-04" });
  });
  it("is zero for a quiet year", () => {
    expect(longestStreak([day("2026-01-01", 0)]).length).toBe(0);
  });
});

describe("rankLanguages", () => {
  it("adds up commits per language and ignores repos without one", () => {
    const ranked = rankLanguages([repo("a", 5, "C"), repo("b", 9, "Go"), repo("c", 6, "C"), repo("d", 50, null)]);
    expect(ranked.map(({ name, commits }) => [name, commits])).toEqual([["C", 11], ["Go", 9]]);
    expect(ranked[0].share).toBeCloseTo(0.55);
  });
});

describe("buildWrapped", () => {
  it("never counts days that have not happened yet", () => {
    const raw = { ...demoYear(2026), days: [day("2026-05-01", 3), day("2026-05-02", 4)] };
    expect(buildWrapped(raw, "2026-05-01").total).toBe(3);
  });
  it("agrees with itself: months, weekdays and days all add up to the total", () => {
    const wrapped = buildWrapped(demoYear(2026), "2026-12-31");
    const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
    expect(sum(wrapped.months)).toBe(wrapped.total);
    expect(sum(wrapped.weekdays)).toBe(wrapped.total);
    expect(wrapped.years.at(-1)!.total).toBe(wrapped.total);
  });
  it("keeps the demo honest: contribution types add up to the total", () => {
    const { total, commits, pullRequests, issues, reviews } = buildWrapped(demoYear(2026, "2026-08-01"), "2026-08-01");
    expect(commits + pullRequests + issues + reviews).toBe(total);
  });
  it("only counts stars on repos you own", () => {
    const repos = [{ ...repo("mine", 1, null), owner: "Demo", stars: 5 }, { ...repo("theirs", 9, null), stars: 900 }];
    expect(buildWrapped({ ...demoYear(2026), repos }, "2026-12-31").stars).toBe(5);
  });
  it("survives an empty year", () => {
    const wrapped = buildWrapped({ ...demoYear(2026), days: [], repos: [], repoCount: 0, years: [] }, "2026-12-31");
    expect(wrapped.total).toBe(0);
    expect(wrapped.lastTotal).toBeNull();
    expect(wrapped.status.id).toBe("complicated");
  });
});
