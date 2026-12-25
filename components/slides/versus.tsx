import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import type { SlideProps } from "../deck";

export function Versus({ wrapped }: SlideProps) {
  const router = useRouter();
  const compare = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const rival = String(new FormData(event.currentTarget).get("rival")).trim().replace(/^@/, "");
    if (rival) router.push(`/vs/${encodeURIComponent(wrapped.login)}/${encodeURIComponent(rival)}`);
  };
  return (
    <div className="center">
      <h2 className="title">Settle it with a friend</h2>
      <p className="note">Put your {wrapped.year} next to theirs.</p>
      <form className="ask" onSubmit={compare}>
        <input name="rival" aria-label="Your friend’s GitHub username" placeholder="Their GitHub username" autoComplete="off" autoCapitalize="none" spellCheck={false} required />
        <button>Compare</button>
      </form>
    </div>
  );
}
