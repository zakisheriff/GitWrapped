"use client";

import { memo, useEffect, useRef } from "react";
import { num } from "@/lib/format";
import { reducedMotion } from "./slide";

/** Room for millions. Longer numbers get more. */
const PLACES = 7;

export type Spin = { x: number; v: number };

/** One step of a critically damped spring: it eases onto its target and never overshoots. */
export function settle({ x, v }: Spin, target: number, omega: number, dt: number): Spin {
  const gap = x - target;
  const pull = v + omega * gap;
  const decay = Math.exp(-omega * dt);
  return { x: target + decay * (gap + pull * dt), v: decay * (v - omega * pull * dt) };
}

/** One strip per wheel, painted once. Safari only paints a digit when it first shows, which is too late in the middle of a roll. */
const STRIP = "0\n1\n2\n3\n4\n5\n6\n7\n8\n9";

const digitAt = (value: number, place: number) => Math.floor(Math.abs(value) / 10 ** place) % 10;

/** A tenth of the strip is one digit. Safari rounds line heights, so counting in ems would drift. */
const slide = (strip: HTMLElement, x: number) => { strip.style.transform = `translate3d(0, ${(-x * 10).toFixed(3)}%, 0)`; };

type Props = { value: number; className: string; as?: "p" | "h2"; seconds?: number; grouped?: boolean; landed?: boolean };

/** A number whose digits turn like wheels to each new value, up or down. */
export const Roll = memo(function Roll({ value, className, as: Tag = "p", seconds = 1.1, grouped = true, landed }: Props) {
  const box = useRef<HTMLSpanElement>(null);
  const spins = useRef<Spin[]>([]);

  useEffect(() => {
    // Units first, so a digit keeps its wheel when the number grows.
    const strips = Array.from(box.current!.querySelectorAll<HTMLElement>(".wheel i")).reverse();
    const targets = strips.map((_, place) => digitAt(value, place));
    const state = spins.current;
    strips.forEach((strip, place) => slide(strip, (state[place] ??= { x: 0, v: 0 }).x));

    const still = reducedMotion();
    const omega = 8 / seconds;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      // A slow frame makes the roll take a little longer. It never makes it jump.
      const dt = Math.min(Math.max((now - last) / 1000, 0), 0.034);
      last = now;
      let moving = false;
      strips.forEach((strip, place) => {
        const target = targets[place];
        const old = state[place];
        if (old.x === target && old.v === 0) return;
        const next = settle(old, target, omega, dt);
        const done = still || (Math.abs(next.x - target) < 0.002 && Math.abs(next.v) < 0.01);
        state[place] = done ? { x: target, v: 0 } : next;
        slide(strip, state[place].x);
        if (!done) moving = true;
      });
      if (moving) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, seconds]);

  const length = String(Math.abs(value)).length;
  const places = Math.max(PLACES, length);
  return (
    <Tag className={`${className} roll`} data-landed={landed}>
      <span className="sr-only">{grouped ? num(value) : value}</span>
      <span ref={box} className="wheels" aria-hidden="true">
        {Array.from({ length: places }, (_, index) => {
          const place = places - 1 - index;
          return [
            <span key={place} className="wheel" data-on={place < length}><span><i>{STRIP}</i></span></span>,
            grouped && place > 0 && place % 3 === 0 && <span key={`comma${place}`} className="comma" data-on={place < length}><i>,</i></span>,
          ];
        })}
      </span>
    </Tag>
  );
});
