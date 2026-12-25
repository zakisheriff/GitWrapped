import { GlassButton } from "@zakisheriff/liquid-glass";
import { useEffect, useState } from "react";
import { num, percent } from "@/lib/format";
import type { SlideProps } from "../deck";
import { Roll } from "../roll";
import { Beat, usePhase, useSlide } from "../slide";

const ANSWERS = ["Fewer", "About the same", "More"] as const;
type Answer = (typeof ANSWERS)[number];

export function Guess({ wrapped }: SlideProps) {
  const last = wrapped.lastTotal!;
  const change = (wrapped.total - last) / last;
  const truth: Answer = Math.abs(change) <= 0.1 ? "About the same" : change < 0 ? "Fewer" : "More";

  const { active, release } = useSlide();
  const [guess, setGuess] = useState<Answer | null>(null);
  const [revealed, setRevealed] = useState(false);
  const phase = usePhase(300, 1500, 3000);
  const before = active && phase >= 1 ? last : 0;

  useEffect(() => {
    if (!guess) return;
    const timer = setTimeout(() => {
      setRevealed(true);
      release();
    }, 1300);
    return () => clearTimeout(timer);
  }, [guess, release]);

  // Only how it compares. The number itself is saved for the next slide.
  const huge = change >= 10;
  const size = huge ? `${num(Math.round(change + 1))}×` : percent(Math.abs(change));
  const against = huge ? "last year" : change === 0 ? "between the two years" : `${change < 0 ? "down" : "up"} on last year`;

  return (
    <div className="stack center">
      <Beat show={!guess && phase >= 1}>
        <p className="lead">Last year you made</p>
        <Roll className="huge" value={before} seconds={1.6} />
        <p className="lead">contributions</p>
        <Beat show={phase >= 2}>
          <p className="note">What about this year?</p>
          <div className="answers">
            {ANSWERS.map((answer) => <GlassButton key={answer} size="lg" onClick={() => setGuess(answer)}>{answer}</GlassButton>)}
          </div>
        </Beat>
      </Beat>
      <Beat show={Boolean(guess) && !revealed}>
        <h2 className="title">{guess === truth ? "You know yourself" : "Not even close"}</h2>
      </Beat>
      <Beat show={revealed}>
        <p className="lead">{truth === "More" ? "You turned it up" : truth === "Fewer" ? "You touched some grass" : "Steady as ever"}</p>
        <p className="huge">{size}</p>
        <p className="title">{against}</p>
      </Beat>
    </div>
  );
}
