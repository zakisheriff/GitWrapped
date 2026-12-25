"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { num } from "@/lib/format";
import { reducedMotion } from "./slide";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export type Wheels = { value: number; turns: number[] };

/** Each wheel keeps counting past 9, so it always rolls the way the number is heading. */
export function advanceWheels({ value, turns }: Wheels, next: number): Wheels {
  if (next === value) return { value, turns };
  const way = Math.sign(next - value);
  const places = Math.max(String(Math.abs(next)).length, turns.length);
  return {
    value: next,
    turns: Array.from({ length: places }, (_, place) => {
      const unit = 10 ** place;
      const from = Math.floor(Math.abs(value) / unit) % 10;
      const to = Math.floor(Math.abs(next) / unit) % 10;
      const steps = (((to - from) * way) % 10 + 10) % 10;
      const lap = Math.abs(next - value) >= unit * 10 ? 10 : 0;
      return (turns[place] ?? 0) + way * (steps + lap);
    }),
  };
}

/** Signed shortest circular distance in [-5, 5) from wheel turn `at` to `digit`. */
export function digitOffset(digit: number, at: number): number {
  return ((((digit - at + 5) % 10) + 10) % 10) - 5;
}

/** Evaluates cubic-bezier(0.22, 1, 0.3, 1) — fast launch, soft landing. */
export function easeRoll(progress: number): number {
  if (progress <= 0) return 0;
  if (progress >= 1) return 1;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 12; i += 1) {
    const u = (lo + hi) * 0.5;
    const v = 1 - u;
    const x = 3 * v * v * u * 0.22 + 3 * v * u * u * 0.3 + u * u * u;
    if (x < progress) lo = u;
    else hi = u;
  }
  const u = (lo + hi) * 0.5;
  const v = 1 - u;
  return 1 - v * v * v;
}

type Props = { value: number; className: string; as?: "p" | "h2"; seconds?: number; grouped?: boolean; landed?: boolean };

/** A number whose digits roll like wheels to each new value, up or down. */
export function Roll({ value, className, as: Tag = "p", seconds = 1.1, grouped = true, landed }: Props) {
  const wheels = useRef<Wheels>({ value: 0, turns: [0] });
  const shown = useRef<number[]>([0]);
  const nodes = useRef<Map<number, (HTMLElement | null)[]>>(new Map());
  const [turns, setTurns] = useState<Wheels>(wheels.current);

  const paintPlace = (place: number, at: number) => {
    const list = nodes.current.get(place);
    if (!list) return;
    for (let digit = 0; digit < 10; digit += 1) {
      const node = list[digit];
      if (!node) continue;
      const off = digitOffset(digit, at);
      const opacity = Math.max(0, 1 - Math.abs(off));
      const y = Math.max(-1, Math.min(1, off)) * 0.75;
      node.style.opacity = opacity < 0.005 ? "0" : opacity.toFixed(3);
      node.style.transform = `translate3d(0, ${y.toFixed(4)}em, 0)`;
    }
  };

  useEffect(() => {
    const next = advanceWheels(wheels.current, value);
    wheels.current = next;
    const count = Math.max(7, next.turns.length, shown.current.length);
    const from = Array.from({ length: count }, (_, place) => shown.current[place] ?? 0);
    const to = Array.from({ length: count }, (_, place) => next.turns[place] ?? 0);

    // Lock current positions on mounted wheels before React reveals any new places.
    for (let place = 0; place < count; place += 1) paintPlace(place, from[place]);
    setTurns(next);

    const changed = from.some((start, place) => Math.abs(to[place] - start) > 0.0001);
    if (!changed || seconds <= 0 || reducedMotion()) {
      shown.current = to;
      const frame = requestAnimationFrame(() => {
        for (let place = 0; place < count; place += 1) paintPlace(place, to[place]);
      });
      return () => cancelAnimationFrame(frame);
    }

    let frame = 0;
    let started: number | null = null;
    const duration = seconds * 1000;
    const tick = (now: number) => {
      if (started === null) started = now;
      const t = Math.min(Math.max((now - started) / duration, 0), 1);
      const eased = easeRoll(t);
      const current = new Array<number>(count);
      for (let place = 0; place < count; place += 1) {
        const at = t === 1 ? to[place] : from[place] + (to[place] - from[place]) * eased;
        current[place] = at;
        paintPlace(place, at);
      }
      shown.current = current;
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, seconds]);

  const length = String(Math.abs(turns.value)).length;
  const places = Math.max(7, turns.turns.length);
  return (
    <Tag className={`${className} roll`} data-landed={landed} style={{ "--time": `${seconds}s` } as CSSProperties}>
      <span className="sr-only">{grouped ? num(value) : value}</span>
      <span className="wheels" aria-hidden="true">
        {Array.from({ length: places }, (_, index) => {
          const place = places - 1 - index;
          const activeDigit = (((turns.turns[place] ?? 0) % 10) + 10) % 10;
          return [
            <span key={place} className="wheel" data-on={place < length}>
              {DIGITS.map((digit) => (
                <i
                  key={digit}
                  data-now={activeDigit === digit}
                  ref={(el) => {
                    let list = nodes.current.get(place);
                    if (!list) {
                      list = new Array(10).fill(null);
                      nodes.current.set(place, list);
                    }
                    list[digit] = el;
                  }}
                >
                  {digit}
                </i>
              ))}
            </span>,
            grouped && place > 0 && place % 3 === 0 && <span key={`comma${place}`} className="comma" data-on={place < length}><i>,</i></span>,
          ];
        })}
      </span>
    </Tag>
  );
}
