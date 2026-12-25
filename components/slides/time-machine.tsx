import { GlassSegmented, GlassSlider } from "@zakisheriff/liquid-glass";
import { useEffect, useState } from "react";
import { num } from "@/lib/format";
import type { YearTotal } from "@/lib/types";
import type { SlideProps } from "../deck";
import { Roll } from "../roll";
import { Beat, usePhase, useSlide } from "../slide";

/** More years than this will not fit across a phone, so they become a slider. */
const SEGMENT_LIMIT = 5;

function remark(years: YearTotal[], index: number) {
  const { total } = years[index];
  const totals = years.map((entry) => entry.total);
  if (index === 0) return "Where it all started. Everyone’s first graph looks like this.";
  if (total === Math.max(...totals)) return "Your loudest year on record.";
  if (total === 0) return "Not a single square. We respect it.";
  if (total === Math.min(...totals)) return "Your quietest year. Hopefully a good one.";
  const before = totals[index - 1];
  if (total > before) return `${num(total - before)} more than the year before. Momentum.`;
  return `${num(before - total)} fewer than the year before. Rest counts too.`;
}

export function TimeMachine({ wrapped }: SlideProps) {
  const { active, rush } = useSlide();
  const { years } = wrapped;
  // Title, note, the jump itself, then the year we land in.
  const phase = usePhase(200, 1000, 2900, 5000);
  const [chosen, setChosen] = useState(0);
  useEffect(() => { if (!active) setChosen(0); }, [active]);
  useEffect(() => { if (phase === 3) rush(1900); }, [phase, rush]);
  const visit = (index: number) => {
    if (index === chosen) return;
    rush(650, index > chosen ? 1 : -1);
    setChosen(index);
  };

  return (
    <div className="stack center">
      <Beat show={phase >= 1 && phase < 3}>
        <h2 className="title">One more thing</h2>
        <Beat show={phase >= 2}><p className="note">We found your old contribution graphs. Next stop, {years[0].year}.</p></Beat>
      </Beat>
      <Beat show={phase >= 4} className="fill">
        <p className="lead">{chosen === 0 ? "Your first year" : "Your year"}</p>
        <Roll as="h2" className="big" value={years[chosen].year} grouped={false} />
        <Roll className="huge" value={active && phase >= 4 ? years[chosen].total : 0} />
        <p className="lead">contributions</p>
        <p key={chosen} className="note two-lines fresh">{remark(years, chosen)}</p>
        <div className="years">
          {years.length <= SEGMENT_LIMIT ? (
            <GlassSegmented options={years.map(({ year }) => String(year))} value={chosen} onChange={visit} aria-label="Choose a year" />
          ) : (
            <>
              <GlassSlider
                min={0} max={years.length - 1} step={1} value={chosen} tint="var(--ink)"
                onChange={(value) => visit(Math.round(value))}
                aria-label="Choose a year" aria-valuetext={String(years[chosen].year)}
              />
              <p className="ends"><span>{years[0].year}</span><span>{years[years.length - 1].year}</span></p>
            </>
          )}
        </div>
      </Beat>
    </div>
  );
}
