"use client";

import { useEffect, useRef } from "react";
import { createCharm } from "@/lib/gl/charm";
import type { StatusId } from "@/lib/types";
import { reducedMotion } from "./slide";

export function Charm({ status, active }: { status: StatusId; active: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!active) return;
    const surface = canvas.current!;
    const size = Math.round(surface.clientWidth * Math.min(devicePixelRatio, 1.5));
    surface.width = surface.height = size;
    const charm = createCharm(surface, status);
    if (!charm) return;
    const still = reducedMotion();
    let frame = 0;
    const turn = { x: 0, y: 0, toX: 0, toY: 0 };
    const onMove = (event: PointerEvent) => {
      turn.toX = (event.clientX / innerWidth - 0.5) * 1.4;
      turn.toY = (event.clientY / innerHeight - 0.5) * 0.8;
    };
    const draw = (now: number) => {
      turn.x += (turn.toX - turn.x) * 0.06;
      turn.y += (turn.toY - turn.y) * 0.06;
      charm.draw(still ? 1 : now / 1000, turn.x, turn.y);
      if (!still) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    addEventListener("pointermove", onMove);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", onMove);
      charm.dispose();
    };
  }, [active, status]);
  return <canvas ref={canvas} className="charm" aria-hidden="true" />;
}
