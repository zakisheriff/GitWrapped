const GITHUB =
  "M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z";

/** title is Git Wrapped on two lines. banner is the GitHub mark and 2026WRAPPED. */
export type Lockup = "title" | "banner";

export type Box = { x: number; y: number; width: number; height: number };

const EM = 200;
const CAP = EM * 0.73;
const SLANT = 0.2;

/** Paints the lockup white on black for the shader to melt. Returns the height of a capital. */
export function drawWordmark(canvas: HTMLCanvasElement, box: Box, lockup: Lockup, year: number, family: string) {
  const context = canvas.getContext("2d")!;
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.fillStyle = "#000";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = context.strokeStyle = "#fff";
  context.lineJoin = "round";

  const heavy = `900 condensed ${EM}px ${family}`;
  const light = `500 condensed ${EM}px ${family}`;
  const measure = (font: string, text: string, tight: number) => {
    context.font = font;
    return [...text].reduce((sum, char) => sum + context.measureText(char).width - tight, 0);
  };
  // Letters are set by hand so they can sit tighter than the font allows.
  const write = (font: string, text: string, tight: number, x: number, y: number, round: number) => {
    context.font = font;
    context.lineWidth = round;
    for (const char of text) {
      context.fillText(char, x, y);
      context.strokeText(char, x, y);
      x += context.measureText(char).width - tight;
    }
  };

  if (lockup === "title") {
    const wide = `900 expanded ${EM}px ${family}`;
    const lines = ["Git", "Wrapped"];
    const tight = EM * 0.055;
    // Some browsers ignore the width in a canvas font, so widen the letters by hand there.
    const widen = measure(wide, "Wrapped", 0) > measure(`900 ${EM}px ${family}`, "Wrapped", 0) * 1.03 ? 1 : 1.16;
    const pitch = EM * 0.88;
    const height = CAP + pitch + EM * 0.2;
    const widths = lines.map((line) => measure(wide, line, tight) * widen);
    const scale = Math.min(box.width / Math.max(...widths), box.height / height);
    const firstLine = box.y + (box.height - height * scale) / 2 + CAP * scale;
    lines.forEach((line, index) => {
      const x = box.x + (box.width - widths[index] * scale) / 2;
      context.setTransform(scale * widen, 0, 0, scale, x, firstLine + pitch * scale * index);
      write(wide, line, tight, 0, 0, 3);
    });
    return CAP * scale;
  }

  const digits = String(year);
  const icon = CAP * 1.1;
  const gap = EM * 0.1;
  const yearWidth = measure(heavy, digits, 3);
  const wordWidth = measure(light, "WRAPPED", 1);
  const stacked = box.width / box.height < 2.8;
  const lean = CAP * SLANT;
  const top = icon + gap + yearWidth + lean;
  const width = stacked ? Math.max(top, wordWidth + lean) : top + wordWidth;
  const height = stacked ? CAP * 2.28 : icon;
  const scale = Math.min(box.width / width, box.height / height);
  const left = box.x + (box.width - width * scale) / 2;
  const baseline = box.y + (box.height - height * scale) / 2 + (icon + CAP) * 0.5 * scale;

  const lineStart = stacked ? (width - top) / 2 : 0;
  context.setTransform(scale, 0, 0, scale, left + lineStart * scale, baseline);
  context.save();
  context.translate(0, -(CAP + icon) / 2);
  context.scale(icon / 16, icon / 16);
  context.fill(new Path2D(GITHUB));
  context.restore();

  context.transform(1, 0, -SLANT, 1, 0, 0);
  write(heavy, digits, 3, icon + gap, 0, 7);
  if (stacked) write(light, "WRAPPED", 1, (width - wordWidth - lean) / 2 - lineStart + CAP * 1.24 * SLANT, CAP * 1.24, 7);
  else write(light, "WRAPPED", 1, icon + gap + yearWidth, 0, 7);
  return CAP * scale;
}
