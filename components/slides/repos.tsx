import { GlassButton } from "@zakisheriff/liquid-glass";
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { plural } from "@/lib/format";
import type { SlideProps } from "../deck";
import { useStill } from "../heat";
import { RepoCard } from "../repo-card";
import { Beat, usePhase, useSlide } from "../slide";

export function Repos({ wrapped }: SlideProps) {
  const { release } = useSlide();
  const phase = usePhase(200, 1000, 2500);
  const foil = useStill({ scene: "ripple", palette: "violet", time: 24 }, 0);
  const cards = wrapped.repos.slice(0, 5);
  const totalCommits = wrapped.repos.reduce((sum, { commits }) => sum + commits, 0);
  const [ripped, setRipped] = useState(false);
  // The pack counts down, so the best card is the last one left.
  const [top, setTop] = useState(cards.length - 1);
  const [flipped, setFlipped] = useState(false);
  const start = useRef<number | null>(null);
  const swiped = useRef(false);

  const rip = () => {
    setRipped(true);
    if (cards.length === 1) release();
  };
  const next = () => {
    if (top === 0) return;
    setFlipped(false);
    setTop(top - 1);
    if (top === 1) release();
  };
  const swipe = {
    onPointerDown: (event: PointerEvent) => {
      start.current = event.clientX;
      swiped.current = false;
    },
    onPointerMove: (event: PointerEvent) => {
      if (start.current === null || Math.abs(event.clientX - start.current) < 48) return;
      start.current = null;
      swiped.current = true;
      if (ripped) next();
      else rip();
    },
    onPointerUp: () => { start.current = null; },
    onPointerCancel: () => { start.current = null; },
  };

  return (
    <div className="stack center">
      <Beat show={phase >= 1 && phase < 3}>
        <h2 className="title">You pushed to <strong>{plural(wrapped.repoCount, "repo")}</strong></h2>
        <Beat show={phase >= 2}><p className="note">{cards.length > 1 ? "The favourites are sealed inside." : "It’s sealed inside."}</p></Beat>
      </Beat>
      <Beat show={phase >= 3} className="rise">
        <p key={`title-${ripped ? top : "sealed"}`} className="title small fresh">{ripped ? (top === 0 ? "Your top repo" : `#${top + 1}`) : "\u00a0"}</p>
        <div className="deck" {...swipe}>
          {cards.map((repo, index) => (
            <button
              key={`${repo.owner}/${repo.name}`}
              className="deal"
              data-state={index === top ? "top" : index > top ? "gone" : "under"}
              style={{ "--depth": top - index } as CSSProperties}
              inert={index !== top || !ripped}
              aria-label={`${repo.name}. Flip card`}
              onClick={() => { if (!swiped.current) setFlipped(!flipped); }}
            >
              <RepoCard repo={repo} rank={index + 1} year={wrapped.year} totalCommits={totalCommits} flipped={index === top && flipped} />
            </button>
          ))}
          <button className="pack" style={{ "--art": foil } as CSSProperties} data-ripped={ripped} inert={ripped} onClick={() => { if (!swiped.current) rip(); }} aria-label="Rip open the card pack">
            <span className="pack-tear" />
            <span className="pack-body"><b className="title">Your Top {cards.length} {cards.length === 1 ? "Repo" : "Repos"}</b><i>Git Wrapped {wrapped.year}</i></span>
          </button>
        </div>
        <div className="deck-foot fresh" key={`foot-${!ripped ? "sealed" : top > 0 ? "open" : "last"}`}>
          {!ripped ? <GlassButton onClick={rip}>Rip it open</GlassButton>
            : top > 0 ? <GlassButton onClick={next}>Next card</GlassButton>
            : <p className="note">Tap the card to flip it</p>}
        </div>
      </Beat>
    </div>
  );
}
