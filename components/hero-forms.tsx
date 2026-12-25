"use client";

import { GlassButton } from "@zakisheriff/liquid-glass";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { cleanHandle, HandleInput } from "./handle-input";
import { Spectrum } from "./spectrum";
import { Swap } from "./swap";

/** One form that grows a second field, so switching modes never swaps anything out. */
export function HeroForms() {
  const router = useRouter();
  const [versus, setVersus] = useState(false);
  const [you, setYou] = useState("");
  const [friend, setFriend] = useState("");
  const [pending, begin] = useTransition();

  const open = (event: FormEvent) => {
    event.preventDefault();
    const [one, two] = [cleanHandle(you), cleanHandle(friend)];
    if (one && (two || !versus)) begin(() => router.push(versus ? `/vs/${one}/${two}` : `/${one}`));
  };
  const action = pending ? "Opening…" : versus ? "Compare" : "Unwrap it";

  return (
    <>
      <form className="duel" data-versus={versus} onSubmit={open}>
        <div className="you"><HandleInput value={you} onChange={setYou} placeholder="@you" label="Your GitHub handle" /></div>
        <div className="friend" inert={!versus}>
          <div>
            <span>vs</span>
            <HandleInput value={friend} onChange={setFriend} placeholder="@friend" label="Your friend’s GitHub handle" required={versus} />
          </div>
        </div>
        <Spectrum type="submit" aria-label={action} disabled={pending}>
          <Swap second={versus}>{["Unwrap it", "Compare"]}</Swap>
        </Spectrum>
      </form>
      <div className="row">
        <GlassButton href="/demo" variant="clear">Watch the demo</GlassButton>
        <GlassButton variant="clear" aria-label={versus ? "Just my year" : "Head to Head"} onClick={() => setVersus(!versus)}>
          <Swap second={versus}>{["Head to Head", "Just my year"]}</Swap>
        </GlassButton>
        <GlassButton href="/blog" variant="clear">Blog</GlassButton>
      </div>
    </>
  );
}
