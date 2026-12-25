"use client";

import { useEffect, useRef } from "react";
import type { Palette } from "@/lib/gl/palette";
import { Thermal, type Scene } from "@/lib/gl/thermal";
import { reducedMotion } from "./slide";

/** The story's background, for pages that are not a story. */
export function Backdrop({ scene, palette }: { scene: Scene; palette: Palette }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const surface = canvas.current!;
    const thermal = Thermal.create(surface);
    if (!thermal) return;
    const still = reducedMotion();
    let frame = 0;
    const started = performance.now();
    const draw = (now: number) => {
      const level = still ? 1 : 1 - Math.exp(-(now - started) / 700);
      thermal.draw(still ? 24 : (now / 1000) % 3600, { scene, palette, level });
      if (!still) frame = requestAnimationFrame(draw);
    };
    const resize = () => {
      surface.width = innerWidth;
      surface.height = innerHeight;
      if (still) draw(0);
    };
    resize();
    addEventListener("resize", resize);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", resize);
      thermal.dispose();
    };
  }, [scene, palette]);
  return <canvas ref={canvas} className="backdrop" aria-hidden="true" />;
}
