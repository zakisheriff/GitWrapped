import { GlassButton } from "@zakisheriff/liquid-glass";
import type { GitHubErrorKind } from "@/lib/github";
import { Backdrop } from "./backdrop";

const COPY: Record<GitHubErrorKind | "quiet", [string, string]> = {
  "not-found": ["Nobody by that name", "GitHub doesn’t know this username. Check the spelling and try again."],
  "no-token": ["Almost ready", "This site needs a GitHub token before it can look anyone up. Run gh auth login, or add GITHUB_TOKEN to .env.local, then restart. The demo works without it."],
  "rate-limited": ["GitHub needs a breather", "Too many people unwrapped at once. Try again in a few minutes."],
  unavailable: ["GitHub didn’t answer", "Something went wrong on the way there. Try again in a moment."],
  quiet: ["A very quiet year", "There are no public contributions to wrap yet. Push something and come back."],
};

export function Notice({ kind }: { kind: keyof typeof COPY }) {
  const [title, body] = COPY[kind];
  return (
    <main className="notice">
      <Backdrop scene="ripple" palette="coral" />
      <h1 className="title">{title}</h1>
      <p>{body}</p>
      <div className="row">
        <GlassButton href="/" variant="filled" tint="#fff" className="light">Try a username</GlassButton>
        <GlassButton href="/demo">Watch the demo</GlassButton>
      </div>
    </main>
  );
}
