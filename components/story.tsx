"use client";

import { GlassButton } from "@zakisheriff/liquid-glass";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { INK } from "@/lib/gl/palette";
import { Thermal } from "@/lib/gl/thermal";
import { shareSpec, type ShareKind } from "@/lib/share";
import { shareImage, shareOrSave } from "@/lib/share-image";
import { nextTrackIndex, Soundtrack, TRACKS } from "@/lib/sound";
import type { Wrapped } from "@/lib/types";
import { buildDeck } from "./deck";
import { Back, Down, Equalizer, Mark, Sound } from "./icons";
import { reducedMotion, SlideContext } from "./slide";
import { Spectrum } from "./spectrum";
import { Swap } from "./swap";

const SHARING = { idle: "Share this story", busy: "Drawing your card…", failed: "That failed. Try again" };
const GLIDE = 1150;
const SWIPE = 620;
/** How fast the light streaks fly: drifting along, and in a time jump. */
const CRUISE = 2.4;
const JUMP = 10;

type Glide = { from: number; to: number; speed: number; time: number; started: number };

/** Starts at the speed the page already has and comes to rest, so nothing ever jerks. */
function easeTo({ from, to, speed, time }: Glide, t: number) {
  const far = to - from;
  const push = speed * time;
  return from + push * t + (10 * far - 6 * push) * t ** 3 + (8 * push - 15 * far) * t ** 4 + (6 * far - 3 * push) * t ** 5;
}

