import type { SlideProps } from "../deck";
import { Avatar } from "../avatar";
import { Beat, usePhase } from "../slide";

export function Intro({ wrapped }: SlideProps) {
  const phase = usePhase(200, 1700, 2500);
  return (
    <div className="stack center">
      <Beat show={phase === 1} className="pop year-beat"><p className="year-mark">{wrapped.year}</p></Beat>
      <Beat show={phase >= 2}>
        <Avatar login={wrapped.login} src={wrapped.avatar} className="large" />
        <h1 className="title">Deep breath, {wrapped.name}</h1>
        <Beat show={phase >= 3}><p className="note">We read your whole commit history.</p></Beat>
      </Beat>
    </div>
  );
}
