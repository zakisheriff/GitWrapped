"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Safari on iPhone shows a page under its bars only once the page has scrolled a little. Otherwise it
 * paints them in a colour of its own. So there every page gets a spare edge above and below (--lead and
 * --foot in globals.css) and opens just past the first one. The scrolling is all Safari's own. Only when
 * someone lets go inside a spare edge does the page ease back out of it, which stands in for Safari's bounce.
 */
const edge = (name: string) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
const typing = () => document.activeElement instanceof HTMLInputElement && document.activeElement.type !== "checkbox";

/** Returns a clean-up. Does nothing where there are no spare edges. */
function easeOutOfEdges() {
  const lead = edge("--lead");
  const foot = edge("--foot");
  if (!lead) return;
  let fingers = 0;
  let timer = 0;
  let frame = 0;
  const settle = () => {
    if (fingers || typing()) return;
    const from = scrollY;
    const last = Math.max(document.documentElement.scrollHeight - innerHeight - foot, lead);
    const to = Math.min(Math.max(from, lead), last);
    if (Math.abs(to - from) < 1) return;
    const started = performance.now();
    const step = (now: number) => {
      const t = Math.min(Math.max((now - started) / 480, 0), 1);
      scrollTo(0, from + (to - from) * t * t * (3 - 2 * t));
      frame = t < 1 ? requestAnimationFrame(step) : 0;
    };
    frame = requestAnimationFrame(step);
  };
  const wait = () => {
    if (frame) return;
    clearTimeout(timer);
    // At the bottom Safari is still shrinking its bar, and moving during that stutters.
    timer = window.setTimeout(settle, scrollY < lead ? 60 : 340);
  };
  const touch = (event: TouchEvent) => {
    fingers = event.touches.length;
    cancelAnimationFrame(frame);
    frame = 0;
    wait();
  };
  const events = ["touchstart", "touchend", "touchcancel"] as const;
  events.forEach((name) => addEventListener(name, touch, { passive: true }));
  addEventListener("scroll", wait, { passive: true });
  addEventListener("resize", wait);
  addEventListener("focusout", wait);
  return () => {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    events.forEach((name) => removeEventListener(name, touch));
    removeEventListener("scroll", wait);
    removeEventListener("resize", wait);
    removeEventListener("focusout", wait);
  };
}

export function Screen({ children }: { children: ReactNode }) {
  const first = useRef(true);
  const path = usePathname();
  useEffect(() => {
    const lead = edge("--lead");
    if (lead && !first.current && scrollY < lead) scrollTo(0, lead);
    first.current = false;
  }, [path]);
  useEffect(easeOutOfEdges, []);
  return <div className="screen">{children}</div>;
}
