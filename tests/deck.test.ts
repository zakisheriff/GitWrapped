import { expect, it } from "vitest";
import { buildDeck } from "@/components/deck";
import { demoYear } from "@/lib/demo";
import { buildWrapped } from "@/lib/stats";

it("asks for the guess before anything can show the total", () => {
  const deck = buildDeck(buildWrapped(demoYear(2026, "2026-12-25"), "2026-12-25"));
  const guess = deck.findIndex(({ id }) => id === "guess");
  expect(guess).toBeGreaterThan(0);
  expect(deck[guess + 1].id).toBe("tally");
  expect(deck.slice(0, guess + 1).some(({ share }) => share === "total")).toBe(false);
});
