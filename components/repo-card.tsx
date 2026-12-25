import type { CSSProperties } from "react";
import { seeded } from "@/lib/demo";
import { num, percent, shortDate } from "@/lib/format";
import type { Repo } from "@/lib/types";

const seedOf = (text: string) => [...text].reduce((hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) | 0, 7);

/** Mirrored pixel art in the spirit of GitHub's identicons, unique to each repo. */
function Emblem({ repo }: { repo: Repo }) {
  const random = seeded(seedOf(`${repo.owner}/${repo.name}`));
  const cells: Array<[number, number]> = [];
  for (let y = 0; y < 7; y += 1) {
    for (let x = 0; x < 4; x += 1) {
      if (random() > 0.52) continue;
      cells.push([x, y]);
      if (x < 3) cells.push([6 - x, y]);
    }
  }
  return (
    <svg viewBox="-2.200 -2.200 11.400 11.400" aria-hidden="true">
      {cells.map(([x, y]) => <rect key={`${x}-${y}`} x={x + 0.04} y={y + 0.04} width=".92" height=".92" rx=".16" />)}
    </svg>
  );
}

type Props = { repo: Repo; rank: number; year: number; totalCommits: number; flipped: boolean };

export function RepoCard({ repo, rank, year, totalCommits, flipped }: Props) {
  return (
    <div className="repo-card" data-flipped={flipped} data-dark={rank % 2 === 0} style={{ "--hue": `${seedOf(repo.name) % 50}deg` } as CSSProperties}>
      <div className="face front" aria-hidden={flipped}>
        <div className="emblem"><Emblem repo={repo} /></div>
        <h3>{repo.name}</h3>
        <dl>
          <div><dt>Commits</dt><dd>{num(repo.commits)}</dd></div>
          <div><dt>Stars</dt><dd>{num(repo.stars)}</dd></div>
        </dl>
        <aside>{year} Wrapped<span>#{rank}</span></aside>
      </div>
      <div className="face back" aria-hidden={!flipped}>
        <h3>{repo.name}</h3>
        <p>{repo.description ?? "No description. Very mysterious."}</p>
        <dl>
          <div><dt>First commit</dt><dd>{repo.firstCommit ? shortDate(repo.firstCommit) : "Unknown"}</dd></div>
          <div><dt>Language</dt><dd>{repo.language ?? "None"}</dd></div>
          <div><dt>Owner</dt><dd>{repo.owner}</dd></div>
          <div><dt>Commit share</dt><dd>{percent(totalCommits ? repo.commits / totalCommits : 0)}</dd></div>
        </dl>
        <aside>{year} Wrapped<span>#{rank}</span></aside>
      </div>
    </div>
  );
}
