import type { Palette } from "./palette";
import { Thermal, type Scene } from "./thermal";

export type Still = { scene: Scene; palette: Palette; time: number; /** Keep half the height, starting this far down. Leave it out to keep it all. */ from?: number };

const WIDTH = 480;
const HEIGHT = 686;

let studio: { canvas: HTMLCanvasElement; thermal: Thermal | null } | null = null;
const made = new Map<string, string>();

/** One frame of the home page's waves as an image, so a card does not need its own live canvas. */
export function still({ scene, palette, time, from }: Still) {
  const key = [scene, palette, time, from].join();
  const known = made.get(key);
  if (known) return known;
  if (!studio) {
    const canvas = Object.assign(document.createElement("canvas"), { width: WIDTH, height: HEIGHT });
    studio = { canvas, thermal: Thermal.create(canvas) };
  }
  if (!studio.thermal) return null;
  studio.thermal.draw(time, { scene, palette, level: 1 });
  const print = Object.assign(document.createElement("canvas"), { width: WIDTH, height: from === undefined ? HEIGHT : HEIGHT / 2 });
  print.getContext("2d")!.drawImage(studio.canvas, 0, -(from ?? 0) * HEIGHT);
  const url = `url(${print.toDataURL("image/jpeg", 0.9)})`;
  made.set(key, url);
  return url;
}
