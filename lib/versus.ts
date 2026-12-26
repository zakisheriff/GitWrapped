import { storyPath } from "./login";
import type { Stars } from "./star-count";
import type { Wrapped } from "./types";

/** Enough for a team, and still readable on a phone. */
export const MAX_PLAYERS = 6;

export type Player = { login: string; avatar: string | null; score: number };

/** The biggest number takes the round. winner is a place in players, or null for a tie. */
export type Round = { label: string; values: number[]; winner: number | null };

export type Duel = {
  year: number;
  players: Player[];
  /** Whoever won the most rounds, or null for a draw. */
  winner: number | null;
  headline: string;
  rounds: Round[];
};

/** Where the single biggest number sits, or null if two share it. */
function best(values: number[]) {
  const top = Math.max(...values);
  const at = values.indexOf(top);
  return values.lastIndexOf(top) === at ? at : null;
}

/** Stars come from another part of GitHub, so they can be missing when the rest is there. */
export type Contender = Wrapped & { stars: Stars | null };

/** Everyone plays every round. A tie at the top counts for nobody. */
export function buildDuel(everyone: Contender[]): Duel {
  const { year } = everyone[0];
  const count = (label: string, read: (one: Contender) => number): Round => {
    const values = everyone.map(read);
    return { label, values, winner: best(values) };
  };
  const rounds = [
    count("Contributions", (one) => one.total),
    count("Commits", (one) => one.commits),
    count("Longest streak", (one) => one.streak.length),
    count("Active days", (one) => one.activeDays),
    count("Best day", (one) => one.peakDay.count),
    count("Pull requests", (one) => one.pullRequests),
    count("Languages", (one) => one.languages.length),
    // Without everyone's stars the rounds would be unfair, so nobody plays them.
    ...(everyone.every(({ stars }) => stars) ? [
      count(`Stars in ${year}`, (one) => one.stars!.thisYear),
      count("Overall stars", (one) => one.stars!.overall),
    ] : []),
  ];
  const players = everyone.map(({ login, avatar }, at) => ({
    login, avatar, score: rounds.filter(({ winner }) => winner === at).length,
  }));
  const winner = best(players.map(({ score }) => score));
  return { year, players, winner, headline: winner === null ? "It’s a draw. Merge already" : `@${players[winner].login} takes ${year}`, rounds };
}

/** Everyone from first to last. People on the same score share a place. */
export function standings({ players }: Duel) {
  return players
    .map((player, at) => ({ ...player, at, place: 1 + players.filter(({ score }) => score > player.score).length }))
    .sort((a, b) => a.place - b.place || a.at - b.at);
}

/** The address that compares these people. A name typed twice only counts once. */
export function versusPath(names: string[]) {
  const once = names.filter((name, at) => names.findIndex((other) => other.toLowerCase() === name.toLowerCase()) === at);
  return once.length > 1 ? `/vs/${once.slice(0, MAX_PLAYERS).join("/")}` : storyPath(once[0]);
}
