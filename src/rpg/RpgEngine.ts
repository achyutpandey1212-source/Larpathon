import { audio } from '../audio/AudioManager.ts';
import type { StoryPrefetcher } from '../ai/prefetcher.ts';
import type { ChoiceRecord, EndingId, EndingVerdict, PlayerMetrics } from '../ai/schema.ts';
import { recordCompletedRun } from '../storage/progress.ts';
import { isSolidTile, MAP_COLS, MAP_ROWS, MAPS, TILE_SIZE } from './maps.ts';
import { drawGbaCharacter } from './pixelSprites.ts';
import { SHOWDOWNS } from './showdowns.ts';
import {
  CHAPTER_PRESETS,
  getNpcDialogue,
  getObjectDialogue,
  PAPA_CHETAK_CALL,
  PROLOGUE_INTRO,
  QUEST_OBJECTIVES,
  type ChapterPreset,
} from './storyScript.ts';
import { getMapCanvas } from './tileRenderer.ts';
import type {
  DialogueChoice,
  DialogueSequence,
  Direction,
  InventoryItem,
  MapId,
  RpgHudSnapshot,
  ShowdownDef,
  StoryAction,
  StoryFlags,
} from './types.ts';

const WORLD_W = MAP_COLS * TILE_SIZE; // 960
const WORLD_H = MAP_ROWS * TILE_SIZE; // 624
const MOVE_SPEED = 175;
const FEE_GOAL = 48000;

function freshFlags(): StoryFlags {
  return {
    fixedPriyaFree: false,
    teamedWithPriya: false,
    savedBunty: false,
    lateNightLabRomance: false,
    shuklaRespect: false,
    honestViva: false,
    cluesFound: [],
    forgaveChotu: false,
    toldPapaTruth: false,
    priyaCofounder: false,
    redeemedKabir: false,
    kettleConfiscated: false,
    kettleReturned: false,
  };
}

