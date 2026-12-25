"use client";

import { useState } from "react";
import { duelImage, shareOrSave } from "@/lib/share-image";
import type { Duel } from "@/lib/versus";
import { Spectrum } from "./spectrum";
import { Swap } from "./swap";

const LABELS = { idle: "Share the result", busy: "Drawing your card…", failed: "That failed. Try again" };

export function ShareDuel({ duel }: { duel: Duel }) {
  const [state, setState] = useState<keyof typeof LABELS>("idle");
  const share = async () => {
    if (state === "busy") return;
    setState("busy");
    try {
      const [one, two] = duel.players;
      await shareOrSave(await duelImage(duel), `git-wrapped-${duel.year}-${one.login}-vs-${two.login}.jpg`);
      setState("idle");
    } catch {
      setState("failed");
    }
  };
  return (
    <Spectrum size="lg" className="share" busy={state === "busy"} aria-label={LABELS[state]} onClick={share}>
      <Swap shown={Object.keys(LABELS).indexOf(state)}>{Object.values(LABELS)}</Swap>
    </Spectrum>
  );
}
