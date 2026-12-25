/** Story soundtrack player for the original songs that scripts/make-music.py composes. */

export type Track = {
  readonly id: "night-drive" | "disco-house" | "liquid-dnb" | "sunset-lofi";
  readonly label: string;
  readonly src: string;
};

export const TRACKS: readonly Track[] = [
  { id: "night-drive", label: "Night Drive", src: "/music/night-drive.mp3" },
  { id: "disco-house", label: "Disco House", src: "/music/disco-house.mp3" },
  { id: "liquid-dnb", label: "Liquid DnB", src: "/music/liquid-dnb.mp3" },
  { id: "sunset-lofi", label: "Sunset Lofi", src: "/music/sunset-lofi.mp3" },
];

/** Cycles Off -> every song in order -> Off. */
export function nextTrackIndex(current: number | null): number | null {
  if (current === null) return 0;
  return current + 1 < TRACKS.length ? current + 1 : null;
}

const TARGET_VOLUME = 0.82;

export class Soundtrack {
  private audio: HTMLAudioElement | null = null;
  private ramp = 0;
  private activeSrc = "";
  private canFade = true;

  private ensureAudio(): HTMLAudioElement {
    if (!this.audio) {
      const audio = new Audio();
      audio.loop = true;
      audio.preload = "none";
      audio.setAttribute("playsinline", "");
      (audio as HTMLAudioElement & { playsInline?: boolean }).playsInline = true;
      // iOS Safari keeps volume read-only at 1.0; probe once so fades never delay pausing.
      try {
        audio.volume = 0.5;
        this.canFade = Math.abs(audio.volume - 0.5) < 0.05;
        audio.volume = this.canFade ? 0 : 1;
      } catch {
        this.canFade = false;
      }
      this.audio = audio;
    }
    return this.audio;
  }

  play(track: Track) {
    cancelAnimationFrame(this.ramp);
    const audio = this.ensureAudio();
    if (this.activeSrc !== track.src) {
      this.activeSrc = track.src;
      audio.src = track.src;
      audio.currentTime = 0;
    }
    if (this.canFade) audio.volume = 0;
    try {
      const result = audio.play();
      if (result && typeof result.catch === "function") void result.catch(() => {});
    } catch {
      // Ignore autoplay errors when invoked outside a gesture.
    }
    if (this.canFade) this.fadeTo(TARGET_VOLUME, 360);
  }

  stop() {
    cancelAnimationFrame(this.ramp);
    const audio = this.audio;
    if (!audio) return;
    if (!this.canFade) {
      audio.pause();
      return;
    }
    this.fadeTo(0, 220, () => {
      audio.pause();
    });
  }

  dispose() {
    cancelAnimationFrame(this.ramp);
    if (!this.audio) return;
    this.audio.pause();
    this.audio.removeAttribute("src");
    this.audio.load();
    this.audio = null;
    this.activeSrc = "";
  }

  private fadeTo(target: number, durationMs: number, done?: () => void) {
    const audio = this.audio;
    if (!audio) return;
    const from = audio.volume;
    const started = performance.now();
    const step = (now: number) => {
      if (!this.audio) return;
      const t = Math.min(Math.max((now - started) / durationMs, 0), 1);
      audio.volume = from + (target - from) * t;
      if (t < 1) this.ramp = requestAnimationFrame(step);
      else done?.();
    };
    this.ramp = requestAnimationFrame(step);
  }
}
