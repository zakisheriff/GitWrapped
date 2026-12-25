import { useState, type FormEvent } from "react";
import { versusPath } from "@/lib/versus";
import { Avatar } from "../avatar";
import type { SlideProps } from "../deck";
import { Spectrum } from "../spectrum";
import { Swap } from "../swap";
import { useOpen } from "../use-open";
import { cleanHandle, HandleInput } from "../handle-input";

export function Versus({ wrapped }: SlideProps) {
  const [busy, go] = useOpen();
  const [rival, setRival] = useState("");
  const compare = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = cleanHandle(rival);
    if (name) go(versusPath([wrapped.login, name]));
  };
  return (
    <div className="center">
      <Avatar login={wrapped.login} src={wrapped.avatar} className="large" />
      <h2 className="title">Settle it with @friend</h2>
      <form className="ask" onSubmit={compare}>
        <HandleInput value={rival} onChange={setRival} placeholder="@friend" label="Your friend’s GitHub handle" />
        <Spectrum type="submit" busy={busy} aria-label={busy ? "Comparing…" : "Compare"}><Swap shown={Number(busy)}>{["Compare", "Comparing…"]}</Swap></Spectrum>
      </form>
    </div>
  );
}
