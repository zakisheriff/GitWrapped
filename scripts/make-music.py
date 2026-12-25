"""Composes and renders the story songs from scratch. Needs numpy, scipy and ffmpeg.

    python3 scripts/make-music.py            all songs, into public/music
    python3 scripts/make-music.py night-drive
"""
import subprocess
import sys
import tempfile
from functools import lru_cache
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "public" / "music"
NAMES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
rng = np.random.default_rng(2026)


def midi(name):
    """'F#3' -> 54"""
    sharp = name.count("#") - name.count("b")
    return 12 * (int(name[-1]) + 1) + NAMES[name[0]] + sharp


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def filt(x, kind, freq, order=2):
    return sosfilt(butter(order, np.array(freq) / (SR / 2), kind, output="sos"), x, axis=0)


def env(n, attack, decay, sustain, release):
    """n samples held, plus the release."""
    a, d, r = (max(int(v * SR), 1) for v in (attack, decay, release))
    t = np.arange(n + r)
    e = np.minimum(t / a, 1) * (sustain + (1 - sustain) * np.exp(-np.maximum(t - a, 0) / d))
    e[n:] = e[n - 1] * np.exp(-np.arange(r) / (r / 5)) * np.linspace(1, 0, r)
    return e


def saw(f, n, phase=0.0):
    """Band-limited enough: the corner is rounded over one step."""
    dt = f / SR
    p = (phase + np.arange(n) * dt) % 1
    y = 2 * p - 1
    low, high = p < dt, p > 1 - dt
    a, b = p[low] / dt, (p[high] - 1) / dt
    y[low] -= a + a - a * a - 1
    y[high] -= b * b + b + b + 1
    return y


# --- Instruments. Each returns a stereo array. ---

@lru_cache(None)
def pad(note, secs, bright=1400, attack=0.5):
    e = env(int(secs * SR), attack, 4, 0.8, 0.9)
    y = np.zeros((len(e), 2))
    for i, cents in enumerate((-11, -6, -2, 3, 7, 12)):
        voice = saw(hz(note + cents / 100), len(e), (i * 0.37) % 1)
        side = 0.5 + 0.42 * (-1) ** i
        y += voice[:, None] * [side, 1 - side]
    return filt(y / 5, "low", bright) * e[:, None]


@lru_cache(None)
def keys(note, secs, bark=1.0):
    """An electric piano: two sine pairs, the upper one a short bell."""
    e = env(int(secs * SR), 0.004, 0.9, 0.12, 0.35)
    t = np.arange(len(e)) / SR
    f = hz(note)
    body = np.sin(2 * np.pi * f * t + bark * 0.9 * np.exp(-t * 3.2) * np.sin(2 * np.pi * f * t))
    tine = 0.16 * np.exp(-t * 9) * np.sin(2 * np.pi * f * 7 * t) * (f < 900)
    y = (body + tine) * e
    pan = 0.12 * np.sin(2 * np.pi * 4.3 * t)
    return np.stack([y * (0.5 + pan), y * (0.5 - pan)], 1) * 1.3


@lru_cache(None)
def pluck(note, secs, bright=3200, side=0.0):
    e = env(int(secs * SR), 0.002, 0.13, 0.05, 0.16)
    y = saw(hz(note), len(e)) + 0.7 * saw(hz(note) * 1.004, len(e), 0.4)
    dull, sharp = filt(y, "low", 700), filt(y, "low", bright)
    open_ = np.exp(-np.arange(len(e)) / (0.07 * SR))
    y = (dull * (1 - open_) + sharp * open_) * e * 0.6
    return np.stack([y * (0.5 - side / 2), y * (0.5 + side / 2)], 1)


@lru_cache(None)
def bell(note, secs):
    t = np.arange(int((secs + 1.4) * SR)) / SR
    f = hz(note)
    y = np.sin(2 * np.pi * f * t + 1.1 * np.exp(-t * 5) * np.sin(2 * np.pi * f * 3.5 * t)) * np.exp(-t * 3.4) * np.minimum(t / 0.003, 1)
    y *= np.minimum((t[-1] - t) / 0.1, 1)
    return np.stack([y, np.roll(y, 380)], 1) * 0.5


