"use client";

import { GlassButton, GlassInput } from "@zakisheriff/liquid-glass";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";

const clean = (value: string) => encodeURIComponent(value.trim().replace(/^@/, ""));

export function VersusForm() {
  const router = useRouter();
  const [you, setYou] = useState("");
  const [friend, setFriend] = useState("");
  const [pending, begin] = useTransition();
  const compare = (event: FormEvent) => {
    event.preventDefault();
    if (clean(you) && clean(friend)) begin(() => router.push(`/vs/${clean(you)}/${clean(friend)}`));
  };
  const field = { autoComplete: "off", autoCapitalize: "none", spellCheck: false, required: true, tint: "var(--ink)" } as const;
  return (
    <form className="duel" onSubmit={compare}>
      <GlassInput {...field} value={you} onChange={(event) => setYou(event.target.value)} placeholder="@you" aria-label="Your GitHub username" />
      <span>vs</span>
      <GlassInput {...field} value={friend} onChange={(event) => setFriend(event.target.value)} placeholder="@a-friend" aria-label="Your friend’s GitHub username" />
      <GlassButton type="submit" variant="filled" tint="#fff" className="light" disabled={pending}>{pending ? "Comparing…" : "Compare"}</GlassButton>
    </form>
  );
}
