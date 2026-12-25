"use client";

import { useState, type FormEvent } from "react";
import { versusPath } from "@/lib/versus";
import { cleanHandle, HandleInput } from "./handle-input";
import { Spectrum } from "./spectrum";
import { Swap } from "./swap";
import { useOpen } from "./use-open";

/** Brings one more person into a result that is already on screen. */
export function AddRival({ players }: { players: string[] }) {
  const [busy, go] = useOpen();
  const [rival, setRival] = useState("");
  const add = (event: FormEvent) => {
    event.preventDefault();
    const name = cleanHandle(rival);
    const known = players.some((player) => player.toLowerCase() === name.toLowerCase());
    if (name && !known) go(versusPath([...players, name]));
    else setRival("");
  };
  return (
    <form className="ask" onSubmit={add}>
      <HandleInput value={rival} onChange={setRival} placeholder="Add @friend" label="GitHub handle to add" />
      <Spectrum type="submit" busy={busy} aria-label={busy ? "Adding…" : "Add"}><Swap shown={Number(busy)}>{["Add", "Adding…"]}</Swap></Spectrum>
    </form>
  );
}
