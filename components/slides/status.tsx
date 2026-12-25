import { Charm } from "../charm";
import type { SlideProps } from "../deck";
import { Beat, Rich, usePhase, useSlide } from "../slide";

export function StatusSlide({ wrapped }: SlideProps) {
  const { active } = useSlide();
  const phase = usePhase(200, 1000, 2700, 3900);
  const { id, title, line } = wrapped.status;
  return (
    <div className="stack center">
      <Beat show={phase >= 1 && phase < 3}>
        <h2 className="title">You and your code have history</h2>
        <Beat show={phase >= 2}><p className="note">So, what are you two?</p></Beat>
      </Beat>
      <Beat show={phase >= 3} className="pop">
        <p className="lead">Your commit status</p>
        <h2 className="big">{title}</h2>
        <Charm status={id} active={active} />
        <Beat show={phase >= 4}><p className="note"><Rich>{line}</Rich></p></Beat>
      </Beat>
    </div>
  );
}
