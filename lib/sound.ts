/** A small generative loop, so there is music without borrowing anyone's. */
const CHORDS = [
  [220, 261.63, 329.63, 392],
  [174.61, 220, 261.63, 329.63],
  [130.81, 196, 246.94, 329.63],
  [196, 246.94, 293.66, 440],
];
const STEP = 60 / 104 / 2;

export class Soundtrack {
  private context: AudioContext | null = null;
  private master!: GainNode;
  private noise!: AudioBuffer;
  private timer = 0;
  private step = 0;
  private next = 0;

  async start() {
    if (!this.context) {
      const context = new AudioContext();
      this.context = context;
      this.master = context.createGain();
      this.master.gain.value = 0;
      this.master.connect(context.destination);
      this.noise = context.createBuffer(1, context.sampleRate * 0.1, context.sampleRate);
      const samples = this.noise.getChannelData(0);
      for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
    }
    await this.context.resume();
    this.master.gain.setTargetAtTime(0.5, this.context.currentTime, 0.4);
    this.next = this.context.currentTime + 0.05;
    clearInterval(this.timer);
    this.timer = window.setInterval(() => this.schedule(), 60);
  }

  stop() {
    clearInterval(this.timer);
    if (this.context) this.master.gain.setTargetAtTime(0, this.context.currentTime, 0.12);
  }

  dispose() {
    clearInterval(this.timer);
    void this.context?.close();
    this.context = null;
  }

  private schedule() {
    const now = this.context!.currentTime;
    // Background tabs throttle timers; skip what was missed instead of cramming it in.
    if (this.next < now) this.next = now;
    while (this.next < now + 0.2) {
      this.play(this.step, this.next);
      this.step += 1;
      this.next += STEP;
    }
  }

  private play(step: number, at: number) {
    const chord = CHORDS[Math.floor(step / 16) % CHORDS.length];
    const beat = step % 8;
    if (step % 16 === 0) for (const pitch of chord) this.tone(pitch, at, STEP * 16, 0.035, "triangle", 900);
    if (beat % 4 === 0) this.kick(at);
    if (beat % 2 === 1) this.hat(at);
    if ([0, 3, 6].includes(beat)) this.tone(chord[0] / 2, at, STEP * 1.4, 0.16, "sawtooth", 320);
    if ((step * 5) % 7 < 3) this.tone(chord[(step * 3) % 4] * 2, at, STEP * 1.8, 0.03, "square", 1800);
  }

  private tone(pitch: number, at: number, length: number, level: number, type: OscillatorType, cutoff: number) {
    const context = this.context!;
    const oscillator = new OscillatorNode(context, { type, frequency: pitch });
    const filter = new BiquadFilterNode(context, { type: "lowpass", frequency: cutoff });
    const gain = new GainNode(context, { gain: 0 });
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(level, at + Math.min(0.02, length / 4));
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    oscillator.connect(filter).connect(gain).connect(this.master);
    oscillator.start(at);
    oscillator.stop(at + length);
  }

  private kick(at: number) {
    const context = this.context!;
    const oscillator = new OscillatorNode(context, { frequency: 130 });
    const gain = new GainNode(context, { gain: 0.5 });
    oscillator.frequency.setValueAtTime(130, at);
    oscillator.frequency.exponentialRampToValueAtTime(42, at + 0.14);
    gain.gain.setValueAtTime(0.5, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.28);
    oscillator.connect(gain).connect(this.master);
    oscillator.start(at);
    oscillator.stop(at + 0.3);
  }

  private hat(at: number) {
    const context = this.context!;
    const source = new AudioBufferSourceNode(context, { buffer: this.noise });
    const filter = new BiquadFilterNode(context, { type: "highpass", frequency: 7500 });
    const gain = new GainNode(context, { gain: 0.09 });
    gain.gain.setValueAtTime(0.09, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.05);
    source.connect(filter).connect(gain).connect(this.master);
    source.start(at);
  }
}
