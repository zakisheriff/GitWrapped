import type { Wrapped } from "./types";

export type Player = { login: string; avatar: string | null; score: number };

export type Duel = {
  year: number;
  players: [Player, Player];
  /** 0 or 1 for whoever won more rounds, or null for a draw. */
  winner: 0 | 1 | null;
  headline: string;
  rows: Array<[label: string, one: number, two: number]>;
};

/** Every row is a round. The bigger number takes it, and a tie counts for nobody. */
export function buildDuel(a: Wrapped, b: Wrapped): Duel {
  const rows: Duel["rows"] = [
    ["Contributions", a.total, b.total],
    ["Commits", a.commits, b.commits],
    ["Longest streak", a.streak.length, b.streak.length],
    ["Active days", a.activeDays, b.activeDays],
    ["Best day", a.peakDay.count, b.peakDay.count],
    ["Pull requests", a.pullRequests, b.pullRequests],
    ["Reviews", a.reviews, b.reviews],
    ["Stars", a.stars, b.stars],
    ["Languages", a.languages.length, b.languages.length],
  ];
  const one = rows.filter(([, left, right]) => left > right).length;
  const two = rows.filter(([, left, right]) => right > left).length;
  const winner = one === two ? null : one > two ? 0 : 1;
  return {
    year: a.year,
    players: [{ login: a.login, avatar: a.avatar, score: one }, { login: b.login, avatar: b.avatar, score: two }],
    winner,
    headline: winner === null ? "It’s a draw. Merge already" : `@${[a, b][winner].login} takes ${a.year}`,
    rows,
  };
}
