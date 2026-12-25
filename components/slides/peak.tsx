import type { CSSProperties } from "react";
import { longDate, monthName, num, plural, weekday, WEEKDAYS } from "@/lib/format";
import type { SlideProps } from "../deck";
import { Beat, usePhase } from "../slide";

export function Peak({ wrapped }: SlideProps) {
  const phase = usePhase(200, 2100, 3000, 3900);
  const { peakDay, months } = wrapped;
  const top = Math.max(...months, 1);
  const best = months.indexOf(Math.max(...months));
  return (
    <div className="stack center">
      <Beat show={phase === 1}><h2 className="title">One day, you just would not stop</h2></Beat>
      <Beat show={phase >= 2} className="fill">
        <p className="lead">{WEEKDAYS[weekday(peakDay.date)]}</p>
        <h2 className="big">{longDate(peakDay.date)}</h2>
        <Beat show={phase >= 3}><p className="note"><strong>{plural(peakDay.count, "contribution")}</strong> before midnight.</p></Beat>
        <Beat show={phase >= 4} className="fill">
          <div className="months" role="img" aria-label={months.map((total, index) => `${monthName(index)}: ${total}`).join(", ")}>
            {months.map((total, index) => (
              <i key={index} data-best={index === best} style={{ "--at": index, "--h": total / top } as CSSProperties}>
                <span>{monthName(index)[0]}</span>
              </i>
            ))}
          </div>
          <p className="note">{monthName(best)} was your biggest month, with <strong>{num(months[best])}</strong>.</p>
        </Beat>
      </Beat>
    </div>
  );
}
