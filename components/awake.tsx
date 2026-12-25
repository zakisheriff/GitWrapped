"use client";

import { useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";

/**
 * React holds a new page's effects back until its fade has finished. The glass draws its bright edge in one,
 * so the edge used to snap on at the end. Any urgent update makes React catch up, and this is one that
 * changes nothing. It waits two frames, because an update before the fade has begun would cancel it.
 */
export function Awake() {
  const [, wake] = useState(false);
  useLayoutEffect(() => {
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => flushSync(() => wake(true)));
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return null;
}
