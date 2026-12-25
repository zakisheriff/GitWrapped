import { dateParts, longDate } from "@/lib/format";
import type { SlideProps } from "../deck";
import { Beat, useCount, usePhase } from "../slide";

export function First({ wrapped }: SlideProps) {
  const { date, repo } = wrapped.first;
  const phase = usePhase(300, 1000, 2900);
  const { year, month, day } = dateParts(date);
  const start = Date.UTC(year, 0, 1);
  const distance = Math.round((Date.UTC(year, month, day) - start) / 86_400_000);
  const passed = useCount(distance, phase >= 2, 1700);
  const shown = new Date(start + passed * 86_400_000).toISOString();

  return (
    <div className="center">
      <Beat show={phase >= 1}><p className="lead">Let’s go back to where it began</p></Beat>
      <Beat show={phase >= 1}><p className="big">{longDate(shown)}</p></Beat>
      <Beat show={phase >= 3}>
        {repo ? (
          <><p className="note">Your first public commit of {year} landed in</p><p className="title">{repo}</p></>
        ) : (
          <><p className="note">Your first contribution of {year}.</p><p className="title">{distance < 7 ? "No holiday for you" : "Fashionably late"}</p></>
        )}
      </Beat>
    </div>
  );
}
