import { Fragment, type CSSProperties } from "react";
import { num, percent, shortDate } from "@/lib/format";
import { INK, type Palette } from "@/lib/gl/palette";
import type { Scene } from "@/lib/gl/thermal";
import { SITE } from "@/lib/site";
import type { Repo } from "@/lib/types";
import { useStill } from "./heat";

const seedOf = (text: string) => [...text].reduce((hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0, 7);

/** Every rank gets its own kind of wave, and every repo its own moment of it. */
const LOOKS: Array<{ scene: Scene; palette: Palette; from: number }> = [
  { scene: "ripple", palette: "lime", from: 0 },
  { scene: "arcs", palette: "coral", from: 0 },
  { scene: "banner", palette: "violet", from: 0.25 },
  { scene: "portal", palette: "lime", from: 0 },
  { scene: "flow", palette: "coral", from: 0 },
];

/** Long names break after their dashes and dots, and shrink until the longest piece fits. */
function Name({ children }: { children: string }) {
  const pieces = children.split(/(?<=[-_.])/);
  const longest = Math.max(...pieces.map((piece) => piece.length), 7);
  return (
    <h3 style={{ "--longest": longest } as CSSProperties}>
      {pieces.map((piece, index) => <Fragment key={index}>{index > 0 && <wbr />}{piece}</Fragment>)}
    </h3>
  );
}

type Props = { repo: Repo; rank: number; totalCommits: number; flipped: boolean };

export function RepoCard({ repo, rank, totalCommits, flipped }: Props) {
  const { scene, palette, from } = LOOKS[(rank - 1) % LOOKS.length];
  const art = useStill({ scene, palette, time: 20 + (seedOf(`${repo.owner}/${repo.name}`) % 900) / 10, from }, rank);
  const starred = repo.stars > 0;
  return (
    <div className="repo-card" data-flipped={flipped} style={{ "--ink": INK[palette], "--art": art } as CSSProperties}>
      <div className="face front" aria-hidden={flipped}>
        <Name>{repo.name}</Name>
        <dl>
          <div><dt>Commits</dt><dd>{num(repo.commits)}</dd></div>
          {starred ? <div><dt>Stars</dt><dd>{num(repo.stars)}</dd></div> : <div><dt>Language</dt><dd>{repo.language ?? "None"}</dd></div>}
        </dl>
        <footer><span>{SITE.name}</span><span>#{rank}</span></footer>
      </div>
      <div className="face back" aria-hidden={!flipped}>
        <Name>{repo.name}</Name>
        <p>{repo.description ?? "No description. Very mysterious."}</p>
        <dl>
          <div><dt>First commit</dt><dd>{repo.firstCommit ? shortDate(repo.firstCommit) : "Unknown"}</dd></div>
          {starred ? <div><dt>Language</dt><dd>{repo.language ?? "None"}</dd></div> : <div><dt>Stars</dt><dd>{num(repo.stars)}</dd></div>}
          <div><dt>Owner</dt><dd>{repo.owner}</dd></div>
          <div><dt>Commit share</dt><dd>{percent(totalCommits ? repo.commits / totalCommits : 0)}</dd></div>
        </dl>
        <footer><span>{SITE.name}</span><span>#{rank}</span></footer>
      </div>
    </div>
  );
}
