import { createCharm } from "./gl/charm";
import { INK } from "./gl/palette";
import { Thermal } from "./gl/thermal";
import { shortNum } from "./format";
import { SITE } from "./site";
import type { ShareSpec } from "./share";
import type { StatusId } from "./types";
import { standings, type Duel } from "./versus";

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
function background(spec: Pick<ShareSpec, "scene" | "palette">) {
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
    pixels.data[at + 3] = Math.abs(noise) * 80;
  }
  paint.putImageData(pixels, 0, 0);
  context.save();
  context.globalCompositeOperation = "source-atop";
  context.fillStyle = context.createPattern(tile, "repeat")!;
  context.scale(1.5, 1.5);
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.restore();
}

let keepsake: { canvas: HTMLCanvasElement; status: StatusId; charm: ReturnType<typeof createCharm> } | null = null;

/** The keepsake, turned the way the story shows it to people who prefer less motion. Browsers only allow a few of these canvases, so it is kept. */
function drawCharm(context: CanvasRenderingContext2D, status: StatusId, y: number, size: number) {
  if (keepsake?.status !== status) {
    const canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
    keepsake = { canvas, status, charm: createCharm(canvas, status) };
  }
  if (!keepsake.charm) return;
  keepsake.charm.draw(1);
  context.drawImage(keepsake.canvas, (WIDTH - size) / 2, y - size / 2);
}

type Face = { login: string; avatar: string | null };

/** Loads a profile picture. A card is still worth having without one, so this never fails. */
async function loadPicture(src: string | null) {
  if (!src) return null;
  const image = Object.assign(new Image(), { crossOrigin: "anonymous", src });
  const late = new Promise<null>((resolve) => setTimeout(resolve, 6000, null));
  return Promise.race([image.decode().then(() => image, () => null), late]);
}

/** A round picture with a ring, or the first letter of the name if there is no picture. */
function drawFace(context: CanvasRenderingContext2D, { login }: Face, picture: HTMLImageElement | null, x: number, y: number, radius: number, ring: string, font: string) {
  context.save();
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fillStyle = "#2b2b2e";
  context.fill();
  context.save();
  context.clip();
  if (picture) context.drawImage(picture, x - radius, y - radius, radius * 2, radius * 2);
  else {
    context.fillStyle = "#fff";
    context.font = font;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(login[0].toUpperCase(), x, y);
  }
  context.restore();
  context.lineWidth = 9;
  context.strokeStyle = ring;
  context.stroke();
  context.restore();
}

/** The waves, plus a separate layer for type so the grain stays inside the letters. */
async function startCard(spec: Pick<ShareSpec, "scene" | "palette">) {
  await document.fonts.ready;
  const family = getComputedStyle(document.body).fontFamily;
  const wide = (weight: number, size: number) => `${weight} expanded ${size}px ${family}`;
  const canvas = Object.assign(document.createElement("canvas"), { width: WIDTH, height: HEIGHT });
  const base = canvas.getContext("2d")!;
  const lettering = Object.assign(document.createElement("canvas"), { width: WIDTH, height: HEIGHT });
  const context = lettering.getContext("2d")!;
  base.fillStyle = "#1c1c1d";
  base.fillRect(0, 0, WIDTH, HEIGHT);
  base.drawImage(background(spec), 0, 0, WIDTH, HEIGHT);

  const finish = (year: number) => {
    context.fillStyle = "#fff";
    context.textAlign = "center";
    context.font = wide(900, 40);
    context.fillText(SITE.name, WIDTH / 2, HEIGHT - 128);
    context.font = wide(700, 34);
    context.fillText(String(year), WIDTH / 2, HEIGHT - 76);
    addGrain(context);
    base.drawImage(lettering, 0, 0);
    // toBlob waits for the page to go idle, which an animated page never does.
    // JPEG also shrinks the film grain from megabytes to kilobytes.
    const [, data] = canvas.toDataURL("image/jpeg", 0.93).split(",");
    return new Blob([Uint8Array.from(atob(data), (char) => char.charCodeAt(0))], { type: "image/jpeg" });
  };
  return { base, context, family, wide, finish };
}

