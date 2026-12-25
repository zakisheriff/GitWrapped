"use client";

import { GlassButton, type GlassButtonProps } from "@zakisheriff/liquid-glass";
import { useEffect, useRef } from "react";

type Props = GlassButtonProps & { /** Working on it: the heat speeds up and further clicks do nothing. */ busy?: boolean };

/** A glass button filled with moving heat. The paint is the button's own, so it travels with it when dragged. */
export function Spectrum({ busy = false, className = "", ...props }: Props) {
  const anchor = useRef<HTMLSpanElement>(null);
  // Changing the duration in CSS would make the colours skip. This speeds them up from wherever they are.
  useEffect(() => {
    const button = anchor.current?.querySelector(".spectrum");
    for (const animation of button?.getAnimations() ?? []) animation.updatePlaybackRate(busy ? 4.4 : 1);
  }, [busy]);
  return (
    <span ref={anchor} style={{ display: "contents" }}>
      <GlassButton {...props} variant="clear" className={`spectrum ${busy ? "busy" : ""} ${className}`} aria-busy={busy} />
    </span>
  );
}