@lru_cache(None)
def lead(note, secs):
    e = env(int(secs * SR), 0.03, 0.8, 0.7, 0.2)
    t = np.arange(len(e)) / SR
    wobble = 1 + 0.0035 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(t / 0.35, 1)
    p = np.cumsum(hz(note) * wobble) / SR
    y = sum(np.sin(2 * np.pi * p * k) / k ** 1.25 for k in (1, 3, 5, 7)) + 0.3 * np.sin(2 * np.pi * p * 2)
    return (filt(y, "low", 3000) * e)[:, None] * [0.5, 0.5]


@lru_cache(None)
def bass(note, secs, grit=0.5, bright=600):
    e = env(int(secs * SR), 0.005, 0.35, 0.65, 0.05)
    t = np.arange(len(e)) / SR
    y = np.sin(2 * np.pi * hz(note) * t) + grit * filt(saw(hz(note), len(e)) + saw(hz(note) * 1.005, len(e), 0.3), "low", bright)
    return (np.tanh(y * 1.2) * e)[:, None] * [0.5, 0.5]


@lru_cache(None)
def kick(deep=48, length=0.32, click=0.5):
    t = np.arange(int(length * SR)) / SR
    y = np.sin(2 * np.pi * (deep * t + 6.2 * (1 - np.exp(-t * 28)))) * np.exp(-t * 9) * np.minimum((length - t) / 0.03, 1)
    y += click * filt(rng.normal(size=len(t)), "high", 2500) * np.exp(-t * 420) * 0.35
    return np.tanh(y * 1.5)[:, None] * [0.5, 0.5]


@lru_cache(None)
def snare(tone=190, length=0.24, air=1.0):
    t = np.arange(int(length * SR)) / SR
    y = 0.6 * np.sin(2 * np.pi * (tone * t + 1.2 * (1 - np.exp(-t * 60)))) * np.exp(-t * 26)
    noise = filt(rng.normal(size=(len(t), 2)), "band", (1300, 9000)) * np.exp(-t * 17)[:, None]
    return (y[:, None] + noise * 0.55 * air) * np.minimum((length - t) / 0.03, 1)[:, None] * 0.6


@lru_cache(None)
def clap():
    t = np.arange(int(0.26 * SR)) / SR
    e = sum(np.where(t >= s, np.exp(-(t - s) * k), 0) for s, k in ((0, 220), (0.011, 220), (0.023, 20)))
    return filt(rng.normal(size=(len(t), 2)), "band", (900, 6500)) * e[:, None] * 0.42


@lru_cache(None)
def hat(length=0.05, freq=7500):
    t = np.arange(int(length * 4 * SR)) / SR
    return filt(rng.normal(size=(len(t), 2)), "high", freq) * (np.exp(-t / length * 1.6) * np.minimum((t[-1] - t) / 0.01, 1))[:, None] * 0.3


