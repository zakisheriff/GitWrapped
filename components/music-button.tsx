"use client";

import { usePress } from "@zakisheriff/liquid-glass";
import { useEffect, useRef } from "react";
import { TRACKS } from "@/lib/sound";
import { Equalizer, Sound } from "./icons";

type Props = { track: number | null; onClick: () => void };

/** One piece of glass that glides between a round button and a pill, while what is inside cross-fades. */
export function MusicButton({ track, onClick }: Props) {
  const button = useRef<HTMLButtonElement>(null);
  const names = useRef<HTMLSpanElement>(null);
  usePress(button);

  // The exact width of every name is known up front, so the glass always has a width to glide to.
  useEffect(() => {
    const measure = () => {
      const name = track === null ? null : (names.current?.children[track] as HTMLElement | undefined);
      button.current?.style.setProperty("--name", `${name ? name.offsetWidth : 0}px`);
    };
    measure();
    let here = true;
    void document.fonts?.ready.then(() => { if (here) measure(); });
    return () => { here = false; };
  }, [track]);

  const next = track !== null && track + 1 < TRACKS.length ? "Tap for next song" : "Tap to turn off";
  return (
    <button
      ref={button} type="button" className="lg-glass lg-button music" data-on={track !== null} onClick={onClick}
      aria-label={track === null ? "Play music" : `Music: ${TRACKS[track].label}. ${next}`}
    >
      <span className="music-icon" aria-hidden="true">
        <span data-show={track === null}><Sound on={false} /></span>
        <span data-show={track !== null}><Equalizer on={track !== null} /></span>
      </span>
      <span ref={names} className="music-names" aria-hidden="true">
        {TRACKS.map(({ id, label }, at) => <span key={id} data-show={at === track}>{label}</span>)}
      </span>
    </button>
  );
}
