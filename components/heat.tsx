"use client";

import { useEffect, useState } from "react";
import { still, type Still } from "@/lib/gl/still";

/** A frozen piece of the waves. It waits its turn, so printing never interrupts the glide between chapters. */
export function useStill({ scene, palette, time, from }: Still, order: number) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => setUrl(still({ scene, palette, time, from })), 1250 + order * 90);
    return () => clearTimeout(timer);
  }, [scene, palette, time, from, order]);
  return url ?? "none";
}
