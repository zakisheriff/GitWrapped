import type { ComponentType } from "react";
import type { Palette } from "@/lib/gl/palette";
import type { Scene } from "@/lib/gl/thermal";
import type { ShareKind } from "@/lib/share";
import type { Wrapped } from "@/lib/types";
import { Cards } from "./slides/cards";
import { First } from "./slides/first";
import { Guess } from "./slides/guess";
import { Intro } from "./slides/intro";
import { Languages } from "./slides/languages";
import { Outro } from "./slides/outro";
import { Peak } from "./slides/peak";
import { Repos } from "./slides/repos";
import { StatusSlide } from "./slides/status";
import { StreakSlide } from "./slides/streak";
import { Tally } from "./slides/tally";
import { TimeMachine } from "./slides/time-machine";
import { Versus } from "./slides/versus";

export type SlideProps = { wrapped: Wrapped; share: (kind: ShareKind) => void };

export type Chapter = {
  id: string;
  label: string;
  scene: Scene;
  palette: Palette;
  /** How long the progress bar runs before Next appears. */
  ms: number;
  share?: ShareKind;
  /** Holds the progress bar until the reader has done something. */
  waits?: boolean;
  Component: ComponentType<SlideProps>;
};

/** Leaves out any chapter there is no honest data for. */
export function buildDeck(wrapped: Wrapped): Chapter[] {
  const deck: Array<Chapter | false> = [
    { id: "intro", label: "Welcome", scene: "ripple", palette: "violet", ms: 3200, Component: Intro },
    { id: "first", label: "Your first contribution", scene: "arcs", palette: "coral", ms: 5200, Component: First },
    // Asked before the total is shown, or there would be nothing left to guess.
    Boolean(wrapped.lastTotal) && {
      id: "guess", label: "This year against last year", scene: "ripple", palette: "violet", ms: 4200, waits: true, Component: Guess,
    },
    { id: "tally", label: "Your contributions", scene: "flow", palette: "lime", ms: 6400, share: "total", Component: Tally },
    wrapped.languages.length > 0 && {
      id: "languages", label: "Your top languages", scene: "arcs", palette: "coral", ms: 5000, share: "languages", Component: Languages,
    },
    { id: "status", label: "Your commit status", scene: "glow", palette: "violet", ms: 6000, share: "status", Component: StatusSlide },
    { id: "peak", label: "Your loudest day", scene: "flow", palette: "coral", ms: 5600, share: "peak", Component: Peak },
    wrapped.streak.length > 1 && {
      id: "streak", label: "Your longest streak", scene: "portal", palette: "lime", ms: 6200, share: "streak", Component: StreakSlide,
    },
    wrapped.repos.length > 0 && {
      id: "repos", label: "Your top repos", scene: "glow", palette: "violet", ms: 900, waits: true, share: "repos", Component: Repos,
    },
    wrapped.years.length > 1 && {
      id: "years", label: "Your years on GitHub", scene: "tunnel", palette: "violet", ms: 7600, share: "years", Component: TimeMachine,
    },
    { id: "outro", label: "The end of the year", scene: "ripple", palette: "violet", ms: 4200, Component: Outro },
    { id: "cards", label: "Your share cards", scene: "glow", palette: "coral", ms: 900, Component: Cards },
    { id: "versus", label: "Head to Head", scene: "ripple", palette: "lime", ms: 1200, Component: Versus },
  ];
  return deck.filter((chapter) => chapter !== false);
}
