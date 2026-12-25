"use client";

import { GlassButton } from "@zakisheriff/liquid-glass";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Typed } from "@/lib/retry";
import { MAX_PLAYERS, versusPath } from "@/lib/versus";
import { cleanHandle, HandleInput } from "./handle-input";
import { Cross } from "./icons";
import { Spectrum } from "./spectrum";
import { Swap } from "./swap";
import { useOpen } from "./use-open";

const EXTRAS = Array.from({ length: MAX_PLAYERS - 2 }, (_, index) => index);

/** One form that grows more fields, so switching modes never swaps anything out. */
export function HeroForms({ typed }: { typed: Typed }) {
  const [versus, setVersus] = useState(typed.names.length > 1);
  const [you, setYou] = useState(typed.names[0] ?? "");
  const [friend, setFriend] = useState(typed.names[1] ?? "");
  const [more, setMore] = useState(typed.names.slice(2));
  const form = useRef<HTMLFormElement>(null);
  const [busy, go] = useOpen();
  const focus = (at: number) => form.current?.querySelectorAll("input")[at]?.focus({ preventScroll: true });

  // Back from a wrong name: the cursor goes straight to it.
  useEffect(() => {
    if (typed.fix !== undefined) focus(typed.fix);
  }, [typed.fix]);

  const open = (event: FormEvent) => {
    event.preventDefault();
    const names = (versus ? [you, friend, ...more] : [you]).map(cleanHandle);
    if (names[0] && (names[1] || !versus)) go(versusPath(names.filter(Boolean)));
  };
  const add = () => {
    setMore([...more, ""]);
    requestAnimationFrame(() => requestAnimationFrame(() => focus(more.length + 2)));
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
        {/* Every field is always here. They only open and close, so nothing jumps. */}
        <div className="extras">
          {EXTRAS.map((at) => {
            const shown = versus && at < more.length;
            return (
              <div key={at} className="extra" data-open={shown} inert={!shown}>
                <div>
                  <HandleInput
                    value={more[at] ?? ""} onChange={(name) => setMore(more.map((old, index) => (index === at ? name : old)))}
                    placeholder="@friend" label={`GitHub handle ${at + 3}`} required={false}
                  />
                  <GlassButton icon={<Cross />} variant="clear" type="button" aria-label={`Remove person ${at + 3}`} onClick={() => setMore(more.filter((_, index) => index !== at))} />
                </div>
              </div>
            );
          })}
          <div className="extra" data-open={versus && more.length < EXTRAS.length} inert={!versus || more.length >= EXTRAS.length}>
            <div><GlassButton type="button" variant="clear" onClick={add}>Add another person</GlassButton></div>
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
