import type { CSSProperties } from "react";
import { shortDate } from "@/lib/format";
import type { SlideProps } from "../deck";
import { Roll } from "../roll";
import { Beat, usePhase } from "../slide";

export function StreakSlide({ wrapped }: SlideProps) {
  const { streak } = wrapped;
  const phase = usePhase(300, 2300, 4600);
  const squares = Math.min(streak.length, 84);
  return (
    <div className="stack center porthole">
      <Beat show={phase === 1}>
        <h2 className="title">Then you forgot how to take a day off</h2>
      </Beat>
      <Beat show={phase >= 2}>
        <p className="lead">Longest streak</p>
        <Roll className="huge" value={phase >= 2 ? streak.length : 0} seconds={2} />
        <p className="title">{streak.length === 1 ? "day" : "days"} in a row</p>
        <div className="squares" aria-hidden="true">
          {Array.from({ length: squares }, (_, index) => (
            <i key={index} data-on={phase >= 2} style={{ "--at": index / squares } as CSSProperties} />
          ))}
        </div>
        <Beat show={phase >= 3}><p className="note">{shortDate(streak.start)} to {shortDate(streak.end)}. The graph thanks you.</p></Beat>
      </Beat>
    </div>
  );
}
