import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { advanceWheels, digitOffset, easeRoll } from "@/components/roll";
import { nextTrackIndex, TRACKS } from "@/lib/sound";

describe("Roll wheel math", () => {
  it("lands every digit of multi-lap numbers at offset 0 (iPhone X Safari 16 regression)", () => {
    const landed = advanceWheels({ value: 0, turns: [0] }, 35592);
    expect(landed.turns).toEqual([12, 19, 15, 15, 3]);
    const expectedDigits = [2, 9, 5, 5, 3];
    for (let place = 0; place < expectedDigits.length; place += 1) {
      const target = expectedDigits[place];
      const at = landed.turns[place];
      expect(digitOffset(target, at)).toBe(0);
      for (let digit = 0; digit < 10; digit += 1) {
        if (digit !== target) expect(Math.abs(digitOffset(digit, at))).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it("handles rolling down into negative turns cleanly", () => {
    const up = advanceWheels({ value: 0, turns: [0] }, 623);
    const down = advanceWheels(up, 19);
    const expected = [9, 1, 0];
    for (let place = 0; place < expected.length; place += 1) {
      expect(digitOffset(expected[place], down.turns[place])).toBe(0);
    }
    expect(digitOffset(7, -3)).toBe(0);
    expect(digitOffset(0, -10)).toBe(0);
  });

  it("interpolates smoothly across wraparound boundaries", () => {
    expect(digitOffset(0, 9.8)).toBeCloseTo(0.2, 5);
    expect(digitOffset(9, 9.8)).toBeCloseTo(-0.8, 5);
    expect(easeRoll(0)).toBe(0);
    expect(easeRoll(1)).toBe(1);
    expect(easeRoll(0.5)).toBeGreaterThan(0.5);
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
