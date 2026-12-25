import { expect, it } from "vitest";
import { demoYear } from "@/lib/demo";
import { buildWrapped } from "@/lib/stats";
import { buildDuel, standings, versusPath } from "@/lib/versus";

const one = { ...buildWrapped(demoYear(2026), "2026-12-31"), login: "one" };

it("scores rounds won and leaves ties out", () => {
  const two = { ...one, login: "two", total: 0, commits: 0, pullRequests: one.pullRequests + 1 };
  const duel = buildDuel([one, two]);
  expect(duel.players.map(({ score }) => score)).toEqual([2, 1]);
  expect(duel.winner).toBe(0);
  expect(duel.headline).toBe("@one takes 2026");
  expect(buildDuel([two, one]).winner).toBe(1);
});

it("calls a draw when nobody is ahead", () => {
  expect(buildDuel([one, { ...one, login: "two" }])).toMatchObject({ winner: null, players: [{ score: 0 }, { score: 0 }] });
});

it("ranks a whole group, with ties sharing a place", () => {
  const two = { ...one, login: "two", total: one.total + 1, commits: one.commits + 1 };
  const three = { ...one, login: "three", reviews: one.reviews + 1 };
  const four = { ...one, login: "four", pullRequests: one.pullRequests + 1 };
  const duel = buildDuel([one, three, four, two]);
  expect(duel.winner).toBe(3);
  expect(standings(duel).map(({ login, place }) => [login, place])).toEqual([["two", 1], ["three", 2], ["four", 2], ["one", 4]]);
});

it("builds one address for everyone", () => {
  expect(versusPath(["a", "b", "A", "c"])).toBe("/vs/a/b/c");
  expect(versusPath(["a", "a"])).toBe("/a");
  expect(versusPath([..."abcdefgh"])).toBe("/vs/a/b/c/d/e/f");
});
