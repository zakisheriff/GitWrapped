import type { SlideProps } from "../deck";
import { Avatar } from "../avatar";
import { Beat, usePhase } from "../slide";

export function Outro({ wrapped }: SlideProps) {
  const phase = usePhase(200, 1700, 2500);
  return (
    <div className="stack center">
      <Beat show={phase === 1} className="pop"><p className="year-mark">{wrapped.year}</p></Beat>
      <Beat show={phase >= 2}>
        <Avatar login={wrapped.login} src={wrapped.avatar} className="large" />
        <h2 className="title">And that’s a merge</h2>
        <Beat show={phase >= 3}><p className="note">Take a bow. Then take your cards.</p></Beat>
      </Beat>
    </div>
  );
}
