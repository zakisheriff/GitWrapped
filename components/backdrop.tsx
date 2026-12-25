"use client";

import { useEffect, useRef } from "react";
import type { Palette } from "@/lib/gl/palette";
import { Thermal, type Scene } from "@/lib/gl/thermal";
import { drawWordmark } from "@/lib/gl/wordmark";
import { reducedMotion } from "./slide";

type Props = {
  scene: Scene;
  palette: Palette;
  /** Cuts the wordmark for this year out of the waves, wherever [data-wordmark] sits. */
  wordmark?: number;
};

/** The story's background, for pages that are not a story. */
export function Backdrop({ scene, palette, wordmark }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const surface = canvas.current!;
    const thermal = Thermal.create(surface);
    if (!thermal) return;
    const still = reducedMotion();
    let frame = 0;
    const started = performance.now();
    const slot = wordmark ? document.querySelector<HTMLElement>("[data-wordmark]") : null;
    const lettering = document.createElement("canvas");
    let placed = "";
    let ready = false;
    let live = true;
    const family = getComputedStyle(document.body).fontFamily;
    Promise.all([document.fonts.load(`900 condensed 20px ${family}`), document.fonts.load(`500 condensed 20px ${family}`)])
      .finally(() => {
        ready = live;
        if (live && still) draw(0);
      });

    const place = () => {
      if (!slot || !ready) return;
      const frame = surface.getBoundingClientRect();
      const box = slot.getBoundingClientRect();
      const scale = surface.width / frame.width;
      const at = {
        x: (box.left - frame.left) * scale, y: (box.top - frame.top) * scale,
        width: box.width * scale, height: box.height * scale,
      };
      const key = Object.values(at).map(Math.round).join();
      if (key === placed) return;
      placed = key;
      lettering.width = surface.width;
      lettering.height = surface.height;
      drawWordmark(lettering, at, wordmark!, family);
      thermal.setMark(lettering, (at.y + at.height / 2) / surface.height - 0.5);
      slot.dataset.drawn = "true";
    };
    const draw = (now: number) => {
      place();
      const level = still ? 1 : 1 - Math.exp(-(now - started) / 700);
      thermal.draw(still ? 24 : (now / 1000) % 3600, { scene, palette, level });
      if (!still) frame = requestAnimationFrame(draw);
    };
    const resize = () => {
      const scale = wordmark ? Math.min(devicePixelRatio, 2) : 1;
      surface.width = Math.round(innerWidth * scale);
      surface.height = Math.round(innerHeight * scale);
      placed = "";
      if (still) draw(0);
    };
    resize();
    addEventListener("resize", resize);
    frame = requestAnimationFrame(draw);
    return () => {
      live = false;
      if (slot) delete slot.dataset.drawn;
      cancelAnimationFrame(frame);
      removeEventListener("resize", resize);
      thermal.dispose();
    };
  }, [scene, palette, wordmark]);
  return <canvas ref={canvas} className="backdrop" aria-hidden="true" />;
}
