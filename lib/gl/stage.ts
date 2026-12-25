import { Thermal } from "./thermal";

type Stage = { canvas: HTMLCanvasElement; thermal: Thermal | null };

let stage: Stage | null = null;

/**
 * Hands the waves to a page. There is one set for the whole site, and it moves from page to page: building
 * it takes a phone over half a second, which would freeze every page change and open the new page on black.
 * warm says it was already running, so the page can open at full heat.
 */
export function takeStage(host: HTMLElement) {
  // Phones may drop the drawing surface of a tab left in the background.
  if (stage?.thermal?.lost) stage = null;
  const warm = stage !== null;
  if (!stage) {
    const canvas = document.createElement("canvas");
    stage = { canvas, thermal: Thermal.create(canvas) };
  }
  stage.thermal?.clearMark();
  host.replaceChildren(stage.canvas);
  return { surface: stage.canvas, thermal: stage.thermal, warm };
}
