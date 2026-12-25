"use client";

import { GlassButton } from "@zakisheriff/liquid-glass";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Typed } from "@/lib/retry";
import { cleanHandle, HandleInput } from "./handle-input";
import { Spectrum } from "./spectrum";
import { Swap } from "./swap";
import { useOpen } from "./use-open";

/** One form that grows a second field, so switching modes never swaps anything out. */
export function HeroForms({ typed }: { typed: Typed }) {
  const [versus, setVersus] = useState(Boolean(typed.friend));
  const [you, setYou] = useState(typed.you ?? "");
  const [friend, setFriend] = useState(typed.friend ?? "");
  const form = useRef<HTMLFormElement>(null);
  // Back from a wrong name: the cursor goes straight to it.
  useEffect(() => {
    if (typed.fix) form.current?.querySelector<HTMLInputElement>(`.${typed.fix} input`)?.focus({ preventScroll: true });
  }, [typed.fix]);
  const [busy, go] = useOpen();

  const open = (event: FormEvent) => {
    event.preventDefault();
    const [one, two] = [cleanHandle(you), cleanHandle(friend)];
    if (one && (two || !versus)) go(versus ? `/vs/${one}/${two}` : `/${one}`);
  };
  const actions = ["Unwrap it", "Compare", "Unwrapping…", "Comparing…"];
  const action = Number(versus) + (busy ? 2 : 0);

  return (
    <>
      <form ref={form} className="duel" data-versus={versus} onSubmit={open}>
        <div className="you"><HandleInput value={you} onChange={setYou} placeholder="@you" label="Your GitHub handle" /></div>
        <div className="friend" inert={!versus}>
          <div>
            <span>vs</span>
            <HandleInput value={friend} onChange={setFriend} placeholder="@friend" label="Your friend’s GitHub handle" required={versus} />
          </div>
        </div>
        <Spectrum type="submit" aria-label={actions[action]} busy={busy}>
          <Swap shown={action}>{actions}</Swap>
        </Spectrum>
      </form>
      <div className="row">
        <GlassButton href="/demo" variant="clear">Watch the demo</GlassButton>
        <GlassButton variant="clear" aria-label={versus ? "Just my year" : "Head to Head"} onClick={() => setVersus(!versus)}>
          <Swap shown={Number(versus)}>{["Head to Head", "Just my year"]}</Swap>
        </GlassButton>
      </div>
    </>
  );
}
