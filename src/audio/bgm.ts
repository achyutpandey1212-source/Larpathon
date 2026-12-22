// Adaptive 4-scene procedural Web Audio BGM sequencer with smooth auto-ducking.

export type BgmScene = 'TITLE_COZY' | 'HUSTLE_GROOVE' | 'RAID_TENSION' | 'CLIMAX_RUSH' | 'OFF';

interface SceneConfig {
  bpm: number;
  bassNotes: number[];
  leadNotes: number[];
  chordNotes: number[][];
  kickPattern: number[];
  hatPattern: number[];
  leadPattern: number[];
  masterLevel: number;
}

const SCENES: Record<Exclude<BgmScene, 'OFF'>, SceneConfig> = {
  // 94 BPM warm Indian-pentatonic lo-fi hostel night vibe
  TITLE_COZY: {
    bpm: 94,
    bassNotes: [146.83, 146.83, 164.81, 130.81], // D3, E3, C3
    leadNotes: [587.33, 659.25, 783.99, 880, 659.25, 587.33, 523.25, 440],
    chordNotes: [
      [293.66, 349.23, 440, 523.25], // Dm7
      [261.63, 329.63, 392, 493.88], // Cmaj7
      [220, 261.63, 329.63, 392], // Am7
      [233.08, 293.66, 349.23, 440], // Bbmaj7
    ],
    kickPattern: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    hatPattern: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0],
    leadPattern: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0],
    masterLevel: 0.22,
  },
  // 114 BPM upbeat funky bass + tabla-inspired groove for Acts 1-3 hustle
  HUSTLE_GROOVE: {
    bpm: 114,
    bassNotes: [196, 196, 220, 164.81], // G3, A3, E3
    leadNotes: [392, 440, 493.88, 587.33, 659.25, 587.33, 493.88, 440],
    chordNotes: [
      [392, 493.88, 587.33],
      [329.63, 392, 493.88],
      [261.63, 329.63, 392],
      [293.66, 369.99, 440],
    ],
    kickPattern: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    hatPattern: [1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0],
    leadPattern: [1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0],
    masterLevel: 0.25,
  },
  // 134 BPM comedic stealth pizzicato + suspense ticks for Warden Shukla Ji raids
  RAID_TENSION: {
    bpm: 134,
    bassNotes: [146.83, 155.56, 146.83, 138.59], // D3, Eb3 chromatic tiptoe!
    leadNotes: [587.33, 622.25, 587.33, 554.37, 523.25, 587.33, 622.25, 440],
    chordNotes: [
      [293.66, 349.23, 415.3],
      [293.66, 349.23, 440],
      [261.63, 311.13, 392],
      [277.18, 329.63, 415.3],
    ],
    kickPattern: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0],
    hatPattern: [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    leadPattern: [1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0],
    masterLevel: 0.26,
  },
  // 140 BPM driving synth arpeggio rush for Act 4 Shark Tank Campus climax
  CLIMAX_RUSH: {
    bpm: 140,
    bassNotes: [130.81, 146.83, 164.81, 196], // C3, D3, E3, G3 climb!
    leadNotes: [523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 880],
    chordNotes: [
      [261.63, 329.63, 392, 523.25],
      [293.66, 349.23, 440, 587.33],
      [329.63, 392, 493.88, 659.25],
      [392, 493.88, 587.33, 783.99],
    ],
    kickPattern: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1],
    hatPattern: [0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1],
    leadPattern: [1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0],
    masterLevel: 0.26,
  },
};

