"use client";

import { GlassButton } from "@zakisheriff/liquid-glass";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { cleanHandle, HandleInput } from "./handle-input";

export function StartForm() {
  const router = useRouter();
  const [login, setLogin] = useState("");
  const [pending, begin] = useTransition();
  const open = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = cleanHandle(login);
    if (name) begin(() => router.push(`/${name}`));
  };
  return (
    <form className="ask" onSubmit={open}>
      <HandleInput value={login} onChange={setLogin} placeholder="GitHub handle" label="GitHub handle" />
      <GlassButton type="submit" variant="filled" tint="#fff" className="light" disabled={pending}>{pending ? "Opening…" : "Unwrap it"}</GlassButton>
    </form>
  );
}
