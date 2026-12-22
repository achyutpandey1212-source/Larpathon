// Procedural Web Audio API SFX synthesizer — zero external MP3s, instant load.

export class SfxEngine {
  private ctx: AudioContext;
  private out: GainNode;
  private lastDrainTick = 0;

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;
    this.out = ctx.createGain();
    this.out.gain.value = 0.8;
    this.out.connect(destination);
  }

  private env(gainNode: GainNode, start: number, attack: number, decay: number, peak: number) {
    gainNode.gain.setValueAtTime(0.0001, start);
    gainNode.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + attack);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);
  }

  private tone(
    freq: number,
    endFreq: number | null,
    duration: number,
    type: OscillatorType,
    peak: number,
    delay = 0,
    attack = 0.008
  ) {
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + duration);
    }
    this.env(g, t, attack, duration, peak);
    osc.connect(g);
    g.connect(this.out);
    osc.start(t);
    osc.stop(t + duration + attack + 0.04);
  }

  private noise(duration: number, filterFreq: number, peak: number, delay = 0, q = 1.4) {
    const t = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, t);
    filter.Q.value = q;

    const g = this.ctx.createGain();
    this.env(g, t, 0.01, duration, peak);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.out);
    src.start(t);
    src.stop(t + duration + 0.03);
  }

  /** Soft ascending wood-pop marimba blip when stacking an item */
  pickup(stackCount: number) {
    const semitones = Math.min(stackCount, 7);
    const base = 360 * Math.pow(2, semitones / 12);
    this.tone(base, base * 1.18, 0.085, 'triangle', 0.22);
    this.tone(base * 2, base * 1.9, 0.05, 'sine', 0.07);
  }

  /** Iconic UPI Soundbox inspired crisp two-note serve chime */
  serve() {
    this.tone(587.33, 587.33, 0.14, 'sine', 0.24, 0); // D5
    this.tone(880, 880, 0.22, 'sine', 0.26, 0.075); // A5
    this.tone(1760, 1760, 0.12, 'triangle', 0.06, 0.075);
  }

  /** Bright coin grab climbing +1 semitone per rapid vacuum chain */
  cash(chainCount: number) {
    const semi = Math.min(Math.max(chainCount, 0), 12);
    const base = 784 * Math.pow(2, semi / 12); // G5 ascending
    this.tone(base, base * 1.03, 0.1, 'triangle', 0.2);
    this.tone(base * 1.5, base * 1.52, 0.13, 'sine', 0.14, 0.025);
  }

  /** Rapid subtle coin tick while streaming cash into an upgrade pad */
  coinDrain() {
    const now = this.ctx.currentTime;
    if (now - this.lastDrainTick < 0.065) return;
    this.lastDrainTick = now;
    this.tone(660 + Math.random() * 140, 520, 0.045, 'square', 0.045);
  }

  /** Celebratory warm major-9th arpeggio + sub thump when unlocking an ally or station */
  unlock() {
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66]; // Cmaj9
    notes.forEach((n, idx) => {
      this.tone(n, n * 1.005, 0.26, 'triangle', 0.2, idx * 0.055);
      this.tone(n * 2, n * 2, 0.16, 'sine', 0.06, idx * 0.055);
    });
    this.tone(130, 58, 0.28, 'sine', 0.3, 0);
    this.noise(0.18, 2600, 0.08, 0.05);
  }

  /** Muted hostel whistle/siren pulse for Warden Shukla inspections */
  raidSiren() {
    this.tone(720, 960, 0.18, 'triangle', 0.18, 0);
    this.tone(960, 680, 0.18, 'triangle', 0.18, 0.19);
    this.tone(720, 960, 0.16, 'triangle', 0.15, 0.39);
  }

  /** Relief whoosh + warm bell when easing tension with ginger tea */
  bribeEscape() {
    this.noise(0.24, 1500, 0.12, 0, 1.0);
    this.tone(523.25, 783.99, 0.18, 'sine', 0.2, 0.06);
    this.tone(1046.5, 1046.5, 0.32, 'sine', 0.18, 0.14);
  }

  /** Comical downward buzz when caught by Warden */
  raidFine() {
    this.tone(300, 160, 0.26, 'sawtooth', 0.14, 0);
    this.tone(240, 110, 0.34, 'sawtooth', 0.12, 0.14);
  }

  /** Clean futuristic biometric tick when studying */
  attendanceUp() {
    this.tone(540, 740, 0.075, 'sine', 0.16, 0);
    this.tone(880, 1080, 0.09, 'sine', 0.14, 0.065);
  }

  /** Soft double heartbeat when attendance drops below 75% */
  attendanceWarn() {
    this.tone(190, 95, 0.12, 'sine', 0.22, 0);
    this.tone(175, 85, 0.14, 'sine', 0.19, 0.18);
  }

  /** Velvet swoosh when opening an AI Crossroad Dilemma Card */
  choiceOpen() {
    this.noise(0.18, 900, 0.09, 0, 0.9);
    this.tone(440, 659.25, 0.16, 'sine', 0.16, 0.02);
    this.tone(659.25, 880, 0.2, 'triangle', 0.12, 0.09);
  }

  /** Tactile confirmation click + sparkle */
  choicePick() {
    this.tone(520, 780, 0.09, 'triangle', 0.18, 0);
    this.tone(1046.5, 1318.5, 0.16, 'sine', 0.14, 0.05);
  }

  /** Uplifting 6-note victory fanfare */
  victory() {
    const seq = [523.25, 659.25, 783.99, 1046.5, 987.77, 1318.51];
    const times = [0, 0.09, 0.18, 0.27, 0.42, 0.54];
    seq.forEach((f, i) => {
      this.tone(f, f, i === seq.length - 1 ? 0.6 : 0.22, 'triangle', 0.22, times[i]);
      this.tone(f / 2, f / 2, 0.26, 'sine', 0.12, times[i]);
    });
    this.noise(0.28, 3200, 0.07, 0.54);
  }

  /** Playful descending wah-wah-wah-waaaah trombone on Detention ending */
  detained() {
    const seq = [311.13, 293.66, 277.18, 261.63];
    seq.forEach((f, i) => {
      const end = i === 3 ? f * 0.88 : f * 0.985;
      const dur = i === 3 ? 0.55 : 0.24;
      this.tone(f, end, dur, 'sawtooth', 0.11, i * 0.28, 0.025);
    });
  }
}
