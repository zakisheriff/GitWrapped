import { num, plural } from "@/lib/format";
import type { SlideProps } from "../deck";
import { Roll } from "../roll";
import { Beat, useCount, usePhase } from "../slide";

const cheer = (value: number) =>
  value < 100 ? "Warming up" : value < 500 ? "Oh, nice" : value < 1000 ? "Hang on" : value < 3000 ? "Outrageous" : "Please hydrate";

export function Tally({ wrapped }: SlideProps) {
  const phase = usePhase(200, 900, 2500, 5000);
  // Only draws the slide again when the words change, so the number has the phone to itself.
  const words = useCount(wrapped.total, phase >= 3, 2400, cheer);
  const parts = [plural(wrapped.commits, "commit"), plural(wrapped.pullRequests, "pull request"), plural(wrapped.reviews, "review"), plural(wrapped.issues, "issue")];
  if (wrapped.created) parts.push(plural(wrapped.created, "new repo"));
  return (
    <div className="stack center">
      <Beat show={phase >= 1 && phase < 3}>
        <h2 className="title">{wrapped.lastTotal ? "So, how many exactly?" : "You were busy this year"}</h2>
        <Beat show={phase >= 2}><p className="note">{wrapped.lastTotal ? "We counted every one." : "So we counted."}</p></Beat>
      </Beat>
      <Beat show={phase >= 3}>
        <p className="lead">{words}</p>
        <Roll className="huge" value={phase >= 3 ? wrapped.total : 0} seconds={2.4} landed={phase >= 4} />
        <p className="title">contributions</p>
        <Beat show={phase >= 4}>
          <p className="note">
            {parts.slice(0, -1).join(", ")} and {parts.at(-1)}.
            {wrapped.hidden > 0 && ` Another ${num(wrapped.hidden)} happened in private.`}
          </p>
        </Beat>
      </Beat>
    </div>
  );
}
