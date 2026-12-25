"use client";

import { useEffect, useRef } from "react";
import type { Palette } from "@/lib/gl/palette";
import { Thermal, type Scene } from "@/lib/gl/thermal";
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
  const canvas = useRef<HTMLCanvasElement>(null);
  const wanted = useRef(props);
  const refresh = useRef(() => {});
  useEffect(() => {
    wanted.current = props;
    refresh.current();
  });

  useEffect(() => {
    const surface = canvas.current!;
    const thermal = Thermal.create(surface);
    const slot = document.querySelector<HTMLElement>("[data-wordmark]");
    if (!thermal) {
      if (slot) slot.dataset.plain = "true";
      return;
    }
    const still = reducedMotion();
    const lettering = document.createElement("canvas");
    const family = getComputedStyle(document.body).fontFamily;
    let shown = wanted.current;
    let level = still ? 1 : 0;
    let placed = "";
    let ready = false;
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
      ride();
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
      const scale = shown.wordmark ? Math.min(devicePixelRatio, 1.5) : 1;
      const width = Math.round(surface.clientWidth * scale);
      const height = Math.round(surface.clientHeight * scale);
      if (width === surface.width && height === surface.height) return;
      surface.width = width;
      surface.height = height;
      placed = "";
    };
    const lead = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--lead")) || 0;
    const follow = lead > 0 && !wanted.current.wordmark;
    let followed = 0;
    const ride = () => {
      const to = Math.max(scrollY - lead, 0);
      if (!follow || to === followed) return;
      followed = to;
      surface.style.transform = `translate3d(0, ${to}px, 0)`;
    };
    const redraw = () => { if (still) draw(0); };
    refresh.current = redraw;

    Promise.all(["900 expanded", "900 condensed", "500 condensed"].map((face) => document.fonts.load(`${face} 20px ${family}`))).finally(() => {
      ready = live;
      if (live && still) draw(0);
    });
    const watcher = new ResizeObserver(redraw);
    watcher.observe(surface);
    if (still) addEventListener("scroll", ride, { passive: true });
    if (!still) frame = requestAnimationFrame(draw);
    return () => {
      live = false;
      refresh.current = () => {};
      cancelAnimationFrame(frame);
      watcher.disconnect();
      removeEventListener("scroll", ride);
      thermal.dispose();
    };
  }, []);
  return <div className="behind"><canvas ref={canvas} className="backdrop" aria-hidden="true" /></div>;
}
