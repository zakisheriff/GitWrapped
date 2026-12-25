"use client";

import { useRouter } from "next/navigation";
import { useTransition, type FormEvent } from "react";

export function StartForm() {
  const router = useRouter();
  const [pending, begin] = useTransition();
  const open = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const login = String(new FormData(event.currentTarget).get("login")).trim().replace(/^@/, "");
    if (login) begin(() => router.push(`/${encodeURIComponent(login)}`));
  };
  return (
    <form className="ask" onSubmit={open}>
      <input name="login" aria-label="GitHub username" placeholder="GitHub username" autoComplete="username" autoCapitalize="none" spellCheck={false} required />
      <button disabled={pending}>{pending ? "Opening…" : "Unwrap it"}</button>
    </form>
  );
}
