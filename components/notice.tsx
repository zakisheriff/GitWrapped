import { GlassButton } from "@zakisheriff/liquid-glass";
import type { GitHubErrorKind } from "@/lib/github";
import { retryLink, type Typed } from "@/lib/retry";
import { Backdrop } from "./backdrop";

const COPY: Record<GitHubErrorKind | "quiet", [string, string]> = {
  "not-found": ["Nobody by that name", "GitHub doesn’t know this username. Check the spelling and try again."],
  "no-token": ["Almost ready", "This site needs a GitHub token before it can look anyone up. Run gh auth login, or add GITHUB_TOKEN to .env.local, then restart. The demo works without it."],
  "rate-limited": ["GitHub needs a breather", "Too many people unwrapped at once. Try again in a few minutes."],
  unavailable: ["GitHub didn’t answer", "Something went wrong on the way there. Try again in a moment."],
  quiet: ["A very quiet year", "There are no public contributions to wrap yet. Push something and come back."],
};

type Props = {
  kind: keyof typeof COPY;
  typed: Typed;
  /** The names GitHub does not know. */
  missing?: string[];
};

function copyFor({ kind, typed, missing = [] }: Props): [string, string] {
  if (kind !== "not-found" || !missing.length) return COPY[kind];
  if (missing.length > 1) return ["Neither name exists", `GitHub doesn’t know @${missing[0]} or @${missing[1]}. Check the spelling and try again.`];
  const found = [typed.you, typed.friend].find((name) => name && name !== missing[0]);
  return [`@${missing[0]} doesn’t exist`, found ? `We found @${found}, so only this name needs fixing.` : COPY["not-found"][1]];
}

export function Notice(props: Props) {
  const [title, body] = copyFor(props);
  return (
    <main className="notice">
      <Backdrop scene="ripple" palette="coral" />
      <h1 className="title">{title}</h1>
      <p>{body}</p>
      <div className="row">
        <GlassButton href={retryLink(props.typed)} variant="filled" tint="#fff" className="light">Try again</GlassButton>
        <GlassButton href="/demo">Watch the demo</GlassButton>
      </div>
    </main>
  );
}
