import { num, plural } from "@/lib/format";
import type { SlideProps } from "../deck";
import { Beat, useCount, usePhase } from "../slide";

const cheer = (value: number) =>
  value < 100 ? "Warming up" : value < 500 ? "Oh, nice" : value < 1000 ? "Hang on" : value < 3000 ? "Outrageous" : "Please hydrate";

export function Tally({ wrapped }: SlideProps) {
  const phase = usePhase(200, 900, 2500, 5000);
  const value = useCount(wrapped.total, phase >= 3, 2400);
  return (
    <div className="stack center">
      <Beat show={phase >= 1 && phase < 3}>
        <h2 className="title">You were busy this year</h2>
        <Beat show={phase >= 2}><p className="note">So we counted.</p></Beat>
      </Beat>
      <Beat show={phase >= 3}>
        <p className="lead">{cheer(value)}</p>
        <p className="huge" data-landed={phase >= 4}>{num(value)}</p>
        <p className="title">contributions</p>
        <Beat show={phase >= 4}>
          <p className="note">
            {plural(wrapped.commits, "commit")}, {plural(wrapped.pullRequests, "pull request")}, {plural(wrapped.reviews, "review")} and {plural(wrapped.issues, "issue")}.
          </p>
        </Beat>
      </Beat>
    </div>
  );
}
