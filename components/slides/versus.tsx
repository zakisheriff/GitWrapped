import { GlassButton } from "@zakisheriff/liquid-glass";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { SlideProps } from "../deck";
import { Spectrum } from "../spectrum";
import { cleanHandle, HandleInput } from "../handle-input";

export function Versus({ wrapped }: SlideProps) {
  const router = useRouter();
  const [rival, setRival] = useState("");
  const compare = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = cleanHandle(rival);
    if (name) router.push(`/vs/${encodeURIComponent(wrapped.login)}/${name}`);
  };
  return (
    <div className="center">
      <h2 className="title">Settle it with a friend</h2>
      <p className="note">Put your {wrapped.year} next to theirs.</p>
      <form className="ask" onSubmit={compare}>
        <HandleInput value={rival} onChange={setRival} placeholder="Their GitHub handle" label="Your friend’s GitHub handle" />
        <Spectrum><GlassButton type="submit" variant="clear">Compare</GlassButton></Spectrum>
      </form>
    </div>
  );
}
