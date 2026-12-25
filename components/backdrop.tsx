"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import type { Palette } from "@/lib/gl/palette";
import { takeStage } from "@/lib/gl/stage";
import type { Scene } from "@/lib/gl/thermal";
import { drawWordmark, type Lockup } from "@/lib/gl/wordmark";
import { reducedMotion } from "./slide";

type Props = {
  scene: Scene;
  palette: Palette;
  /** Melts the wordmark into the waves, wherever [data-wordmark] sits. */
  wordmark?: { year: number; lockup: Lockup };
};

/** The story's background, for pages that are not a story. */
export function Backdrop(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const wanted = useRef(props);
  const refresh = useRef(() => {});
  useEffect(() => {
    wanted.current = props;
    refresh.current();
  });

  // Before the page is first shown. A normal effect only runs once the page change has finished.
  useLayoutEffect(() => {
    const { surface, thermal, warm } = takeStage(host.current!);
    const slot = document.querySelector<HTMLElement>("[data-wordmark]");
    if (!thermal) {
      if (slot) slot.dataset.plain = "true";
      return;
    }
    const still = reducedMotion();
    const lettering = document.createElement("canvas");
    const family = getComputedStyle(document.body).fontFamily;
    let shown = wanted.current;
    let level = still || warm ? 1 : 0;
    let placed = "";
    const faces = ["900 expanded", "900 condensed", "500 condensed"].map((face) => `${face} 20px ${family}`);
    let ready = faces.every((face) => document.fonts.check(face));
    let live = true;
    let frame = 0;
    let last = performance.now();

    const place = () => {
      if (!slot || !shown.wordmark || !ready) return;
      const page = surface.getBoundingClientRect();
      const box = slot.getBoundingClientRect();
      const scale = surface.width / page.width;
      const at = {
        x: (box.left - page.left) * scale, y: (box.top - page.top) * scale,
        width: box.width * scale, height: box.height * scale,
      };
      const { year, lockup } = shown.wordmark;
      const key = [lockup, ...Object.values(at).map(Math.round)].join();
      if (key === placed) return;
      placed = key;
      lettering.width = surface.width;
      lettering.height = surface.height;
      const cap = drawWordmark(lettering, at, lockup, year, family) / surface.height;
      const size = { cap, reach: at.height / 2 / surface.height + cap * 0.3 };
      thermal.setMark(lettering, (at.y + at.height / 2) / surface.height - 0.5, size, lockup, shown.palette);
    };
    const draw = (now: number) => {
      fit();
      const elapsed = Math.min((now - last) / 1000, 0.25);
      last = now;
      const next = wanted.current;
      const same = next.scene === shown.scene && next.palette === shown.palette;
      // A change of theme cools the old waves down before the new ones warm up.
      if (still) level = 1;
      else level += ((same ? 1 : 0) - level) * (1 - Math.exp(-elapsed * (same ? 3 : 9)));
      if (!same && (still || level < 0.04)) {
        shown = next;
        placed = "";
      }
      place();
      thermal.draw(still ? 24 : (now / 1000) % 3600, { scene: shown.scene, palette: shown.palette, level });
      if (!still) frame = requestAnimationFrame(draw);
    };
    // Resizing wipes the canvas, so it only ever happens right before a new picture is drawn.
    const fit = () => {
      // Long pages are drawn a little softer, so they cost a phone no more than short ones.
      const area = Math.max(surface.clientWidth * surface.clientHeight, 1);
      const scale = shown.wordmark ? Math.min(devicePixelRatio, 1.5) : Math.min(1, Math.sqrt(2_400_000 / area));
      const width = Math.round(surface.clientWidth * scale);
      const height = Math.round(surface.clientHeight * scale);
      if (width === surface.width && height === surface.height) return;
      surface.width = width;
      surface.height = height;
      placed = "";
    };
    const redraw = () => { if (still) draw(0); };
    refresh.current = redraw;

    Promise.all(faces.map((face) => document.fonts.load(face))).finally(() => {
      ready = live;
      if (live && still) draw(0);
    });
    const watcher = new ResizeObserver(redraw);
    watcher.observe(surface);
    draw(performance.now());
    return () => {
      live = false;
      refresh.current = () => {};
      cancelAnimationFrame(frame);
      watcher.disconnect();
    };
  }, []);
  return <div ref={host} className="backdrop" aria-hidden="true" />;
}
