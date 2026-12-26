import { longDate, num, percent, plural } from "./format";
import type { Palette } from "./gl/palette";
import type { Scene } from "./gl/thermal";
import type { StatusId, Wrapped } from "./types";

export type ShareKind = "summary" | "total" | "languages" | "status" | "peak" | "streak" | "repos" | "years";

export type ShareSpec = {
  scene: Scene;
  palette: Palette;
  eyebrow: string;
  headline: string;
  note: string;
  /** Whose picture goes on top, on cards about the whole year. */
  face?: { login: string; avatar: string | null };
  /** The chrome keepsake above the commit status, the same as in the story. */
  charm?: StatusId;
  rows?: Array<[string, string]>;
};

/** The words on every shareable card. The preview and the image both read from here. */
export function shareSpec(kind: ShareKind, w: Wrapped): ShareSpec {
  switch (kind) {
    case "summary":
      return {
        scene: "arcs", palette: "coral", eyebrow: `@${w.login}`, headline: num(w.total), note: "contributions", face: w,
        rows: [
          ["Longest streak", plural(w.streak.length, "day")],
          ["Top language", w.languages[0]?.name ?? "A mystery"],
          ["Top repo", w.repos[0]?.name ?? "Top secret"],
          ["Loudest day", longDate(w.peakDay.date)],
          ["Commit status", w.status.title],
        ],
      };
    case "total":
      return {
        scene: "flow", palette: "lime", eyebrow: "I shipped", headline: num(w.total), note: `contributions in ${w.year}`,
        rows: [
          ["Commits", num(w.commits)], ["Pull requests", num(w.pullRequests)],
          ["Reviews", num(w.reviews)], ["Issues", num(w.issues)],
        ],
      };
    case "languages":
      return {
        scene: "arcs", palette: "coral", eyebrow: "My top language", headline: w.languages[0]?.name ?? "", note: "ranked by commits",
        rows: w.languages.slice(0, 5).map(({ name, share }) => [name, percent(share)]),
      };
    case "status":
      return {
        scene: "glow", palette: "violet", eyebrow: "My commit status", headline: w.status.title,
        note: w.status.line.replace(/\*\*/g, ""), charm: w.status.id,
      };
    case "peak":
      return {
        scene: "flow", palette: "coral", eyebrow: "My loudest day", headline: longDate(w.peakDay.date),
        note: `${plural(w.peakDay.count, "contribution")} before midnight`,
      };
    case "streak":
      return {
        scene: "portal", palette: "lime", eyebrow: "My longest streak", headline: plural(w.streak.length, "day"),
        note: `${longDate(w.streak.start)} to ${longDate(w.streak.end)}`,
      };
    case "repos":
      return {
        scene: "ripple", palette: "violet", eyebrow: "My top repo", headline: w.repos[0]?.name ?? "", note: plural(w.repos[0]?.commits ?? 0, "commit"),
        rows: w.repos.slice(1, 5).map(({ name, commits }) => [name, num(commits)]),
      };
    case "years":
      return {
        scene: "tunnel", palette: "violet", eyebrow: "On GitHub since", headline: String(w.years[0]?.year ?? w.year), note: "contributions by year",
        rows: w.years.slice(-6).map(({ year, total }) => [String(year), num(total)]),
      };
  }
}
