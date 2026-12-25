import { GlassButton, GlassInput } from "@zakisheriff/liquid-glass";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { SlideProps } from "../deck";

export function Versus({ wrapped }: SlideProps) {
  const router = useRouter();
  const [rival, setRival] = useState("");
  const compare = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = rival.trim().replace(/^@/, "");
    if (name) router.push(`/vs/${encodeURIComponent(wrapped.login)}/${encodeURIComponent(name)}`);
  };
  return (
    <div className="center">
      <h2 className="title">Settle it with a friend</h2>
      <p className="note">Put your {wrapped.year} next to theirs.</p>
      <form className="ask" onSubmit={compare}>
        <GlassInput name="rival" value={rival} onChange={(event) => setRival(event.target.value)} tint="var(--ink)" aria-label="Your friend’s GitHub username" placeholder="Their GitHub username" autoComplete="off" autoCapitalize="none" spellCheck={false} required />
        <GlassButton type="submit" variant="filled" tint="#fff" className="light">Compare</GlassButton>
      </form>
    </div>
  );
}