export class RpgEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private prefetcher: StoryPrefetcher;
  private onHud: (snap: RpgHudSnapshot) => void;

  private rafId: number | null = null;
  private lastTs = 0;
  private time = 0;
  private dpr = 1;
  private viewW = WORLD_W;
  private viewH = WORLD_H;
  private scale = 1;
  private offsetX = 0;
  private offsetY = 0;

  // Transition fade
  private fadeAlpha = 0;
  private fadePhase: 'none' | 'out' | 'in' = 'none';
  private pendingWarp: { map: MapId; tx: number; ty: number; dir: Direction } | null = null;

  // Game state
  private mode: RpgHudSnapshot['mode'] = 'TITLE';
  private mapId: MapId = 'ROOM_304';
  private px = 9 * TILE_SIZE + TILE_SIZE / 2;
  private py = 5 * TILE_SIZE + TILE_SIZE / 2;
  private dir: Direction = 'down';
  private walkAnim = 0;
  private isMoving = false;
  private warpCooldown = 0;

  private questStep = 0;
  private feeFund = 100;
  private attendance = 82;
  private priyaBond = 20;
  private chotuTrust = 40;
  private items: Record<InventoryItem, number> = {
    cutting_chai: 2,
    hot_samosa: 1,
    papas_blessing: 0,
  };
  private flags: StoryFlags = freshFlags();
  private choiceHistory: ChoiceRecord[] = [];

  private activeDialogue: DialogueSequence | null = null;
  private activeShowdown: ShowdownDef | null = null;
  private activeHustle: { rewardScale: number; label: string } | null = null;
  private endingId: EndingId | null = null;
  private endingVerdict: EndingVerdict | null = null;
  private endingSource: 'gemini' | 'fallback' = 'fallback';
  private endingPrefetched = false;

  private toastId = 0;
  private toast: { id: number; text: string; color: string; timer: number } | null = null;
  private aiNote: string | null = null;

  // Input
  private keys = new Set<string>();
  private dpadDir: Direction | null = null;
  private handleKeyDown: (e: KeyboardEvent) => void;
  private handleKeyUp: (e: KeyboardEvent) => void;
  private handleClick: (e: PointerEvent) => void;

  // Atmospheric particles (rain / stars)
  private drops = Array.from({ length: 55 }, () => ({
    x: Math.random() * WORLD_W,
    y: Math.random() * WORLD_H,
    spd: 240 + Math.random() * 140,
  }));

  constructor(canvas: HTMLCanvasElement, prefetcher: StoryPrefetcher, onHud: (snap: RpgHudSnapshot) => void) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.prefetcher = prefetcher;
    this.onHud = onHud;

    this.handleKeyDown = (e) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' '].includes(k)) {
        if (this.mode === 'PLAYING') e.preventDefault();
      }
      if (this.mode === 'PLAYING' && (k === ' ' || k === 'e' || k === 'enter')) {
        e.preventDefault();
        audio.unlock();
        this.tryInteract();
        return;
      }
      this.keys.add(k);
    };
    this.handleKeyUp = (e) => {
      this.keys.delete(e.key.toLowerCase());
    };
    this.handleClick = (e) => {
      if (this.mode !== 'PLAYING') return;
      audio.unlock();
      const rect = this.canvas.getBoundingClientRect();
      const wx = (e.clientX - rect.left - this.offsetX) / this.scale;
      const wy = (e.clientY - rect.top - this.offsetY) / this.scale;

      // Check direct click on nearby NPC/object
      const hit = this.findEntityAt(wx, wy, 48);
      if (hit && Math.hypot(hit.x - this.px, hit.y - this.py) < 120) {
        this.tryInteractEntity(hit.kind, hit.id);
      } else if (Math.hypot(wx - this.px, wy - this.py) < 70) {
        this.tryInteract();
      }
    };
  }

  start() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    this.canvas.addEventListener('pointerdown', this.handleClick);
    this.resize(this.canvas.clientWidth || WORLD_W, this.canvas.clientHeight || WORLD_H);
    this.lastTs = performance.now();
    this.emitHud();

    const loop = (ts: number) => {
      const dt = Math.min(Math.max((ts - this.lastTs) / 1000, 0.001), 0.05);
      this.lastTs = ts;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    this.canvas.removeEventListener('pointerdown', this.handleClick);
  }

  resize(width: number, height: number) {
    if (width <= 0 || height <= 0) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.viewW = width;
    this.viewH = height;
    this.canvas.width = Math.floor(width * this.dpr);
    this.canvas.height = Math.floor(height * this.dpr);
    this.scale = Math.min(width / WORLD_W, height / WORLD_H);
    this.offsetX = (width - WORLD_W * this.scale) / 2;
    this.offsetY = (height - WORLD_H * this.scale) / 2;
  }

  setDpad(dir: Direction | null) {
    this.dpadDir = dir;
  }

  toggleMute() {
    audio.setMuted(!audio.muted);
    this.emitHud();
  }

  toggleVoice() {
    audio.setVoiceEnabled(!audio.voiceEnabled);
    this.emitHud();
  }

  private getMetrics(): PlayerMetrics {
    const meta = QUEST_OBJECTIVES[this.questStep] ?? QUEST_OBJECTIVES[0];
    return {
      cash: Math.round(this.feeFund),
      totalEarned: Math.round(this.feeFund),
      attendance: Math.round(this.attendance),
      priyaBond: Math.round(this.priyaBond),
      act: meta.chapter,
      raidsDodged: this.flags.shuklaRespect ? 1 : 0,
      ordersServed: this.questStep,
    };
  }

  private updateSceneBgm() {
    if (this.mode === 'SHOWDOWN') {
      audio.setScene(this.activeShowdown?.id === 'VIKRAM_PITCH' ? 'CLIMAX_RUSH' : 'RAID_TENSION');
      return;
    }
    if (this.mapId === 'AUDITORIUM') {
      audio.setScene('CLIMAX_RUSH');
    } else if (this.mapId === 'ROOM_304' || this.mapId === 'TERRACE') {
      audio.setScene('TITLE_COZY');
    } else {
      audio.setScene('HUSTLE_GROOVE');
    }
  }

  startChapter(presetId?: string) {
    audio.unlock();
    this.prefetcher.reset();
    this.keys.clear();
    this.dpadDir = null;

    const preset: ChapterPreset =
      CHAPTER_PRESETS.find((p) => p.id === presetId) ?? CHAPTER_PRESETS[0];

    this.mapId = preset.map;
    this.px = preset.tx * TILE_SIZE + TILE_SIZE / 2;
    this.py = preset.ty * TILE_SIZE + TILE_SIZE / 2;
    this.dir = preset.dir ?? 'up';
    this.questStep = preset.questStep;
    this.feeFund = preset.feeFund;
    this.attendance = preset.attendance;
    this.priyaBond = preset.priyaBond;
    this.chotuTrust = preset.chotuTrust;
    this.items = { cutting_chai: 2, hot_samosa: 1, papas_blessing: preset.flags?.toldPapaTruth ? 1 : 0 };
    this.flags = { ...freshFlags(), ...(preset.flags ?? {}), cluesFound: [...(preset.flags?.cluesFound ?? [])] };
    this.choiceHistory = [];
    this.activeShowdown = null;
    this.activeHustle = null;
    this.endingId = null;
    this.endingVerdict = null;
    this.endingPrefetched = false;
    this.aiNote = null;

    this.prefetcher.prefetchWhatsappNote(this.getMetrics(), this.choiceHistory);

    if (preset.id === 'PRO') {
      this.openDialogue(PROLOGUE_INTRO);
    } else {
      this.mode = 'PLAYING';
      this.activeDialogue = null;
      this.pushToast(`Moved to ${preset.label}. Follow the map marker.`, '#F59E0B');
    }

    this.updateSceneBgm();
    this.emitHud();
  }

  private pushToast(text: string, color = '#10B981') {
    this.toastId++;
    this.toast = { id: this.toastId, text, color, timer: 3.4 };
    this.emitHud();
  }

  private openDialogue(seq: DialogueSequence) {
    this.activeDialogue = seq;
    this.mode = 'DIALOGUE';
    this.keys.clear();
    this.dpadDir = null;
    audio.sfx?.choiceOpen();
    this.emitHud();
  }

  finishDialogue() {
    const seq = this.activeDialogue;
    this.activeDialogue = null;
    this.mode = 'PLAYING';
    if (seq?.onComplete) {
      this.runAction(seq.onComplete);
    } else {
      this.updateSceneBgm();
      this.emitHud();
    }
  }

  pickDialogueChoice(choice: DialogueChoice) {
    audio.sfx?.choicePick();

    if (choice.effects) {
      if (choice.effects.feeDelta) this.feeFund = Math.max(0, this.feeFund + choice.effects.feeDelta);
      if (choice.effects.attendanceDelta) this.attendance = Math.max(40, Math.min(100, this.attendance + choice.effects.attendanceDelta));
      if (choice.effects.priyaDelta) this.priyaBond = Math.max(0, Math.min(100, this.priyaBond + choice.effects.priyaDelta));
      if (choice.effects.chotuTrustDelta) this.chotuTrust = Math.max(0, Math.min(100, this.chotuTrust + choice.effects.chotuTrustDelta));
      if (choice.effects.addItem) this.items[choice.effects.addItem] = (this.items[choice.effects.addItem] ?? 0) + 1;
      if (choice.effects.setFlags) {
        this.flags = { ...this.flags, ...choice.effects.setFlags };
      }
    }

    this.choiceHistory.push({
      choiceId: choice.choiceId,
      title: this.activeDialogue?.title ?? choice.choiceId,
      chosenLabel: choice.label,
      chosenSide: choice.side,
      unchosenLabel: choice.unchosenLabel,
      alternateHint: choice.alternateHint,
      outcomeLine: choice.outcomeLine,
    });

    this.pushToast(choice.outcomeLine, '#10B981');
    this.prefetcher.prefetchWhatsappNote(this.getMetrics(), this.choiceHistory);

    if (choice.followUp && choice.followUp.length > 0) {
      this.openDialogue({
        id: `${choice.choiceId}_followup`,
        lines: choice.followUp,
        onComplete: choice.afterAction,
      });
    } else {
      this.activeDialogue = null;
      this.mode = 'PLAYING';
      if (choice.afterAction) this.runAction(choice.afterAction);
      else this.emitHud();
    }
  }

  private runAction(action: StoryAction) {
    if (action.type === 'ADVANCE_QUEST') {
      this.questStep = Math.max(this.questStep, action.to);
      // Trigger incoming call from Kanpur immediately after confronting Aman
      if (this.questStep === 13) {
        this.openDialogue(PAPA_CHETAK_CALL);
        return;
      }
      if (this.questStep === 16) {
        this.questStep = 17;
      }
      if (this.questStep >= 17 && !this.endingPrefetched) {
        this.endingPrefetched = true;
        this.prefetcher.prefetchEnding(this.evaluateEnding(true), this.getMetrics(), this.choiceHistory);
      }
      this.emitHud();
      return;
    }

    if (action.type === 'WARP') {
      if (this.questStep === 8) this.questStep = 9;
      this.startWarp(action.map, action.tx, action.ty, action.dir ?? 'up');
      return;
    }

    if (action.type === 'START_SHOWDOWN') {
      const def = SHOWDOWNS[action.id];
      this.activeShowdown = def;
      this.mode = 'SHOWDOWN';
      this.updateSceneBgm();
      this.emitHud();
      return;
    }

    if (action.type === 'OPEN_HUSTLE') {
      this.activeHustle = {
        rewardScale: action.rewardScale ?? 1,
        label: action.label ?? 'Room 304 · Night Shift',
      };
      this.mode = 'HUSTLE';
      this.emitHud();
      return;
    }

    if (action.type === 'OPEN_SHOP') {
      this.mode = 'SHOP';
      this.emitHud();
      return;
    }

    if (action.type === 'STUDY_BOOST') {
      this.attendance = Math.min(100, this.attendance + 8);
      audio.sfx?.attendanceUp();
      this.pushToast('+8% Attendance — notes updated.', '#3B82F6');
      this.emitHud();
      return;
    }

    if (action.type === 'FINISH_GAME') {
      this.finishGame(action.forcedEnding);
    }
  }

  completeHustle(earned: number) {
    this.feeFund += earned;
    this.activeHustle = null;
    this.mode = 'PLAYING';
    audio.sfx?.unlock();
    this.pushToast(`+₹${earned.toLocaleString('en-IN')} added to your tuition fund.`, '#10B981');

    if (this.questStep === 0) {
      this.questStep = 1;
      this.openDialogue({
        id: 'prologue_done',
        lines: [
          { speaker: 'ROHAN', text: `₹${this.feeFund.toLocaleString('en-IN')} in the account. It’s a start — forty-eight thousand is still a long way off.` },
          { speaker: 'SYSTEM', text: 'Next morning. Voices rise outside in the Campus Quad. Head south through the hostel corridor.' },
        ],
      });
    } else if (this.questStep === 3) {
      this.questStep = 4;
      this.openDialogue({
        id: 'ch1_done',
        lines: [
          { speaker: 'CHOTU', text: 'Half of first year keeps asking for lab manual printouts too, Rohan bhaiya. We should talk about it tomorrow.' },
        ],
      });
    } else {
      this.emitHud();
    }
  }

  buyItem(item: 'cutting_chai' | 'hot_samosa') {
    const cost = item === 'cutting_chai' ? 150 : 300;
    if (this.feeFund < cost) {
      this.pushToast('Not enough in your fee fund.', '#EF4444');
      return;
    }
    this.feeFund -= cost;
    this.items[item] = (this.items[item] ?? 0) + 1;
    audio.sfx?.cash(4);
    this.pushToast(`Picked up ${item === 'cutting_chai' ? 'Cutting Chai' : 'Hot Samosa'}.`, '#10B981');
    this.emitHud();
  }

  consumeItem(item: InventoryItem) {
    if ((this.items[item] ?? 0) > 0) {
      this.items[item] -= 1;
      this.emitHud();
    }
  }

  closeShop() {
    this.mode = 'PLAYING';
    this.emitHud();
  }

  completeShowdown(won: boolean, triggeredFlag?: keyof StoryFlags) {
    const sd = this.activeShowdown;
    this.activeShowdown = null;
    if (!sd) {
      this.mode = 'PLAYING';
      this.emitHud();
      return;
    }

    if (triggeredFlag) {
      this.flags = { ...this.flags, [triggeredFlag]: true };
    }

    if (!won) {
      if (sd.id === 'VIKRAM_PITCH') {
        this.finishGame(this.flags.honestViva && this.attendance >= 75 ? 'CHATURVEDI_SCHOLAR' : 'NAME_STRUCK_OFF');
        return;
      }
      this.mode = 'PLAYING';
      this.updateSceneBgm();
      this.pushToast(sd.loseLine, '#EF4444');
      this.emitHud();
      return;
    }

    // Victory rewards
    this.feeFund += sd.rewardFee;
    if (sd.rewardAttendance) this.attendance = Math.min(100, this.attendance + sd.rewardAttendance);
    if (sd.rewardPriya) this.priyaBond = Math.min(100, this.priyaBond + sd.rewardPriya);
    audio.sfx?.victory();

    if (sd.id === 'GOLU_RAGGING') {
      this.questStep = 2;
    } else if (sd.id === 'SHUKLA_RAID') {
      this.flags.kettleConfiscated = true;
      this.questStep = 6;
    } else if (sd.id === 'CHATURVEDI_VIVA') {
      this.questStep = 10;
    } else if (sd.id === 'KABIR_CODE') {
      this.questStep = 15;
    } else if (sd.id === 'VIKRAM_PITCH') {
      this.finishGame(this.evaluateEnding(true));
      return;
    }

    this.updateSceneBgm();
    this.openDialogue({
      id: `${sd.id}_win`,
      lines: sd.winLines,
      onComplete: sd.id === 'KABIR_CODE' ? { type: 'WARP', map: 'CANTEEN', tx: 12, ty: 6, dir: 'right' } : undefined,
    });
  }

  private evaluateEnding(wonPitch: boolean): EndingId {
    // Hidden True Ending: Block B, 1996
    if (
      this.flags.savedBunty &&
      this.flags.forgaveChotu &&
      this.flags.toldPapaTruth &&
      this.flags.redeemedKabir
    ) {
      return 'HOSTEL_FAMILY_SECRET';
    }
    if (this.attendance < 75 && !wonPitch) return 'NAME_STRUCK_OFF';
    if (!wonPitch) {
      return this.flags.honestViva && this.attendance >= 75 ? 'CHATURVEDI_SCHOLAR' : 'NAME_STRUCK_OFF';
    }
    if (this.flags.priyaCofounder && this.flags.teamedWithPriya) return 'POWER_COUPLE_UNICORN';
    if (this.flags.teamedWithPriya && !this.flags.priyaCofounder) return 'BITTERSWEET_FOUNDER';
    if (!this.flags.teamedWithPriya || !this.flags.forgaveChotu) return 'SOLO_HOSTEL_KINGPIN';
    return 'POWER_COUPLE_UNICORN';
  }

  private finishGame(forcedEnding?: EndingId) {
    const eid = forcedEnding ?? this.evaluateEnding(true);
    const consumed = this.prefetcher.consumeEnding(eid);
    this.endingId = eid;
    this.endingVerdict = consumed.verdict;
    this.endingSource = consumed.source;
    this.mode = 'ENDING';
    audio.setScene('TITLE_COZY');
    if (eid === 'NAME_STRUCK_OFF') audio.sfx?.detained();
    else audio.sfx?.victory();
    audio.speak('DAD', consumed.verdict.dadMessage, 'high');
    recordCompletedRun(eid, this.feeFund, this.choiceHistory);
    this.emitHud();
  }

  private startWarp(toMap: MapId, toTx: number, toTy: number, toDir: Direction) {
    this.fadePhase = 'out';
    this.pendingWarp = { map: toMap, tx: toTx, ty: toTy, dir: toDir };
    this.warpCooldown = 0.6;
  }

  private findEntityAt(wx: number, wy: number, range = 36): { kind: 'npc' | 'obj'; id: string; x: number; y: number } | null {
    const map = MAPS[this.mapId];
    for (const n of map.npcs) {
      if (n.visible && !n.visible(this.questStep, this.flags)) continue;
      const nx = n.tx * TILE_SIZE + TILE_SIZE / 2;
      const ny = n.ty * TILE_SIZE + TILE_SIZE / 2;
      if (Math.hypot(wx - nx, wy - ny) <= range) {
        return { kind: 'npc', id: n.id, x: nx, y: ny };
      }
    }
    for (const o of map.objects) {
      const ox = o.tx * TILE_SIZE + TILE_SIZE / 2;
      const oy = o.ty * TILE_SIZE + TILE_SIZE / 2;
      if (Math.hypot(wx - ox, wy - oy) <= range) {
        return { kind: 'obj', id: o.id, x: ox, y: oy };
      }
    }
    return null;
  }

  private getFacingTarget(): { kind: 'npc' | 'obj'; id: string; label: string } | null {
    const dx = this.dir === 'left' ? -1 : this.dir === 'right' ? 1 : 0;
    const dy = this.dir === 'up' ? -1 : this.dir === 'down' ? 1 : 0;
    const hit = this.findEntityAt(this.px + dx * 44, this.py + dy * 44, 42);
    if (!hit) return null;
    const map = MAPS[this.mapId];
    if (hit.kind === 'npc') {
      const npc = map.npcs.find((n) => n.id === hit.id);
      return { kind: 'npc', id: hit.id, label: `Talk to ${npc?.label ?? 'NPC'}` };
    }
    const obj = map.objects.find((o) => o.id === hit.id);
    return { kind: 'obj', id: hit.id, label: obj?.label ?? 'Inspect' };
  }

  tryInteract() {
    if (this.mode !== 'PLAYING') return;
    const target = this.getFacingTarget();
    if (target) {
      this.tryInteractEntity(target.kind, target.id);
    }
  }

  private tryInteractEntity(kind: 'npc' | 'obj', id: string) {
    if (kind === 'npc') {
      if (this.questStep === 11) {
        if (id === 'bahadur_gate' && !this.flags.cluesFound.includes('bahadur')) {
          this.flags.cluesFound.push('bahadur');
        } else if (id === 'didi_quad' && !this.flags.cluesFound.includes('didi')) {
          this.flags.cluesFound.push('didi');
        } else if (id === 'ramesh_canteen' && !this.flags.cluesFound.includes('ramesh')) {
          this.flags.cluesFound.push('ramesh');
        }
      }
      if (!this.aiNote) this.aiNote = this.prefetcher.consumeWhatsappNote();
      const seq = getNpcDialogue(id, this.questStep, this.flags, this.aiNote);
      if (seq) this.openDialogue(seq);
    } else {
      const seq = getObjectDialogue(id, this.questStep, this.flags);
      if (seq) this.openDialogue(seq);
    }
  }

  private isWalkable(nx: number, ny: number): boolean {
    const map = MAPS[this.mapId];
    const pad = 12;
    const corners = [
      [nx - pad, ny - 6],
      [nx + pad, ny - 6],
      [nx - pad, ny + 8],
      [nx + pad, ny + 8],
    ];
    for (const [cx, cy] of corners) {
      const tx = Math.floor(cx / TILE_SIZE);
      const ty = Math.floor(cy / TILE_SIZE);
      if (tx < 0 || tx >= MAP_COLS || ty < 0 || ty >= MAP_ROWS) return false;
      const ch = map.tiles[ty]?.[tx] ?? 'X';
      if (isSolidTile(ch)) return false;
    }

    // Collide gently with visible NPCs
    for (const n of map.npcs) {
      if (n.visible && !n.visible(this.questStep, this.flags)) continue;
      const vx = n.tx * TILE_SIZE + TILE_SIZE / 2;
      const vy = n.ty * TILE_SIZE + TILE_SIZE / 2;
      if (Math.hypot(nx - vx, ny - vy) < 28) return false;
    }
    return true;
  }

  private update(dt: number) {
    this.time += dt;

    // Fade transition
    if (this.fadePhase === 'out') {
      this.fadeAlpha = Math.min(1, this.fadeAlpha + dt * 4.5);
      if (this.fadeAlpha >= 1 && this.pendingWarp) {
        this.mapId = this.pendingWarp.map;
        this.px = this.pendingWarp.tx * TILE_SIZE + TILE_SIZE / 2;
        this.py = this.pendingWarp.ty * TILE_SIZE + TILE_SIZE / 2;
        this.dir = this.pendingWarp.dir;
        this.pendingWarp = null;
        this.fadePhase = 'in';
        if (this.mapId === 'ROOM_304' && this.questStep === 17 && !this.flags.kettleReturned) {
          this.flags.kettleReturned = true;
        }
        this.updateSceneBgm();
        this.emitHud();
      }
      return;
    } else if (this.fadePhase === 'in') {
      this.fadeAlpha = Math.max(0, this.fadeAlpha - dt * 4.5);
      if (this.fadeAlpha <= 0) this.fadePhase = 'none';
    }

    if (this.toast) {
      this.toast.timer -= dt;
      if (this.toast.timer <= 0) {
        this.toast = null;
        this.emitHud();
      }
    }

    if (this.mapId === 'CANTEEN' && this.questStep >= 15 && this.questStep <= 16) {
      for (const d of this.drops) {
        d.y += d.spd * dt;
        d.x -= 45 * dt;
        if (d.y > WORLD_H) {
          d.y = -10;
          d.x = Math.random() * (WORLD_W + 140);
        }
      }
    }

    if (this.mode !== 'PLAYING') return;

    this.warpCooldown = Math.max(0, this.warpCooldown - dt);

    let mx = 0;
    let my = 0;
    if (this.keys.has('w') || this.keys.has('arrowup') || this.dpadDir === 'up') my -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown') || this.dpadDir === 'down') my += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft') || this.dpadDir === 'left') mx -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright') || this.dpadDir === 'right') mx += 1;

    if (mx !== 0 || my !== 0) {
      this.isMoving = true;
      if (Math.abs(mx) > Math.abs(my)) this.dir = mx < 0 ? 'left' : 'right';
      else this.dir = my < 0 ? 'up' : 'down';

      const len = Math.hypot(mx, my);
      const stepX = (mx / len) * MOVE_SPEED * dt;
      const stepY = (my / len) * MOVE_SPEED * dt;

      if (this.isWalkable(this.px + stepX, this.py)) this.px += stepX;
      if (this.isWalkable(this.px, this.py + stepY)) this.py += stepY;
      this.walkAnim += dt * 9;

      // Check doorway warps
      if (this.warpCooldown <= 0) {
        const tx = Math.floor(this.px / TILE_SIZE);
        const ty = Math.floor(this.py / TILE_SIZE);
        const warp = MAPS[this.mapId].warps.find((w) => w.tx === tx && w.ty === ty);
        if (warp) {
          this.startWarp(warp.toMap, warp.toTx, warp.toTy, warp.toDir);
        }
      }
    } else {
      this.isMoving = false;
      this.walkAnim = 0;
    }

    // Emit when interact prompt changes
    this.emitHud();
  }

  private render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    ctx.fillStyle = '#140F17';
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    ctx.translate(this.offsetX, this.offsetY);
    ctx.scale(this.scale, this.scale);

    const map = MAPS[this.mapId];
    ctx.drawImage(getMapCanvas(map), 0, 0);

    // Draw object quest markers
    for (const o of map.objects) {
      const m = o.questMarker?.(this.questStep, this.flags);
      if (!m) continue;
      const ox = o.tx * TILE_SIZE + TILE_SIZE / 2;
      const oy = o.ty * TILE_SIZE - 6 + Math.sin(this.time * 7) * 4;
      ctx.fillStyle = '#F59E0B';
      ctx.strokeStyle = '#241711';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(ox - 13, oy - 13, 26, 22, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF';
      ctx.font = '900 13px "Fredoka", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(m, ox, oy + 3);
    }

    // Depth-sorted character rendering (true Pokémon Emerald layering!)
    const drawList: { y: number; draw: () => void }[] = [];

    const walkFrame = this.isMoving ? ((Math.floor(this.walkAnim) % 2 === 0 ? 1 : 2) as 1 | 2) : (0 as const);
    drawList.push({
      y: this.py,
      draw: () => drawGbaCharacter(ctx, 'ROHAN', this.px, this.py, this.dir, walkFrame, null, undefined, this.time),
    });

    for (const n of map.npcs) {
      if (n.visible && !n.visible(this.questStep, this.flags)) continue;
      const nx = n.tx * TILE_SIZE + TILE_SIZE / 2;
      const ny = n.ty * TILE_SIZE + TILE_SIZE / 2;
      const marker = n.questMarker?.(this.questStep, this.flags) ?? null;
      drawList.push({
        y: ny,
        draw: () => drawGbaCharacter(ctx, n.character, nx, ny, n.dir, 0, marker, n.label, this.time),
      });
    }

    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) item.draw();

    // Atmospheric overlays (Terrace stars, Monsoon rain in Ch 4, Auditorium spotlights!)
    if (this.mapId === 'TERRACE') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      for (let i = 0; i < 24; i++) {
        const sx = (i * 97) % WORLD_W;
        const sy = (i * 53) % 90;
        const tw = 1.5 + Math.sin(this.time * 4 + i) * 1.1;
        ctx.fillRect(sx, sy, tw, tw);
      }
    }

    if (this.mapId === 'CANTEEN' && this.questStep >= 15 && this.questStep <= 16) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.strokeStyle = 'rgba(191, 219, 254, 0.55)';
      ctx.lineWidth = 1.6;
      for (const d of this.drops) {
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 6, d.y + 18);
        ctx.stroke();
      }
    }

    if (this.mapId === 'AUDITORIUM') {
      const beam = ctx.createRadialGradient(WORLD_W / 2, 160, 20, WORLD_W / 2, 190, 240);
      beam.addColorStop(0, 'rgba(254, 240, 138, 0.24)');
      beam.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    }

    if (this.fadeAlpha > 0) {
      ctx.fillStyle = `rgba(12, 8, 6, ${this.fadeAlpha})`;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    }

    ctx.restore();
  }

  private lastHudKey = '';
  private emitHud() {
    const meta = QUEST_OBJECTIVES[this.questStep] ?? QUEST_OBJECTIVES[0];
    const prompt = this.mode === 'PLAYING' ? this.getFacingTarget()?.label ?? null : null;
    const key = `${this.mode}|${this.mapId}|${this.questStep}|${this.feeFund}|${this.attendance}|${this.priyaBond}|${this.chotuTrust}|${this.flags.cluesFound.length}|${prompt}|${this.toast?.id ?? 0}|${audio.muted}|${audio.voiceEnabled}|${this.activeDialogue?.id ?? ''}|${this.activeShowdown?.id ?? ''}|${this.endingId ?? ''}`;
    if (key === this.lastHudKey) return;
    this.lastHudKey = key;

    this.onHud({
      mode: this.mode,
      chapter: meta.chapter,
      chapterTitle: meta.title,
      day: meta.day,
      mapId: this.mapId,
      mapName: MAPS[this.mapId].name,
      questStep: this.questStep,
      questText: meta.text,
      feeFund: Math.round(this.feeFund),
      feeGoal: FEE_GOAL,
      attendance: Math.round(this.attendance),
      priyaBond: Math.round(this.priyaBond),
      chotuTrust: Math.round(this.chotuTrust),
      cluesCount: this.flags.cluesFound.length,
      items: { ...this.items },
      flags: { ...this.flags, cluesFound: [...this.flags.cluesFound] },
      choiceHistory: [...this.choiceHistory],
      activeDialogue: this.activeDialogue,
      activeShowdown: this.activeShowdown,
      activeHustle: this.activeHustle,
      endingId: this.endingId,
      endingVerdict: this.endingVerdict,
      endingSource: this.endingSource,
      muted: audio.muted,
      voiceEnabled: audio.voiceEnabled,
      toast: this.toast ? { id: this.toast.id, text: this.toast.text, color: this.toast.color } : null,
      interactPrompt: prompt,
      aiNote: this.aiNote,
    });
  }
}
