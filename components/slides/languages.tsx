import { useState, type CSSProperties } from "react";
import { num, percent, plural } from "@/lib/format";
import type { SlideProps } from "../deck";
import { Beat, usePhase } from "../slide";

export function Languages({ wrapped }: SlideProps) {
  const { languages } = wrapped;
  const phase = usePhase(200, 900, 2700);
  const [open, setOpen] = useState(0);
  return (
    <div className="stack center">
      <Beat show={phase >= 1 && phase < 3}>
        <h2 className="title">You spoke <strong>{plural(languages.length, "language")}</strong></h2>
        <Beat show={phase >= 2}><p className="note">{languages.length > 3 ? "Fluent in most of them." : "And you meant every word."}</p></Beat>
      </Beat>
      <Beat show={phase >= 3} className="fill">
        <h2 className="title small">Your top languages</h2>
        <ol className="chart">
          {languages.slice(0, 5).map(({ name, commits, share }, index) => (
            <li key={name} style={{ "--at": index, "--share": share } as CSSProperties}>
              <button aria-expanded={open === index} onClick={() => setOpen(index)}>
                <span>{index + 1}</span><b>{name}</b><em>{percent(share)}</em>
                <span className="fold" aria-hidden={open !== index}><small>{plural(commits, "commit")} in repos that are mostly {name}</small></span>
              </button>
            </li>
          ))}
        </ol>
      </Beat>
    </div>
  );
}
