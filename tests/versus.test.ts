import { expect, it } from "vitest";
import { demoYear } from "@/lib/demo";
import { buildWrapped } from "@/lib/stats";
import { buildDuel } from "@/lib/versus";

const one = { ...buildWrapped(demoYear(2026), "2026-12-31"), login: "one" };

it("scores rounds won and leaves ties out", () => {
  const two = { ...one, login: "two", total: 0, commits: 0, pullRequests: one.pullRequests + 1 };
  const duel = buildDuel(one, two);
  expect(duel.players.map(({ score }) => score)).toEqual([2, 1]);
  expect(duel.winner).toBe(0);
  expect(duel.headline).toBe("@one takes 2026");
  expect(buildDuel(two, one).winner).toBe(1);
});

it("calls a draw when nobody is ahead", () => {
  expect(buildDuel(one, { ...one, login: "two" })).toMatchObject({ winner: null, players: [{ score: 0 }, { score: 0 }] });
});
