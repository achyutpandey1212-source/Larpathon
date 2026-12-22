// Hybrid Character Voice System:
// 1. Instant 0ms Web Audio formant blips tuned per character (always works!)
// 2. Spoken Indian-English lines via Web Speech API with auto BGM ducking

export type VoiceSpeaker =
  | 'ROHAN'
  | 'CHOTU'
  | 'PRIYA'
  | 'SHUKLA'
  | 'CHATURVEDI'
  | 'SENIOR'
  | 'DAD'
  | 'INVESTOR'
  | 'UPI';

interface VoiceProfile {
  blipBase: number;
  blipSpread: number;
  blipType: OscillatorType;
  pitch: number;
  rate: number;
  preferFemale?: boolean;
}

const PROFILES: Record<VoiceSpeaker, VoiceProfile> = {
  ROHAN: { blipBase: 265, blipSpread: 90, blipType: 'triangle', pitch: 1.0, rate: 1.08 },
  CHOTU: { blipBase: 410, blipSpread: 130, blipType: 'triangle', pitch: 1.28, rate: 1.18 },
  PRIYA: { blipBase: 470, blipSpread: 140, blipType: 'sine', pitch: 1.22, rate: 1.04, preferFemale: true },
  SHUKLA: { blipBase: 145, blipSpread: 65, blipType: 'sawtooth', pitch: 0.72, rate: 0.96 },
  CHATURVEDI: { blipBase: 185, blipSpread: 55, blipType: 'square', pitch: 0.8, rate: 0.92 },
  SENIOR: { blipBase: 225, blipSpread: 75, blipType: 'triangle', pitch: 0.94, rate: 1.06 },
  DAD: { blipBase: 170, blipSpread: 60, blipType: 'triangle', pitch: 0.78, rate: 0.9 },
  INVESTOR: { blipBase: 215, blipSpread: 80, blipType: 'triangle', pitch: 0.9, rate: 1.05 },
  UPI: { blipBase: 540, blipSpread: 110, blipType: 'sine', pitch: 1.12, rate: 1.12, preferFemale: true },
};

export class VoiceEngine {
  private ctx: AudioContext;
  private out: GainNode;
  private onDuck: (duck: boolean) => void;
  private enabled = true;
  private lastAmbientSpeak = 0;

  constructor(ctx: AudioContext, destination: AudioNode, onDuck: (duck: boolean) => void) {
    this.ctx = ctx;
    this.out = ctx.createGain();
    this.out.gain.value = 0.55;
    this.out.connect(destination);
    this.onDuck = onDuck;
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) this.stopSpeech();
  }

  stopSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.onDuck(false);
  }

  /** Instant Animal-Crossing/Celeste style expressive voice chirp */
  blip(speaker: VoiceSpeaker, count = 3) {
    if (!this.enabled) return;
    const p = PROFILES[speaker];
    for (let i = 0; i < count; i++) {
      const t = this.ctx.currentTime + i * 0.068;
      const freq = p.blipBase + (Math.random() - 0.35) * p.blipSpread;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = p.blipType;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * (1.06 + Math.random() * 0.14), t + 0.055);
      filter.type = 'bandpass';
      filter.frequency.value = freq * 2;
      filter.Q.value = 2.2;
      g.gain.setValueAtTime(0.0005, t);
      g.gain.exponentialRampToValueAtTime(0.16, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.06);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.out);
      osc.start(t);
      osc.stop(t + 0.075);
    }
  }

  private pickVoice(preferFemale?: boolean): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    const enIn = voices.filter((v) => v.lang.toLowerCase().includes('en-in') || v.name.toLowerCase().includes('india'));
    const pool = enIn.length ? enIn : voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
    if (!pool.length) return voices[0];

    if (preferFemale) {
      const f = pool.find((v) => /female|heera|veena|neerja|samantha|zira|aria|maya/i.test(v.name));
      if (f) return f;
    } else {
      const m = pool.find((v) => /male|ravi|prabhat|david|daniel|mark|george|rishi/i.test(v.name));
      if (m) return m;
    }
    return pool[0];
  }

  /**
   * Speaks a short character line with Indian-English voice preference + BGM ducking.
   * Priority lines (raids, crossroads, climax, ending) cancel ambient UPI lines immediately.
   */
  speak(speaker: VoiceSpeaker, text: string, priority: 'ambient' | 'high' = 'ambient') {
    if (!this.enabled) return;
    const now = performance.now();

    if (priority === 'ambient') {
      if (now - this.lastAmbientSpeak < 2600) return;
      this.lastAmbientSpeak = now;
    }

    // Always play a crisp instant character blip first for immediate tactile response
    this.blip(speaker, priority === 'high' ? 3 : 2);

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      if (priority === 'high') {
        window.speechSynthesis.cancel();
      } else if (window.speechSynthesis.speaking) {
        return;
      }

      const utter = new SpeechSynthesisUtterance(text);
      const profile = PROFILES[speaker];
      const chosen = this.pickVoice(profile.preferFemale);
      if (chosen) utter.voice = chosen;
      utter.lang = chosen?.lang || 'en-IN';
      utter.pitch = profile.pitch;
      utter.rate = profile.rate;
      utter.volume = priority === 'high' ? 0.92 : 0.72;

      utter.onstart = () => this.onDuck(true);
      utter.onend = () => this.onDuck(false);
      utter.onerror = () => this.onDuck(false);

      window.speechSynthesis.speak(utter);
    } catch {
      this.onDuck(false);
    }
  }
}
