import { INK } from "./gl/palette";
import { Thermal } from "./gl/thermal";
import type { ShareSpec } from "./share";

const WIDTH = 1080;
const HEIGHT = 1920;
const MARGIN = 96;

function wrapText(context: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const attempt = line ? `${line} ${word}` : word;
    if (line && context.measureText(attempt).width > width) {
      lines.push(line);
      line = word;
    } else line = attempt;
  }
  return [...lines, line];
}

/** Shortens a label until it fits, so a long repo name never leaves the card. */
function fit(context: CanvasRenderingContext2D, text: string, width: number) {
  if (context.measureText(text).width <= width) return text;
  let end = text.length;
  while (end > 1 && context.measureText(`${text.slice(0, end)}…`).width > width) end -= 1;
  return `${text.slice(0, end)}…`;
}

let studio: { canvas: HTMLCanvasElement; thermal: Thermal | null } | null = null;

/** Compiling the shader is the slow part, so every card shares one canvas. */
function background(spec: ShareSpec) {
  if (!studio) {
    const canvas = Object.assign(document.createElement("canvas"), { width: WIDTH / 2, height: HEIGHT / 2 });
    studio = { canvas, thermal: Thermal.create(canvas) };
  }
  studio.thermal?.draw(24, { scene: spec.scene, palette: spec.palette, level: 1 });
  return studio.canvas;
}

/** Speckles whatever is already painted, leaving empty pixels empty. */
function addGrain(context: CanvasRenderingContext2D) {
  const tile = Object.assign(document.createElement("canvas"), { width: 256, height: 256 });
  const paint = tile.getContext("2d")!;
  const pixels = paint.createImageData(256, 256);
  for (let at = 0; at < pixels.data.length; at += 4) {
    const noise = Math.random() - 0.5;
    pixels.data.fill(noise > 0 ? 255 : 0, at, at + 3);
    pixels.data[at + 3] = Math.abs(noise) * 190;
  }
  paint.putImageData(pixels, 0, 0);
  context.save();
  context.globalCompositeOperation = "source-atop";
  context.fillStyle = context.createPattern(tile, "repeat")!;
  context.scale(1.5, 1.5);
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.restore();
}

export async function shareImage(spec: ShareSpec, year: number): Promise<Blob> {
  await document.fonts.ready;
  const family = getComputedStyle(document.body).fontFamily;
  const wide = (weight: number, size: number) => `${weight} expanded ${size}px ${family}`;
  const canvas = Object.assign(document.createElement("canvas"), { width: WIDTH, height: HEIGHT });
  const base = canvas.getContext("2d")!;
  // Type gets its own layer so the grain stays inside the letters.
  const lettering = Object.assign(document.createElement("canvas"), { width: WIDTH, height: HEIGHT });
  const context = lettering.getContext("2d")!;

  base.fillStyle = "#1c1c1d";
  base.fillRect(0, 0, WIDTH, HEIGHT);
  base.drawImage(background(spec), 0, 0, WIDTH, HEIGHT);

  // Keep the type legible wherever the waves happen to be.
  const rows = spec.rows ?? [];
  const blockTop = rows.length ? 470 : 700;
  const shade = base.createLinearGradient(0, blockTop - 220, 0, 1700);
  shade.addColorStop(0, "#1c1c1d00");
  shade.addColorStop(0.16, "#1c1c1de8");
  shade.addColorStop(0.84, "#1c1c1de8");
  shade.addColorStop(1, "#1c1c1d00");
  base.fillStyle = shade;
  base.fillRect(0, blockTop - 220, WIDTH, 1920 - blockTop);

  const ink = INK[spec.palette];
  context.fillStyle = ink;
  context.textAlign = "center";
  context.font = wide(600, 44);
  context.fillText(spec.eyebrow, WIDTH / 2, blockTop);

  let size = 190;
  let lines: string[] = [];
  const inner = WIDTH - MARGIN * 2;
  for (; size > 64; size -= 6) {
    context.font = wide(900, size);
    lines = wrapText(context, spec.headline, inner);
    if (lines.length <= 2 && lines.every((line) => context.measureText(line).width <= inner)) break;
  }
  let y = blockTop + 40;
  for (const line of lines) {
    y += size * 0.98;
    context.fillText(fit(context, line, inner), WIDTH / 2, y);
  }

  y += 84;
  context.font = `500 42px ${family}`;
  for (const line of wrapText(context, spec.note, inner)) {
    context.fillText(line, WIDTH / 2, y);
    y += 58;
  }

  y += 40;
  for (const [label, value] of rows) {
    context.globalAlpha = 0.35;
    context.fillRect(MARGIN, y, inner, 2);
    context.globalAlpha = 1;
    y += 82;
    context.textAlign = "right";
    context.font = wide(800, 40);
    const shown = fit(context, value, inner * 0.6);
    const taken = context.measureText(shown).width;
    context.fillText(shown, WIDTH - MARGIN, y);
    context.textAlign = "left";
    context.font = `500 38px ${family}`;
    context.fillText(fit(context, label, inner - taken - 32), MARGIN, y);
    y += 38;
  }

  context.fillStyle = "#fff";
  context.textAlign = "center";
  context.font = wide(900, 40);
  context.fillText(`Git Wrapped ${year}`, WIDTH / 2, HEIGHT - 110);

  addGrain(context);
  base.drawImage(lettering, 0, 0);

  // toBlob waits for the page to go idle, which an animated page never does.
  // JPEG also shrinks the film grain from megabytes to kilobytes.
  const [, data] = canvas.toDataURL("image/jpeg", 0.93).split(",");
  return new Blob([Uint8Array.from(atob(data), (char) => char.charCodeAt(0))], { type: "image/jpeg" });
}

/** Opens the share sheet where there is one, and downloads the card where there is not. */
export async function shareOrSave(blob: Blob, name: string) {
  const file = new File([blob], name, { type: blob.type });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement("a"), { href: url, download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