export class BgmEngine {
  private ctx: AudioContext;
  private out: GainNode;
  private scene: BgmScene = 'OFF';
  private timerId: number | null = null;
  private step = 0;
  private nextNoteTime = 0;
  private ducked = false;

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;
    this.out = ctx.createGain();
    this.out.gain.value = 0.0001;
    this.out.connect(destination);
  }

  setScene(scene: BgmScene) {
    if (this.scene === scene) return;
    this.scene = scene;

    if (scene === 'OFF') {
      this.stopLoop();
      this.rampGain(0.0001, 0.25);
      return;
    }

    const cfg = SCENES[scene];
    const target = this.ducked ? cfg.masterLevel * 0.34 : cfg.masterLevel;
    this.rampGain(target, 0.35);

    if (this.timerId === null) {
      this.step = 0;
      this.nextNoteTime = this.ctx.currentTime + 0.05;
      this.timerId = window.setInterval(() => this.scheduler(), 45);
    }
  }

  duck(active: boolean) {
    this.ducked = active;
    if (this.scene === 'OFF') return;
    const cfg = SCENES[this.scene];
    const target = active ? cfg.masterLevel * 0.34 : cfg.masterLevel;
    this.rampGain(target, active ? 0.08 : 0.32);
  }

  private rampGain(target: number, duration: number) {
    const now = this.ctx.currentTime;
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setValueAtTime(Math.max(0.0001, this.out.gain.value), now);
    this.out.gain.exponentialRampToValueAtTime(Math.max(0.0001, target), now + duration);
  }

  private stopLoop() {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private scheduler() {
    if (this.scene === 'OFF' || this.ctx.state !== 'running') return;
    const cfg = SCENES[this.scene];
    const sixteenth = 60 / cfg.bpm / 4;

    if (this.nextNoteTime < this.ctx.currentTime - 0.2) {
      this.nextNoteTime = this.ctx.currentTime + 0.04;
    }

    while (this.nextNoteTime < this.ctx.currentTime + 0.14) {
      this.scheduleStep(this.step, this.nextNoteTime, sixteenth, cfg);
      this.nextNoteTime += sixteenth;
      this.step = (this.step + 1) % 64;
    }
  }

  private scheduleStep(step: number, t: number, sixteenth: number, cfg: SceneConfig) {
    const beatInBar = step % 16;
    const barIdx = Math.floor(step / 16) % 4;

    // Kick / tabla low thump
    if (cfg.kickPattern[beatInBar]) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      const pitch = this.scene === 'HUSTLE_GROOVE' ? 132 : 112;
      osc.frequency.setValueAtTime(pitch, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.11);
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(0.32, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(g);
      g.connect(this.out);
      osc.start(t);
      osc.stop(t + 0.16);
    }

    // Crisp rim/hat tick
    if (cfg.hatPattern[beatInBar]) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const f = this.scene === 'HUSTLE_GROOVE' ? (beatInBar % 4 === 2 ? 680 : 1920) : 2400;
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.03);
      g.gain.setValueAtTime(0.0005, t);
      g.gain.exponentialRampToValueAtTime(0.055, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.04);
      osc.connect(g);
      g.connect(this.out);
      osc.start(t);
      osc.stop(t + 0.05);
    }

    // Warm chord pad on beat 1 of each bar
    if (beatInBar === 0) {
      const chord = cfg.chordNotes[barIdx];
      chord.forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = this.scene === 'TITLE_COZY' ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        filter.type = 'lowpass';
        filter.frequency.value = this.scene === 'TITLE_COZY' ? 950 : 1400;
        const dur = sixteenth * 15;
        g.gain.setValueAtTime(0.0005, t);
        g.gain.exponentialRampToValueAtTime(0.055, t + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
        osc.connect(filter);
        filter.connect(g);
        g.connect(this.out);
        osc.start(t);
        osc.stop(t + dur + 0.05);
      });
    }

    // Funky / pizzicato bass line
    if (beatInBar % 4 === 0 || (this.scene === 'CLIMAX_RUSH' && beatInBar % 2 === 0)) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = this.scene === 'RAID_TENSION' ? 'triangle' : 'sawtooth';
      const note = cfg.bassNotes[barIdx] * (beatInBar === 12 ? 1.122 : 1);
      osc.frequency.setValueAtTime(note, t);
      filter.type = 'lowpass';
      filter.frequency.value = this.scene === 'TITLE_COZY' ? 360 : 580;
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(0.16, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + sixteenth * 2.4);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.out);
      osc.start(t);
      osc.stop(t + sixteenth * 2.6);
    }

    // Playful marimba / arpeggio melody
    if (cfg.leadPattern[beatInBar]) {
      const idx = (beatInBar + barIdx * 2) % cfg.leadNotes.length;
      const freq = cfg.leadNotes[idx];
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = this.scene === 'CLIMAX_RUSH' ? 'square' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0005, t);
      g.gain.exponentialRampToValueAtTime(this.scene === 'CLIMAX_RUSH' ? 0.05 : 0.085, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0005, t + sixteenth * 1.9);
      osc.connect(g);
      g.connect(this.out);
      osc.start(t);
      osc.stop(t + sixteenth * 2.1);
    }
  }

  dispose() {
    this.stopLoop();
  }
}