export async function shareImage(spec: ShareSpec, year: number): Promise<Blob> {
  const [{ base, context, family, wide, finish }, picture] = await Promise.all([startCard(spec), loadPicture(spec.face?.avatar ?? null)]);

  // Keep the type legible wherever the waves happen to be.
  const rows = spec.rows ?? [];
  const blockTop = rows.length ? 470 : spec.charm ? 1010 : 700;
  const shade = base.createLinearGradient(0, blockTop - 220, 0, 1700);
  shade.addColorStop(0, "#1c1c1d00");
  shade.addColorStop(0.16, "#1c1c1de8");
  shade.addColorStop(0.84, "#1c1c1de8");
  shade.addColorStop(1, "#1c1c1d00");
  base.fillStyle = shade;
  base.fillRect(0, blockTop - 220, WIDTH, 1920 - blockTop);
  if (spec.charm) drawCharm(base, spec.charm, 560, 760);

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

  if (spec.face) drawFace(base, spec.face, picture, WIDTH / 2, blockTop - 190, 105, ink, wide(900, 90));
  return finish(year);
}

/** The same result for three or more: a column each, in order of rounds won. */
async function groupImage(duel: Duel): Promise<Blob> {
  const order = standings(duel);
  const [{ base, context, family, wide, finish }, ...pictures] = await Promise.all([
    startCard({ scene: "ripple", palette: "lime" }), ...order.map(({ avatar }) => loadPicture(avatar)),
  ]);
  const ink = INK.lime;
  const quiet = "#c3c3c8";
  const middle = WIDTH / 2;
  const side = 60;
  const column = (WIDTH - side * 2) / order.length;
  const radius = Math.min(column / 2 - 16, 115);
  const centre = (index: number) => side + column * (index + 0.5);

  const shade = base.createLinearGradient(0, 60, 0, 1790);
  shade.addColorStop(0, "#1c1c1d00");
  shade.addColorStop(0.22, "#1c1c1dee");
  shade.addColorStop(0.92, "#1c1c1dee");
  shade.addColorStop(1, "#1c1c1d00");
  base.fillStyle = shade;
  base.fillRect(0, 60, WIDTH, 1730);

  context.textAlign = "center";
  order.forEach((player, index) => {
    const x = centre(index);
    const won = duel.winner === player.at;
    drawFace(base, player, pictures[index], x, 330, radius, won ? ink : "#ffffff66", wide(900, radius * 0.8));
    context.fillStyle = "#fff";
    let size = 32;
    do context.font = wide(800, size);
    while (context.measureText(`@${player.login}`).width > column - 14 && (size -= 1) > 15);
    context.fillText(fit(context, `@${player.login}`, column - 14), x, 330 + radius + 56);
    context.fillStyle = won ? ink : quiet;
    context.font = wide(900, 100);
    context.fillText(String(player.score), x, 330 + radius + 165);
    if (!won) return;
    context.beginPath();
    context.roundRect(x - 66, 330 - radius - 24, 132, 44, 22);
    context.fill();
    context.fillStyle = "#1c1c1d";
    context.font = wide(900, 23);
    context.fillText("Winner", x, 330 - radius + 6);
  });

  let y = 330 + radius + 222;
  context.fillStyle = "#fff";
  context.font = `600 34px ${family}`;
  context.fillText("rounds won", middle, y);
  let size = 76;
  do context.font = wide(900, size);
  while (context.measureText(duel.headline).width > WIDTH - MARGIN * 2 && (size -= 2) > 30);
  context.fillStyle = ink;
  y += 100;
  context.fillText(duel.headline, middle, y);

  y += 46;
  const height = (1730 - y) / duel.rounds.length;
  duel.rounds.forEach(({ label, values, winner }, index) => {
    const top = y + index * height;
    context.fillStyle = "#ffffff2e";
    context.fillRect(side, top, WIDTH - side * 2, 2);
    context.fillStyle = "#fff";
    context.font = `500 27px ${family}`;
    context.fillText(label, middle, top + height / 2 - 18);
    order.forEach(({ at }, place) => {
      const won = winner === at;
      context.fillStyle = won ? ink : quiet;
      context.font = wide(won ? 900 : 700, order.length > 4 ? 28 : 36);
      context.fillText(shortNum(values[at]), centre(place), top + height / 2 + 30);
    });
  });
  return finish(duel.year);
}

