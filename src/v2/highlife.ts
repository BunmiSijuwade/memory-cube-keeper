/**
 * A small highlife-style groove made in the browser with the Web Audio API:
 * plucked guitar arpeggios, a walking bass, a clave and a shaker.
 * No audio files, nothing to download.
 */
type Ctx = AudioContext;

const BPM = 112;
const STEP = 60 / BPM / 4; // 16th note in seconds
// C – F – G – C, two bars each chord would be long; one bar each keeps it lively
const CHORDS = [
  { bass: 48, notes: [60, 64, 67, 72] }, // C
  { bass: 53, notes: [60, 65, 69, 72] }, // F
  { bass: 55, notes: [59, 62, 67, 71] }, // G
  { bass: 48, notes: [60, 64, 67, 76] }, // C
];
const GUITAR = [0, 2, 1, 3, 2, 1, 0, 2, 1, 3, 2, 3, 1, 2, 0, 1];
const CLAVE = new Set([0, 3, 6, 10, 12]);
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export class Highlife {
  private ctx: Ctx | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private timer = 0;
  private stopping = 0;
  private step = 0;
  private nextTime = 0;
  private level = 0.32;

  start() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate * 0.2;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    const ctx = this.ctx;
    void ctx.resume();
    window.clearTimeout(this.stopping);
    this.stopping = 0;
    this.master!.gain.cancelScheduledValues(ctx.currentTime);
    this.master!.gain.setTargetAtTime(this.level, ctx.currentTime, 0.4);
    if (this.timer) return;
    this.nextTime = ctx.currentTime + 0.1;
    this.timer = window.setInterval(() => this.schedule(), 25);
  }

  stop() {
    if (!this.ctx || !this.master) return;
    this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25);
    window.clearTimeout(this.stopping);
    this.stopping = window.setTimeout(() => {
      window.clearInterval(this.timer);
      this.timer = 0;
      this.stopping = 0;
    }, 800);
  }

  /** Lower the music while the narrator speaks. */
  duck(on: boolean) {
    if (!this.ctx || !this.master || !this.timer || this.stopping) return;
    this.master.gain.setTargetAtTime(on ? this.level * 0.45 : this.level, this.ctx.currentTime, 0.3);
  }

  close() {
    window.clearTimeout(this.stopping);
    this.stopping = 0;
    if (this.timer) window.clearInterval(this.timer);
    this.timer = 0;
    void this.ctx?.close();
    this.ctx = null;
  }

  private schedule() {
    const ctx = this.ctx;
    if (!ctx) return;
    while (this.nextTime < ctx.currentTime + 0.12) {
      this.playStep(this.step, this.nextTime);
      this.nextTime += STEP;
      this.step = (this.step + 1) % 64;
    }
  }

  private playStep(s: number, t: number) {
    const chord = CHORDS[Math.floor(s / 16)];
    const i = s % 16;
    // guitar: plucked arpeggio on every 8th, with a ghost note on some 16ths
    if (i % 2 === 0 || i === 7 || i === 15) this.pluck(hz(chord.notes[GUITAR[i]]), t, i % 2 ? 0.05 : 0.09);
    // bass: root on 1, fifth on the "and" of 2, root again on 4
    if (i === 0) this.bass(hz(chord.bass), t, 0.32);
    if (i === 6) this.bass(hz(chord.bass + 7), t, 0.2);
    if (i === 12) this.bass(hz(chord.bass + 12), t, 0.18);
    if (CLAVE.has(i) && Math.floor(s / 16) % 2 === 0) this.click(t, 2600, 0.12);
    if (CLAVE.has(i) && Math.floor(s / 16) % 2 === 1 && i !== 0) this.click(t, 2200, 0.1);
    this.shaker(t, i % 4 === 2 ? 0.05 : 0.025);
  }

  private pluck(f: number, t: number, vol: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    o.type = "triangle";
    o.frequency.value = f;
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(3200, t);
    lp.frequency.exponentialRampToValueAtTime(900, t + 0.25);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    o.connect(lp).connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + 0.4);
  }

  private bass(f: number, t: number, vol: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = f / 2;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    o.connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + 0.5);
  }

  private click(t: number, f: number, vol: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "square";
    o.frequency.value = f;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    o.connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + 0.05);
  }

  private shaker(t: number, vol: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    const hp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    src.buffer = this.noise;
    hp.type = "highpass";
    hp.frequency.value = 6000;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    src.connect(hp).connect(g).connect(this.master!);
    src.start(t);
    src.stop(t + 0.07);
  }
}

/** Street ambience: traffic rumble, crowd hiss and the odd bus horn. Generated, no files. */
export class StreetAmbience {
  private ctx: AudioContext | null = null;
  private street: GainNode | null = null;
  private horns: GainNode | null = null;
  private hornTimer = 0;
  private src: AudioBufferSourceNode | null = null;

  private ensure() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    this.ctx = ctx;
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      // brown-ish noise: low rumble of traffic and voices
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      d[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    this.street = ctx.createGain();
    this.street.gain.value = 0;
    src.connect(lp).connect(this.street).connect(ctx.destination);
    src.start();
    this.src = src;
    this.horns = ctx.createGain();
    this.horns.gain.value = 0;
    this.horns.connect(ctx.destination);
    return ctx;
  }

  setStreet(on: boolean) {
    const ctx = this.ensure();
    if (!ctx || !this.street) return;
    void ctx.resume();
    this.street.gain.setTargetAtTime(on ? 0.5 : 0, ctx.currentTime, 0.4);
  }

  setHorns(on: boolean) {
    const ctx = this.ensure();
    if (!ctx || !this.horns) return;
    void ctx.resume();
    this.horns.gain.setTargetAtTime(on ? 0.12 : 0, ctx.currentTime, 0.1);
    window.clearTimeout(this.hornTimer);
    if (!on) return;
    const loop = () => {
      this.honk();
      this.hornTimer = window.setTimeout(loop, 2500 + Math.random() * 5000);
    };
    this.hornTimer = window.setTimeout(loop, 800);
  }

  private honk() {
    const ctx = this.ctx;
    if (!ctx || !this.horns) return;
    const t = ctx.currentTime;
    const beeps = Math.random() > 0.5 ? 2 : 1;
    const base = 330 + Math.random() * 120;
    for (let b = 0; b < beeps; b++) {
      const s = t + b * 0.22;
      [base, base * 1.26].forEach((f) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "square";
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, s);
        g.gain.exponentialRampToValueAtTime(0.5, s + 0.02);
        g.gain.setValueAtTime(0.5, s + 0.14);
        g.gain.exponentialRampToValueAtTime(0.0001, s + 0.18);
        o.connect(g).connect(this.horns!);
        o.start(s);
        o.stop(s + 0.2);
      });
    }
  }

  close() {
    window.clearTimeout(this.hornTimer);
    try { this.src?.stop(); } catch { /* already stopped */ }
    void this.ctx?.close();
    this.ctx = null;
  }
}
