// Unified 3-Layer Audio Manager: SFX + Adaptive BGM + Hybrid Character Voices

import { BgmEngine, type BgmScene } from './bgm.ts';
import { SfxEngine } from './sfx.ts';
import { VoiceEngine, type VoiceSpeaker } from './voices.ts';

class AudioManagerImpl {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private _sfx: SfxEngine | null = null;
  private _bgm: BgmEngine | null = null;
  private _voice: VoiceEngine | null = null;
  private _muted = false;
  private _voiceEnabled = true;
  private pendingScene: BgmScene = 'TITLE_COZY';

  private ensureInit() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this._muted ? 0 : 0.75;
    this.masterGain.connect(this.ctx.destination);

    this._sfx = new SfxEngine(this.ctx, this.masterGain);
    this._bgm = new BgmEngine(this.ctx, this.masterGain);
    this._voice = new VoiceEngine(this.ctx, this.masterGain, (duck) => {
      this._bgm?.duck(duck);
    });
    this._voice.setEnabled(!this._muted && this._voiceEnabled);
    this._bgm.setScene(this.pendingScene);
  }

  /** Call inside first user click/keydown gesture to satisfy browser autoplay rules */
  unlock() {
    this.ensureInit();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this._bgm && this.pendingScene !== 'OFF') {
      this._bgm.setScene(this.pendingScene);
    }
  }

  get muted() {
    return this._muted;
  }

  get voiceEnabled() {
    return this._voiceEnabled;
  }

  setMuted(muted: boolean) {
    this._muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.75, this.ctx.currentTime, 0.04);
    }
    if (muted) {
      this._voice?.stopSpeech();
    } else {
      this._voice?.setEnabled(this._voiceEnabled);
      this.unlock();
    }
  }

  setVoiceEnabled(enabled: boolean) {
    this._voiceEnabled = enabled;
    this._voice?.setEnabled(!this._muted && enabled);
  }

  setScene(scene: BgmScene) {
    this.pendingScene = scene;
    this._bgm?.setScene(scene);
  }

  get sfx() {
    return this._sfx;
  }

  speak(speaker: VoiceSpeaker, text: string, priority: 'ambient' | 'high' = 'ambient') {
    if (this._muted || !this._voiceEnabled) return;
    this._voice?.speak(speaker, text, priority);
  }

  blip(speaker: VoiceSpeaker, count = 3) {
    if (this._muted || !this._voiceEnabled) return;
    this._voice?.blip(speaker, count);
  }

  stopSpeech() {
    this._voice?.stopSpeech();
  }
}

export const audio = new AudioManagerImpl();
export type { BgmScene, VoiceSpeaker };
