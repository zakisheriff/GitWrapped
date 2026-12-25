import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { settle } from "@/components/roll";
import { nextTrackIndex, TRACKS } from "@/lib/sound";

describe("Rolling digits", () => {
  it.each([[0, 9], [9, 0], [3, 4]])("rolls from %i to %i without overshooting or turning back", (from, to) => {
    let spin = { x: from, v: 0 };
    const way = Math.sign(to - from);
    for (let step = 0; step < 240; step += 1) {
      const next = settle(spin, to, 8 / 1.1, 1 / 60);
      expect((next.x - spin.x) * way).toBeGreaterThanOrEqual(0);
      expect((to - next.x) * way).toBeGreaterThanOrEqual(-1e-9);
      spin = next;
    }
    expect(spin.x).toBeCloseTo(to, 3);
  });
});

describe("Soundtrack tracks", () => {
  it("cycles cleanly through all tracks and back to off", () => {
    expect(nextTrackIndex(null)).toBe(0);
    TRACKS.slice(1).forEach((_, at) => expect(nextTrackIndex(at)).toBe(at + 1));
    expect(nextTrackIndex(TRACKS.length - 1)).toBeNull();
  });

  it("points to mastered audio files that exist in public/", () => {
    expect(TRACKS.length).toBe(4);
    for (const track of TRACKS) {
      const filePath = join(process.cwd(), "public", track.src.replace(/^\//, ""));
      expect(existsSync(filePath)).toBe(true);
    }
  });
});
