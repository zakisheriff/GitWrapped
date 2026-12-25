import { GlassButton } from "@zakisheriff/liquid-glass";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { percent, plural } from "@/lib/format";
import { SITE } from "@/lib/site";
import type { SlideProps } from "../deck";
import { useStill } from "../heat";
import { RepoCard } from "../repo-card";
import { Beat, reducedMotion, usePhase, useSlide } from "../slide";

/** The best card stays blacked out, spins up out of the dark, and only then shows what it is. */
type Reveal = "secret" | "spin" | "shown";
const SPIN = 2700;

/** x, y and size are shares of the card. The first three are the big ones on its corners. */
const SPARKS = [
  [1.0, 0.04, 0.34], [-0.02, 0.46, 0.28], [1.0, 0.86, 0.32],
  [-0.16, 0.1, 0.12], [1.16, 0.3, 0.13], [-0.1, -0.1, 0.1], [1.12, 0.74, 0.1], [-0.13, 0.82, 0.14], [0.32, 1.08, 0.11], [1.1, -0.12, 0.09],
];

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

  const [reveal, setReveal] = useState<Reveal>("secret");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const surprise = (wait: number) => {
    if (reducedMotion()) {
      setReveal("shown");
      return release();
    }
    timer.current = setTimeout(() => {
      setReveal("spin");
      timer.current = setTimeout(() => {
        setReveal("shown");
        timer.current = setTimeout(release, 1400);
      }, SPIN);
    }, wait);
  };
  const rip = () => {
    setRipped(true);
    if (cards.length === 1) surprise(900);
  };
  const next = () => {
    if (top === 0) return;
    setFlipped(false);
    setTop(top - 1);
    if (top === 1) surprise(350);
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
        <p key={`title-${!ripped ? "sealed" : top > 0 ? top : reveal === "shown" ? "best" : "drumroll"}`} className="title small fresh">{ripped ? (top > 0 ? `#${top + 1}` : reveal === "shown" ? "Your top repo" : "And your top repo is…") : "\u00a0"}</p>
        <div className="deck" data-reveal={top === 0 ? reveal : "secret"} {...swipe}>
          <span className="aura" aria-hidden="true" />
          {cards.map((repo, index) => (
            <button
              key={`${repo.owner}/${repo.name}`}
              className="deal"
              data-secret={index === 0 && reveal !== "shown"}
              data-state={!ripped ? "sealed" : index === top ? "top" : index > top ? "gone" : "under"}
              style={{ "--depth": top - index } as CSSProperties}
              inert={index !== top || !ripped || (index === 0 && reveal !== "shown")}
              aria-label={`${repo.name}. Flip card`}
              onClick={() => { if (!swiped.current) setFlipped(!flipped); }}
            >
              <RepoCard repo={repo} rank={index + 1} totalCommits={totalCommits} flipped={index === top && flipped} />
            </button>
          ))}
          {top === 0 && reveal === "shown" && SPARKS.map(([x, y, size], index) => (
            <i key={index} className="spark" aria-hidden="true" style={{ "--x": x, "--y": y, "--size": size, "--at": index } as CSSProperties} />
          ))}
          <button className="pack" style={{ "--art": foil } as CSSProperties} data-ripped={ripped} inert={ripped} onClick={() => { if (!swiped.current) rip(); }} aria-label="Rip open the card pack">
            <span className="pack-tear" />
            <span className="pack-body"><b className="title">Your Top {cards.length} {cards.length === 1 ? "Repo" : "Repos"}</b><i>{SITE.name}</i></span>
          </button>
        </div>
        <div className="deck-foot fresh" key={`foot-${!ripped ? "sealed" : top > 0 ? "open" : reveal === "shown" ? "last" : "drumroll"}`}>
          {!ripped ? <GlassButton onClick={rip}>Rip it open</GlassButton>
            : top > 0 ? <GlassButton onClick={next}>Next card</GlassButton>
            : reveal === "shown" && <p className="note"><strong>{plural(cards[0].commits, "commit")}</strong>, {percent(totalCommits ? cards[0].commits / totalCommits : 0)} of your year. Tap the card to flip it</p>}
        </div>
      </Beat>
    </div>
  );
}