export function Story({ wrapped }: { wrapped: Wrapped }) {
  const deck = useMemo(() => buildDeck(wrapped), [wrapped]);
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState<ReadonlySet<number>>(new Set());
  const [released, setReleased] = useState<ReadonlySet<number>>(new Set());
  // The chapter on its way out keeps its content until it is off the screen.
  const [leaving, setLeaving] = useState<number | null>(null);
  const [trackIndex, setTrackIndex] = useState<number | null>(null);
  const [sharing, setSharing] = useState<"idle" | "busy" | "failed">("idle");

  const canvas = useRef<HTMLCanvasElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const position = useRef(0);
  const glide = useRef<Glide>({ from: 0, to: 0, speed: 0, time: 1, started: -Infinity });
  const speed = useRef(0);
  const jump = useRef({ until: 0, way: 1 });
  const drag = useRef<{ x: number; y: number; from: number; at: number; vertical: boolean } | null>(null);
  const dragged = useRef(false);
  const soundtrack = useRef<Soundtrack | null>(null);
  const current = useRef(0);

  const chapter = deck[index];
  const isFinished = finished.has(index);
  const isWaiting = Boolean(chapter.waits) && !released.has(index);

  const go = useCallback((to: number, time = GLIDE) => {
    const next = Math.min(Math.max(to, 0), deck.length - 1);
    const limit = 1.5 / time;
    glide.current = { from: position.current, to: next, speed: Math.min(Math.max(speed.current, -limit), limit), time, started: performance.now() };
    if (next !== current.current) setLeaving(current.current);
    current.current = next;
    setIndex(next);
    setSharing("idle");
  }, [deck.length]);

  // One loop moves the page and its background together, so they can never drift apart.
  useEffect(() => {
    const surface = canvas.current!;
    const thermal = Thermal.create(surface);
    const still = reducedMotion();
    // Each chapter warms up once. After that it keeps flowing, so scrolling back never restarts it.
    const levels = deck.map<number>((_, slide) => (slide ? 0.12 : 0));
    let travel = 40;
    let pace = CRUISE;
    let frame = 0;
    let last = performance.now();
    let before = position.current;

    const resize = () => {
      const scale = Math.min(devicePixelRatio, 1.5) * (innerWidth > 1400 ? 0.7 : 1);
      surface.width = Math.round(innerWidth * scale);
      surface.height = Math.round(innerHeight * scale);
    };
    resize();
    addEventListener("resize", resize);

    const tick = (now: number) => {
      const elapsed = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!drag.current?.vertical) {
        const { to, started, time } = glide.current;
        const t = still ? 1 : Math.min(Math.max((now - started) / time, 0), 1);
        position.current = t === 1 ? to : easeTo(glide.current, t);
        if (t === 1) setLeaving(null);
      }
      const at = position.current;
      if (elapsed > 0) speed.current = (at - before) / (elapsed * 1000);
      before = at;
      track.current!.style.transform = `translate3d(0, ${-at * 100}%, 0)`;
      levels.forEach((level, slide) => {
        if (slide === current.current) levels[slide] = still ? 1 : level + (1 - level) * (1 - Math.exp(-elapsed * 1.7));
      });
      const jumping = now < jump.current.until;
      pace += ((jumping ? JUMP * jump.current.way : CRUISE) - pace) * (1 - Math.exp(-elapsed * (jumping ? 5 : 2.6)));
      if (!still) travel += pace * elapsed;
      const rushing = Math.min(Math.max((Math.abs(pace) - CRUISE) / (JUMP - CRUISE), 0), 1);
      const top = Math.min(Math.max(Math.floor(at), 0), deck.length - 1);
      const bottom = Math.min(top + 1, deck.length - 1);
      thermal?.draw(
        still ? 24 : (now / 1000) % 3600,
        { ...deck[top], level: levels[top] },
        { ...deck[bottom], level: levels[bottom] },
        Math.min(Math.max(at - top, 0), 1),
        { travel, rush: rushing },
      );
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", resize);
      thermal?.dispose();
    };
  }, [deck]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement).closest("input, .years")) return;
      const onControl = (event.target as HTMLElement).closest("button, a");
      if (["ArrowDown", "PageDown"].includes(event.key) || (event.key === " " && !onControl)) {
        event.preventDefault();
        go(current.current + 1);
      } else if (["ArrowUp", "PageUp"].includes(event.key)) {
        event.preventDefault();
        go(current.current - 1);
      }
    };
    let quietUntil = 0;
    const onWheel = (event: WheelEvent) => {
      const now = performance.now();
      const busy = now < quietUntil;
      // Trackpads keep sending momentum. Wait for it to settle before turning another page.
      if (busy) {
        quietUntil = Math.max(quietUntil, now + 90);
        return;
      }
      if (Math.abs(event.deltaY) < 12 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      quietUntil = now + GLIDE;
      go(current.current + Math.sign(event.deltaY));
    };
    addEventListener("keydown", onKey);
    addEventListener("wheel", onWheel, { passive: true });
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener("wheel", onWheel);
    };
  }, [go]);

  useEffect(() => () => soundtrack.current?.dispose(), []);

  const onPointerDown = (event: PointerEvent) => {
    dragged.current = false;
    if (event.button !== 0 || (event.target as HTMLElement).closest("input, .years")) return;
    drag.current = { x: event.clientX, y: event.clientY, from: position.current, at: performance.now(), vertical: false };
  };
  const onPointerMove = (event: PointerEvent) => {
    const start = drag.current;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!start.vertical) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) drag.current = null;
      if (Math.abs(dy) < 10 || Math.abs(dy) <= Math.abs(dx)) return;
      start.vertical = true;
      dragged.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const reach = start.from - dy / innerHeight;
    const bound = Math.min(Math.max(reach, 0), deck.length - 1);
    position.current = bound + Math.max(Math.min((reach - bound) * 0.25, 0.1), -0.1);
  };
  const onPointerEnd = (event: PointerEvent) => {
    const start = drag.current;
    drag.current = null;
    if (!start?.vertical) return;
    const moved = (start.y - event.clientY) / innerHeight;
    const quick = performance.now() - start.at < 350 && Math.abs(moved) > 0.04;
    go(Math.round(start.from) + (Math.abs(moved) > 0.18 || quick ? Math.sign(moved) : 0), SWIPE);
  };

  const cycleSound = () => {
    soundtrack.current ??= new Soundtrack();
    const next = nextTrackIndex(trackIndex);
    if (next === null) soundtrack.current.stop();
    else soundtrack.current.play(TRACKS[next]);
    setTrackIndex(next);
  };

  const share = useCallback(async (kind: ShareKind) => {
    setSharing("busy");
    try {
      const blob = await shareImage(shareSpec(kind, wrapped), wrapped.year);
      await shareOrSave(blob, `git-wrapped-${wrapped.year}-${wrapped.login}-${kind}.jpg`);
      setSharing("idle");
    } catch {
      setSharing("failed");
    }
  }, [wrapped]);

  const rush = useCallback((ms: number, way: 1 | -1 = 1) => {
    jump.current = { until: performance.now() + ms, way };
  }, []);

  const release = useCallback(() => {
    setReleased((before) => (before.has(current.current) ? before : new Set(before).add(current.current)));
  }, []);

  return (
    <main
      className="story"
      style={{ "--ink": INK[chapter.palette] } as CSSProperties}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onClickCapture={(event) => {
        if (dragged.current) event.stopPropagation();
      }}
    >
      <canvas ref={canvas} className="backdrop" aria-hidden="true" />
      <div ref={track} className="track">
        {deck.map((slide, at) =>
          Math.abs(at - index) > 1 ? null : (
            <section
              key={slide.id}
              className="chapter"
              style={{ top: `${at * 100}%`, "--ink": INK[slide.palette] } as CSSProperties}
              inert={at !== index}
              aria-label={slide.label}
            >
              <SlideContext value={{ active: at === index || at === leaving, release, rush }}>
                <slide.Component wrapped={wrapped} share={share} />
              </SlideContext>
            </section>
          ),
        )}
      </div>

      <header className="story-top">
        <GlassButton href="/" icon={<Back />} aria-label="Leave the story" />
        <a className="mark" href="https://theatom.lk" target="_blank" rel="noopener" aria-label="The Atom"><Mark /></a>
        {trackIndex === null ? (
          <GlassButton icon={<Sound on={false} />} onClick={cycleSound} aria-label="Play music" />
        ) : (
          <GlassButton
            className="music-toggle"
            icon={<Equalizer on />}
            onClick={cycleSound}
            aria-label={`Music: ${TRACKS[trackIndex].label}. ${trackIndex + 1 < TRACKS.length ? "Tap for next song" : "Tap to turn off"}`}
          >
            {TRACKS[trackIndex].label}
          </GlassButton>
        )}
      </header>

      <footer className="story-bottom">
        {!isWaiting && (
          <div className="progress" key={index} data-done={isFinished}>
            <i
              style={{ animationDuration: `${chapter.ms}ms` }}
              onAnimationEnd={() => setFinished((before) => (before.has(index) ? before : new Set(before).add(index)))}
            />
          </div>
        )}
        {/* These stay on the page, so they can fade out as well as in. */}
        <div className="finale" data-show={isFinished && Boolean(chapter.share)} inert={!isFinished || !chapter.share}>
          <Spectrum size="lg" className="share" busy={sharing === "busy"} aria-label={SHARING[sharing]} onClick={() => { if (sharing !== "busy") share(chapter.share!); }}>
            <Swap shown={Object.keys(SHARING).indexOf(sharing)}>{Object.values(SHARING)}</Swap>
          </Spectrum>
        </div>
        <div className="finale next" data-show={isFinished && index < deck.length - 1} inert={!isFinished || index === deck.length - 1}>
          <span aria-hidden="true">Next</span>
          <GlassButton size="lg" icon={<Down />} onClick={() => go(index + 1)} aria-label="Next" />
        </div>
      </footer>
    </main>
  );
}