class Song:
    def __init__(self, bpm, bars, tail=2.5):
        self.beat = 60 / bpm
        self.bars = bars
        self.n = int((bars * 4 * self.beat + tail) * SR)
        self.buses = {}
        self.kicks = []

    def add(self, bus, beat, sound, gain=1.0):
        track = self.buses.setdefault(bus, np.zeros((self.n, 2)))
        at = int(beat * self.beat * SR)
        end = min(at + len(sound), self.n)
        if 0 <= at < end:
            track[at:end] += sound[: end - at] * gain

    def kick(self, beat, sound, gain=1.0):
        self.kicks.append(beat)
        self.add("drums", beat, sound, gain)

    def duck(self, bus, depth, recover=0.24):
        """Everything steps back for the kick, which is what makes it breathe."""
        gain = np.ones(self.n)
        shape = 1 - depth * np.exp(-np.arange(int(recover * 3 * SR)) / (recover / 2.2 * SR)) * np.minimum(np.arange(int(recover * 3 * SR)) / 200, 1)
        for beat in self.kicks:
            at = int(beat * self.beat * SR)
            end = min(at + len(shape), self.n)
            gain[at:end] = np.minimum(gain[at:end], shape[: end - at])
        self.buses[bus] *= gain[:, None]

    def echo(self, bus, beats, feedback=0.4, mix=0.35):
        dry = self.buses[bus]
        wet, step = np.zeros_like(dry), int(beats * self.beat * SR)
        for i in range(1, 6):
            part = np.zeros_like(dry)
            part[step * i:] = dry[: self.n - step * i] * feedback ** (i - 1)
            wet += part[:, ::-1] if i % 2 else part
        self.buses[bus] = dry + filt(wet, "low", 3500) * mix

    def room(self, bus, secs, mix):
        t = np.arange(int(secs * SR)) / SR
        tail = filt(rng.normal(size=(len(t), 2)), "band", (250, 5500)) * np.exp(-t * 6 / secs)[:, None]
        tail /= np.sqrt((tail ** 2).sum(0))
        self.buses[bus] = self.buses[bus] + fftconvolve(self.buses[bus], tail, axes=0)[: self.n] * mix

    def sweep(self, bus, first, last, low, high):
        """Opens a filter from one beat to another by blending a dull copy into the full one."""
        dull = filt(self.buses[bus], "low", low)
        x = np.clip((np.arange(self.n) / SR / self.beat - first) / (last - first), 0, 1)[:, None]
        self.buses[bus] = dull * (1 - x) + filt(self.buses[bus], "low", high) * x

    def save(self, name, levels):
        mix = sum(self.buses[bus] * level for bus, level in levels.items())
        mix = filt(mix, "high", 28)
        mix = np.tanh(mix / np.percentile(np.abs(mix), 99.7) * 0.85)
        fade = int(1.8 * SR)
        mix[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
        with tempfile.TemporaryDirectory() as folder:
            wav = f"{folder}/song.wav"
            wavfile.write(wav, SR, (mix * 0.89 * 32767).astype(np.int16))
            OUT.mkdir(parents=True, exist_ok=True)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-af", "loudnorm=I=-15:TP=-1.5:LRA=9", "-ar", "44100", "-b:a", "128k", "-map_metadata", "-1", str(OUT / f"{name}.mp3")], check=True)


def chord(text):
    return [midi(n) for n in text.split()]


def night_drive():
    """Synthwave: a galloping bass, a big snare and a lead that takes its time."""
    s = Song(102, 24)
    chords = [chord("A3 C4 E4 G4"), chord("F3 A3 C4 E4"), chord("C4 E4 G4 B4"), chord("G3 B3 D4 F#4")]
    roots = [midi(n) for n in ("A1", "F1", "C2", "G1")]
    tune = [(0, "E5", 1.5), (1.5, "D5", 0.5), (2, "C5", 1), (3, "D5", 1), (4, "C5", 1.5), (5.5, "A4", 2), (8, "G4", 1), (9, "C5", 1), (10, "E5", 1.5), (11.5, "G5", 0.5), (12, "F#5", 1.5), (13.5, "D5", 2)]
    answer = [(0, "A5", 1.5), (1.5, "G5", 0.5), (2, "E5", 2), (4, "F5", 1.5), (5.5, "E5", 0.5), (6, "C5", 2), (8, "E5", 1.5), (9.5, "D5", 0.5), (10, "C5", 1), (11, "D5", 1), (12, "B4", 1.5), (13.5, "D5", 2)]
    for bar in range(24):
        b, c = bar * 4, chords[bar % 4]
        full = 4 <= bar < 12 or 14 <= bar < 23
        for note in c:
            s.add("pad", b, pad(note, 4 * s.beat, 1500, 0.15), 0.5)
        steps = c + [c[0] + 12, c[2] + 12]
        for i in range(16):
            s.add("arp", b + i / 4, pluck(steps[(0, 2, 3, 4, 5, 4, 3, 2)[i % 8]] + 12, 0.12, 3000, 0.5 * (-1) ** i), 0.5 if i % 4 else 0.7)
        if bar >= 2:
            for i in range(8):
                s.add("bass", b + i / 2, bass(roots[bar % 4] + (12 if i in (3, 6) else 0), 0.42 * s.beat, 0.6, 750), 1 if i % 2 == 0 else 0.8)
        if full:
            for i in range(4):
                s.kick(b + i, kick(50, 0.3), 1)
                s.add("hats", b + i + 0.5, hat(0.05), 0.7)
                s.add("hats", b + i + 0.25, hat(0.025), 0.35)
                s.add("hats", b + i + 0.75, hat(0.025), 0.35)
            for i in (1, 3):
                s.add("snare", b + i, snare(180, 0.3), 1)
        if bar in (11, 22):
            for i in range(4):
                s.add("snare", b + 3 + i / 4, snare(150 + 25 * i, 0.16), 0.6)
    for start, line in ((4, tune), (8, answer), (15.99, tune), (20, answer[:-2])):
        for at, note, length in line:
            s.add("lead", round(start) * 4 + at, lead(midi(note), length * s.beat * 0.95), 1)
    s.sweep("arp", 0, 16, 700, 6000)
    s.echo("lead", 0.75, 0.42, 0.4)
    s.echo("arp", 0.75, 0.35, 0.3)
    s.room("lead", 1.8, 0.35)
    s.room("snare", 1.1, 0.5)
    s.room("pad", 2.2, 0.4)
    s.duck("pad", 0.6)
    s.duck("bass", 0.55, 0.16)
    s.save("night-drive", {"pad": 0.4, "arp": 0.5, "bass": 0.95, "drums": 1.35, "snare": 0.8, "hats": 0.55, "lead": 0.55})


def disco_house():
    """Four on the floor, an octave-hopping bass and chopped chords."""
    s = Song(122, 32, 2)
    chords = [chord("G3 C4 E4 B4"), chord("F#3 C4 E4 A4"), chord("F#3 B3 D4 A4"), chord("G3 B3 E4 G4")]
    roots = [midi(n) for n in ("A1", "D2", "G1", "C2")]
    stabs = [0, 0.75, 1.5, 2.5, 3.25]
    walk = [(0, 0), (0.5, 12), (1.25, 0), (1.5, 12), (2, 0), (2.5, 12), (3, 7), (3.5, 12), (3.75, 10)]
    hook = [(0, "B5", 0.5), (0.75, "A5", 0.5), (1.5, "G5", 0.75), (2.5, "E5", 1.25), (4, "F#5", 0.5), (4.75, "E5", 0.5), (5.5, "D5", 0.75), (6.5, "A4", 1.25), (8, "B4", 0.5), (8.75, "D5", 0.5), (9.5, "F#5", 0.75), (10.5, "A5", 1.25), (12, "G5", 0.5), (12.75, "E5", 0.5), (13.5, "G5", 0.75), (14.5, "B5", 1.25)]
    for bar in range(32):
        b, c = bar * 4, chords[bar % 4]
        drums = bar < 15 or bar >= 18
        for at in stabs:
            for note in c:
                s.add("stabs", b + at, keys(note, 0.2, 1.6), 0.6)
                s.add("stabs", b + at, pluck(note + 12, 0.12, 2600), 0.28)
        if bar >= 4 and bar != 31:
            for at, up in walk:
                s.add("bass", b + at, bass(roots[bar % 4] + up, 0.32 * s.beat, 0.55, 900), 0.95)
        if drums:
            for i in range(4):
                s.kick(b + i, kick(47, 0.3, 0.7), 1)
                if bar >= 2:
                    s.add("hats", b + i + 0.5, hat(0.13, 6500), 0.8)
                if bar >= 8:
                    s.add("hats", b + i + 0.25, hat(0.025), 0.35)
                    s.add("hats", b + i + 0.75, hat(0.025), 0.45)
            if bar >= 4:
                s.add("clap", b + 1, clap(), 1)
                s.add("clap", b + 3, clap(), 1)
        if bar >= 8:
            for note in (c[1] + 12, c[3] + 12):
                s.add("strings", b, pad(note, 4 * s.beat, 4200, 0.25), 0.4)
        if bar == 17:
            for i in range(16):
                s.add("clap", b + i / 4, clap(), 0.2 + 0.045 * i)
    for start in (8, 12, 18, 22, 26):
        for at, note, length in hook:
            s.add("hook", start * 4 + at, bell(midi(note), length * s.beat), 0.8)
    s.sweep("stabs", 0, 32, 500, 7000)
    s.echo("hook", 0.75, 0.4, 0.35)
    s.room("hook", 1.6, 0.3)
    s.room("strings", 2, 0.4)
    s.room("clap", 0.7, 0.25)
    s.room("stabs", 0.8, 0.15)
    for bus in ("stabs", "strings"):
        s.duck(bus, 0.7, 0.26)
    s.duck("bass", 0.5, 0.14)
    s.save("disco-house", {"stabs": 0.5, "bass": 0.9, "drums": 1.45, "hats": 0.6, "clap": 0.8, "strings": 0.25, "hook": 0.55})


def liquid():
    """Drum and bass at full speed with slow, warm chords over the top."""
    s = Song(172, 48, 2.5)
    chords = [chord("E3 G3 B3 F#4"), chord("C3 G3 B3 E4"), chord("G3 B3 D4 A4"), chord("D3 A3 D4 F#4")]
    roots = [midi(n) for n in ("E1", "C2", "G1", "D2")]
    sparkle = [(0, 3), (1.5, 2), (3, 1), (4, 3), (5.5, 2), (6.5, 1)]
    song = [(0, "B4", 3), (3, "D5", 1), (4, "E5", 3.5), (8, "G5", 3), (11, "F#5", 1), (12, "E5", 3.5), (16, "D5", 3), (19, "E5", 1), (20, "B4", 3.5), (24, "A4", 3), (27, "B4", 1), (28, "D5", 3.5)]
    for part in range(24):
        b, c = part * 8, chords[part % 4]
        for note in c:
            s.add("pad", b, pad(note + 12, 8 * s.beat, 1700, 0.5), 0.5)
            s.add("keys", b, keys(note + 12, 3 * s.beat, 0.8), 0.45)
            s.add("keys", b + 3.5, keys(note + 12, 2 * s.beat, 0.8), 0.3)
        for at, voice in sparkle:
            s.add("bells", b + at, bell(c[voice] + 24, 0.4), 0.5)
        drums = 4 <= part < 12 or 14 <= part < 23
        if drums:
            for bar in (0, 4):
                s.kick(b + bar, kick(52, 0.22, 0.8), 1)
                s.kick(b + bar + 2.5, kick(52, 0.22, 0.8), 0.9)
                s.add("snare", b + bar + 1, snare(205, 0.2), 1)
                s.add("snare", b + bar + 3, snare(205, 0.2), 1)
                for ghost in (1.75, 2.25, 3.75):
                    s.add("snare", b + bar + ghost, snare(230, 0.09, 0.7), 0.16)
                for i in range(8):
                    s.add("hats", b + bar + i / 2, hat(0.04), 0.75 if i % 2 == 0 else 0.5)
                    s.add("hats", b + bar + i / 2 + 0.25, hat(0.02), 0.22)
            for at, length, up in ((0, 2.2, 0), (2.5, 1.3, 0), (4, 1.6, 12), (6, 0.9, 7), (7, 0.9, 12)):
                s.add("bass", b + at, bass(roots[part % 4] + up, length * s.beat, 0.35, 480), 1)
        elif part >= 2:
            s.add("bass", b, bass(roots[part % 4], 7.5 * s.beat, 0.15, 300), 0.6)
        if part in (3, 13):
            for i in range(8):
                s.add("snare", b + 6 + i / 4, snare(205, 0.1), 0.15 + 0.08 * i)
    for start in (4, 8, 14, 18):
        for at, note, length in song:
            s.add("lead", start * 8 + at, lead(midi(note), length * s.beat * 0.96), 0.8)
    s.sweep("pad", 0, 32, 600, 4000)
    s.echo("bells", 1.5, 0.45, 0.45)
    s.echo("lead", 1.5, 0.4, 0.35)
    s.room("bells", 2.2, 0.4)
    s.room("lead", 2.4, 0.5)
    s.room("pad", 2.4, 0.4)
    s.room("snare", 0.6, 0.2)
    s.duck("pad", 0.45, 0.18)
    s.duck("bass", 0.45, 0.1)
    s.save("liquid-dnb", {"pad": 0.42, "keys": 0.4, "bells": 0.38, "bass": 1.0, "drums": 1.3, "snare": 0.95, "hats": 0.5, "lead": 0.36})


def sunset_lofi():
    """Slow, a little late on every off-beat, with dust on the record."""
    s = Song(80, 20, 3)
    chords = [chord("F3 A3 C4 E4 G4"), chord("E3 G3 B3 D4 G4"), chord("D3 F3 A3 C4 E4"), chord("C3 G3 B3 E4 G4")]
    roots = [midi(n) for n in ("F1", "E1", "D2", "C2")]
    tune = [(0.5, "C5", 0.5), (1, "E5", 1), (2.5, "D5", 0.5), (3, "C5", 1), (4.5, "B4", 0.5), (5, "D5", 1.5), (7, "G4", 1), (8.5, "A4", 0.5), (9, "C5", 1), (10.5, "E5", 0.5), (11, "A5", 1), (12.5, "G5", 0.5), (13, "E5", 2)]
    swing = 0.09
    for bar in range(20):
        b, c = bar * 4, chords[bar % 4]
        for i, note in enumerate(c):
            s.add("keys", b + i * 0.025, keys(note, 2.2 * s.beat, 1.1), 0.7)
            s.add("keys", b + 2.5 + swing + i * 0.02, keys(note, 1.1 * s.beat, 0.9), 0.45)
        if bar >= 2:
            for at, up, length in ((0, 0, 1.4), (1.5 + swing, 0, 0.4), (2.5 + swing, 7, 0.9), (3.5 + swing, 12, 0.4)):
                s.add("bass", b + at, bass(roots[bar % 4] + up, length * s.beat, 0.12, 320), 1)
        if 2 <= bar < 9 or 10 <= bar < 19:
            for at in (0, 1.5 + swing, 2.5 + swing):
                s.kick(b + at, kick(46, 0.34, 0.15), 1 if at == 0 else 0.7)
            for at in (1.02, 3.02):
                s.add("snare", b + at, snare(170, 0.2, 0.8), 0.9)
            for i in range(4):
                s.add("hats", b + i, hat(0.03, 6000), 0.5)
                s.add("hats", b + i + 0.5 + swing, hat(0.045, 6000), 0.36)
    for start in (4, 10, 14):
        for at, note, length in tune:
            s.add("tune", start * 4 + at + (swing if at % 1 else 0), bell(midi(note), length * s.beat), 0.75)
    dust = np.zeros((s.n, 2))
    for at in rng.integers(0, s.n - 60, 420):
        dust[at:at + 40, rng.integers(0, 2)] += rng.normal(size=40) * np.exp(-np.arange(40) / 9) * rng.uniform(0.1, 0.8)
    s.buses["dust"] = filt(dust, "band", (900, 6000)) + filt(rng.normal(size=(s.n, 2)), "band", (400, 5000)) * 0.012
    t = np.arange(s.n) / SR
    drift = np.arange(s.n) + 26 * np.sin(2 * np.pi * 0.55 * t) + 7 * np.sin(2 * np.pi * 3.1 * t)
    for bus in ("keys", "tune"):
        s.buses[bus] = np.stack([np.interp(drift, np.arange(s.n), s.buses[bus][:, i]) for i in (0, 1)], 1)
    s.buses["keys"] = filt(s.buses["keys"], "low", 2400)
    s.echo("tune", 0.75, 0.4, 0.35)
    s.room("tune", 1.8, 0.4)
    s.room("keys", 1.2, 0.2)
    s.room("snare", 0.6, 0.2)
    s.duck("keys", 0.35, 0.2)
    s.save("sunset-lofi", {"keys": 0.7, "bass": 0.85, "drums": 1.05, "snare": 0.6, "hats": 0.4, "tune": 0.45, "dust": 0.35})


SONGS = {"night-drive": night_drive, "disco-house": disco_house, "liquid-dnb": liquid, "sunset-lofi": sunset_lofi}

if __name__ == "__main__":
    for name in sys.argv[1:] or SONGS:
        SONGS[name]()
        print("made", name)
