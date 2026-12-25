"use client";

import { GlassButton, GlassInput } from "@zakisheriff/liquid-glass";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";

export function StartForm() {
  const router = useRouter();
  const [login, setLogin] = useState("");
  const [pending, begin] = useTransition();
  const open = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = login.trim().replace(/^@/, "");
    if (name) begin(() => router.push(`/${encodeURIComponent(name)}`));
  };
  return (
    <form className="ask" onSubmit={open}>
      <GlassInput name="login" value={login} onChange={(event) => setLogin(event.target.value)} tint="var(--ink)" aria-label="GitHub username" placeholder="GitHub username" autoComplete="username" autoCapitalize="none" spellCheck={false} required />
      <GlassButton type="submit" variant="filled" tint="#fff" className="light" disabled={pending}>{pending ? "Opening…" : "Unwrap it"}</GlassButton>
    </form>
  );
}
