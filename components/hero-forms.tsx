"use client";

import { GlassButton } from "@zakisheriff/liquid-glass";
import { useState } from "react";
import { StartForm } from "./start-form";
import { VersusForm } from "./versus-form";

/** One year or two: the same spot holds either form. */
export function HeroForms({ year }: { year: number }) {
  const [versus, setVersus] = useState(false);
  return (
    <>
      <p className="lead">
        {versus
          ? `Put your ${year} next to a friend’s. Commits, streaks, active days and stars.`
          : `Your ${year} on GitHub, played back to you. The streaks, the all-nighters, the repo you swore you’d finish.`}
      </p>
      {versus ? <VersusForm /> : <StartForm />}
      <div className="row">
        <GlassButton href="/demo" variant="clear">Watch the demo</GlassButton>
        <GlassButton variant="clear" onClick={() => setVersus(!versus)}>{versus ? "Just my year" : "Head to head"}</GlassButton>
      </div>
    </>
  );
}
