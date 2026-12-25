"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

/** Long enough for the button to say what it is doing before the page moves on. */
const BEAT = 550;

/** Opens a page and reports that it is on the way from the moment of the click. */
export function useOpen() {
  const router = useRouter();
  const [clicked, setClicked] = useState(false);
  const [pending, begin] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const busy = clicked || pending;
  const open = (to: string) => {
    if (busy) return;
    setClicked(true);
    router.prefetch(to);
    timer.current = setTimeout(() => {
      begin(() => router.push(to));
      setClicked(false);
    }, BEAT);
  };
  return [busy, open] as const;
}