/** The Head to Head result: both faces, the score, and every round. */
export async function duelImage(duel: Duel): Promise<Blob> {
  if (duel.players.length > 2) return groupImage(duel);
  const { year, players, winner, headline, rounds } = duel;
  const [{ base, context, family, wide, finish }, ...pictures] = await Promise.all([
    startCard({ scene: "ripple", palette: "lime" }), loadPicture(players[0].avatar), loadPicture(players[1].avatar),
  ]);
  const ink = INK.lime;
  const quiet = "#c3c3c8";
  const middle = WIDTH / 2;
  const inner = WIDTH - MARGIN * 2;

  const shade = base.createLinearGradient(0, 60, 0, 1790);
  shade.addColorStop(0, "#1c1c1d00");
  shade.addColorStop(0.22, "#1c1c1dee");
  shade.addColorStop(0.92, "#1c1c1dee");
  shade.addColorStop(1, "#1c1c1d00");
  base.fillStyle = shade;
  base.fillRect(0, 60, WIDTH, 1730);

  context.textAlign = "center";
  players.forEach((player, side) => {
    const x = side ? WIDTH - 290 : 290;
    const won = winner === side;
    drawFace(base, player, pictures[side], x, 330, 135, won ? ink : "#ffffff66", wide(900, 110));
    context.fillStyle = "#fff";
    context.font = wide(800, 34);
    context.fillText(fit(context, `@${player.login}`, 430), x, 530);
    if (!won) return;
    context.fillStyle = ink;
    context.beginPath();
    context.roundRect(x - 95, 168, 190, 58, 29);
    context.fill();
    context.fillStyle = "#1c1c1d";
    context.font = wide(900, 32);
    context.fillText("Winner", x, 208);
  });
  context.fillStyle = "#fff";
  context.font = wide(900, 48);
  context.fillText("vs", middle, 346);

  let size = 84;
  do context.font = wide(900, size);
  while (context.measureText(headline).width > inner && (size -= 2) > 30);
  context.fillStyle = ink;
  context.fillText(headline, middle, 665);

  context.font = wide(900, 210);
  players.forEach(({ score }, side) => {
    context.textAlign = side ? "left" : "right";
    context.fillStyle = winner === side ? ink : quiet;
    context.fillText(String(score), middle + (side ? 80 : -80), 875);
  });
  context.fillStyle = quiet;
  context.fillRect(middle - 40, 792, 80, 16);
  context.textAlign = "center";
  context.fillStyle = "#fff";
  context.font = `600 38px ${family}`;
  context.fillText("rounds won", middle, 950);

  const height = 702 / rounds.length;
  rounds.forEach(({ label, values, winner: took }, index) => {
    const y = 1010 + index * height;
    context.fillStyle = "#ffffff2e";
    context.fillRect(MARGIN, y, inner, 2);
    context.textAlign = "center";
    context.fillStyle = "#fff";
    context.font = `500 34px ${family}`;
    context.fillText(label, middle, y + height / 2 + 12);
    values.forEach((value, side) => {
      const won = took === side;
      context.textAlign = side ? "right" : "left";
      context.fillStyle = won ? ink : quiet;
      context.font = wide(won ? 900 : 700, 42);
      context.fillText(shortNum(value), side ? WIDTH - MARGIN : MARGIN, y + height / 2 + 15);
    });
  });
  return finish(year);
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
