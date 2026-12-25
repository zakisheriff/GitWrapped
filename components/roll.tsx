"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { num } from "@/lib/format";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

type Wheels = { value: number; turns: number[] };

/** Each wheel keeps counting past 9, so it always rolls the way the number is heading. */
function roll({ value, turns }: Wheels, next: number): Wheels {
  if (next === value) return { value, turns };
  const way = Math.sign(next - value);
  const places = Math.max(String(next).length, turns.length);
  return {
    value: next,
    turns: Array.from({ length: places }, (_, place) => {
      const unit = 10 ** place;
      const from = Math.floor(value / unit) % 10;
      const to = Math.floor(next / unit) % 10;
      const steps = (((to - from) * way) % 10 + 10) % 10;
      const lap = Math.abs(next - value) >= unit * 10 ? 10 : 0;
      return (turns[place] ?? 0) + way * (steps + lap);
    }),
  };
}

type Props = { value: number; className: string; as?: "p" | "h2"; seconds?: number; grouped?: boolean; landed?: boolean };

/** A number whose digits roll like wheels to each new value, up or down. */
export function Roll({ value, className, as: Tag = "p", seconds = 1.1, grouped = true, landed }: Props) {
  const wheels = useRef<Wheels>({ value: 0, turns: [0] });
  const [turns, setTurns] = useState<Wheels>(wheels.current);
  useEffect(() => {
    wheels.current = roll(wheels.current, value);
    // New wheels have to be on the page at 0 before they can roll away from it.
    const frame = requestAnimationFrame(() => setTurns(wheels.current));
    return () => cancelAnimationFrame(frame);
  }, [value]);

  const length = String(turns.value).length;
  const places = Math.max(7, turns.turns.length);
  return (
    <Tag className={`${className} roll`} data-landed={landed} style={{ "--time": `${seconds}s` } as CSSProperties}>
      <span className="sr-only">{grouped ? num(value) : value}</span>
      <span className="wheels" aria-hidden="true">
        {Array.from({ length: places }, (_, index) => {
          const place = places - 1 - index;
          return [
            <span key={place} className="wheel" data-on={place < length} style={{ "--at": turns.turns[place] ?? 0 } as CSSProperties}>
              {DIGITS.map((digit) => (
                <i key={digit} data-now={(((turns.turns[place] ?? 0) % 10) + 10) % 10 === digit} style={{ "--digit": digit } as CSSProperties}>{digit}</i>
              ))}
            </span>,
            grouped && place > 0 && place % 3 === 0 && <span key={`comma${place}`} className="comma" data-on={place < length}><i>,</i></span>,
          ];
        })}
      </span>
    </Tag>
  );
}
