"use client";

import { GlassButton } from "@zakisheriff/liquid-glass";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { cleanHandle, HandleInput } from "./handle-input";

export function VersusForm() {
  const router = useRouter();
  const [you, setYou] = useState("");
  const [friend, setFriend] = useState("");
  const [pending, begin] = useTransition();
  const compare = (event: FormEvent) => {
    event.preventDefault();
    if (cleanHandle(you) && cleanHandle(friend)) begin(() => router.push(`/vs/${cleanHandle(you)}/${cleanHandle(friend)}`));
  };
  return (
    <form className="duel" onSubmit={compare}>
      <HandleInput value={you} onChange={setYou} placeholder="@you" label="Your GitHub handle" />
      <span>vs</span>
      <HandleInput value={friend} onChange={setFriend} placeholder="@a-friend" label="Your friend’s GitHub handle" />
      <GlassButton type="submit" variant="filled" tint="#fff" className="light" disabled={pending}>{pending ? "Comparing…" : "Compare"}</GlassButton>
    </form>
  );
}
