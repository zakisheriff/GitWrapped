"use client";

import { GlassSegmented } from "@zakisheriff/liquid-glass";
import { useEffect, useState, type CSSProperties } from "react";
import { INK, type Palette } from "@/lib/gl/palette";
import type { Scene } from "@/lib/gl/thermal";
import type { Lockup } from "@/lib/gl/wordmark";
import type { Typed } from "@/lib/retry";
import { Backdrop } from "./backdrop";
import { HeroForms } from "./hero-forms";
import { StarLink } from "./star-link";

type Theme = { name: string; scene: Scene; palette: Palette; lockup: Lockup };

const THEMES: Theme[] = [
  { name: "Violet", scene: "ripple", palette: "violet", lockup: "title" },
  { name: "Coral", scene: "ripple", palette: "coral", lockup: "title" },
  { name: "Lime", scene: "ripple", palette: "lime", lockup: "title" },
  { name: "Heat", scene: "banner", palette: "lime", lockup: "banner" },
];
const STORAGE_KEY = "git-wrapped-theme";

export function Landing({ year, typed }: { year: number; typed: Typed }) {
  const [chosen, setChosen] = useState(0);
  const { name, scene, palette, lockup } = THEMES[chosen];

  useEffect(() => {
    const saved = THEMES.findIndex((theme) => theme.name === localStorage.getItem(STORAGE_KEY));
    if (saved > 0) setChosen(saved);
  }, []);
  const choose = (index: number) => {
    setChosen(index);
    localStorage.setItem(STORAGE_KEY, THEMES[index].name);
  };

  return (
    <main className="landing" data-theme-name={name} style={{ "--ink": INK[palette] } as CSSProperties}>
      <Backdrop scene={scene} palette={palette} wordmark={{ year, lockup }} />
      <StarLink />
      <h1 data-wordmark><span>Git Wrapped</span></h1>
      <HeroForms typed={typed} />
      <GlassSegmented options={THEMES.map((theme) => theme.name)} value={chosen} onChange={choose} aria-label="Theme" className="themes" />
    </main>
  );
}
