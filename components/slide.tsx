"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type SlideState = {
  /** True once this chapter is the one on screen. Everything animates off it. */
  active: boolean;
  /** Lets the progress bar run on chapters that wait for an answer first. */
  release: () => void;
  /** Shoots the light streaks past for a moment. way is 1 for forwards in time, -1 for backwards. */
  rush: (ms: number, way?: 1 | -1) => void;
};

export const SlideContext = createContext<SlideState>({ active: false, release: () => {}, rush: () => {} });
export const useSlide = () => useContext(SlideContext);

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Steps through beats: returns 0, then 1 after the first time, and so on. */
export function usePhase(...times: number[]) {
  const { active } = useSlide();
  const [phase, setPhase] = useState(0);
  const key = times.join();
  useEffect(() => {
    setPhase(0);
    if (!active) return;
    const timers = key.split(",").map((time, index) => setTimeout(() => setPhase(index + 1), Number(time)));
    return () => timers.forEach(clearTimeout);
  }, [active, key]);
  return phase;
}

/** Counts up to a number, easing out so the last digits land softly. */
export function useCount<T = number>(target: number, run: boolean, duration = 2200, read = (count: number) => count as T) {
  const [value, setValue] = useState(() => read(0));
  useEffect(() => {
    if (!run) return setValue(() => read(0));
    if (reducedMotion()) return setValue(() => read(target));
    let frame = 0;
    const started = performance.now();
    const tick = (now: number) => {
      const t = Math.min(Math.max((now - started) / duration, 0), 1);
      const count = Math.round(target * (1 - (1 - t) ** 4));
      setValue(() => read(count));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // `read` is a fixed function, never a new one per render.
  }, [target, run, duration]);
  return value;
}

/** Fades a block in or out without moving the layout around it. */
export function Beat({ show, children, className = "" }: { show: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={`beat ${className}`} data-show={show} inert={!show}>
      {children}
    </div>
  );
}

/** Copy with **bold** numbers in it. */
export function Rich({ children }: { children: string }) {
  return children.split("**").map((part, index) => (index % 2 ? <strong key={index}>{part}</strong> : part));
}
