import { audio } from '../audio/AudioManager.ts';
import type { StoryPrefetcher } from '../ai/prefetcher.ts';
import type {
  ChoiceRecord,
  CrossroadId,
  EndingId,
  PerkId,
  PlayerMetrics,
} from '../ai/schema.ts';
import { loadProgress, recordCompletedRun } from '../storage/progress.ts';
import {
  ACCEL,
  CASH_SCATTER,
  CHOTU_CAPACITY,
  CHOTU_SPEED,
  CHOTU_TURBO_SPEED,
  CLIMAX_DURATION_SEC,
  CORRIDOR_Y,
  FRICTION,
  JOYSTICK_DEADZONE,
  JOYSTICK_MAX_RADIUS,
  MAGNET_RADIUS_CHOTU,
  MAGNET_RADIUS_PLAYER,
  MAX_SPEED,
  MILESTONE_REVENUE,
  PAD_DRAIN_RATE,
  PADS,
  PRIYA_SPOT,
  QUEUE_SLOTS,
  RAID_PATROL_SEC,
  RAID_WARNING_SEC,
  ROOM_BOUNDS,
  STARTING_ATTENDANCE,
  STARTING_CASH,
  STARTING_PRIYA,
  STATIONS,
  WORLD_H,
  WORLD_W,
} from './constants.ts';
import { CashPool, FloatingTextPool, ParticlePool } from './pools.ts';
import {
  buildRoomCache,
  drawCarryStack,
  drawCashBundle,
  drawChotu,
  drawCustomer,
  drawFloatingTexts,
  drawParticles,
  drawPlayer,
  drawPriyaCameo,
  drawSpecialPadsAndCounter,
  drawStation,
  drawTutorialPointer,
  drawWarden,
  loadSpriteAssets,
  type SpriteAssets,
} from './sprites.ts';
import type {
  ChotuState,
  Customer,
  GamePhase,
  HudSnapshot,
  ItemType,
  JoystickState,
  PendingCrossroad,
  RunSummary,
  StationId,
  StationState,
  WardenRaidState,
} from './types.ts';

function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(ax - bx, ay - by);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

const CHAPTER_TITLES: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: 'Ch 1 · The 2 AM Kettle',
  2: 'Ch 2 · Lab-File Mafia',
  3: 'Ch 3 · 75% Attendance Rule',
  4: 'Ch 4 · Campus Empire',
  5: 'Ch 5 · Shark Tank Finale',
};

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private prefetcher: StoryPrefetcher;
  private onHud: (snap: HudSnapshot) => void;

  private assets: SpriteAssets;
  private roomCache: HTMLCanvasElement | null = null;
  private cachedDpr = 0;
  private roomBgBaked = false;
  private viewW = WORLD_W;
  private viewH = WORLD_H;
  private dpr = 1;
  private scale = 1;
  private offsetX = 0;
  private offsetY = 0;

  private rafId: number | null = null;
  private lastTs = 0;
  private time = 0;
  private hudAccum = 0;
  private dirtyHud = true;

  // Game state
  private phase: GamePhase = 'TITLE';
  private paused = false;
  private cash = STARTING_CASH;
  private totalEarned = STARTING_CASH;
  private act: 1 | 2 | 3 | 4 | 5 = 1;
  private attendance = STARTING_ATTENDANCE;
  private attendanceActive = false;
  private priyaBond = STARTING_PRIYA;
  private ordersServed = 0;
  private raidsDodged = 0;
  private aiLiveCount = 0;
  private climaxSecLeft = 0;
  private shakeMag = 0;
  private toastId = 0;
  private toast: { id: number; text: string; color: string; timer: number } | null = null;

  // Progressive visibility flags (clean step-by-step onboarding!)
  private studyVisible = false;
  private hideVisible = false;

  // Story & perks
  private triggeredCrossroads = new Set<CrossroadId>();
  private pendingCrossroad: PendingCrossroad | null = null;
  private choiceHistory: ChoiceRecord[] = [];
  private activePerks = new Set<PerkId>();
  private chaiShieldCharges = 0;
  private attendanceShieldSec = 0;
  private endingSummary: RunSummary | null = null;
  private endingPrefetched = false;
  private attWarnCooldown = 0;

  // Player
  private px = 380;
  private py = 300;
  private pvx = 0;
  private pvy = 0;
  private pFacingX = 1;
  private pWalkPhase = 0;
  private carry: ItemType[] = [];
  private stackOffsets: number[] = [0, 0, 0, 0, 0, 0, 0];
  private studyProgress = 0;
  private serveCooldown = 0;
  private chainCount = 0;
  private chainResetTimer = 0;

  // Stations & Helpers
  private stations: Record<StationId, StationState> = this.freshStations();
  private chotu: ChotuState = this.freshChotu();
  private raid: WardenRaidState = this.freshRaid();

  // Customers & Pools
  private customers: Customer[] = [];
  private nextCustomerId = 1;
  private customerSpawnTimer = 0.8;
  private cashPool = new CashPool(80);
  private particles = new ParticlePool(180);
  private floats = new FloatingTextPool(28);
  private steamTimer = 0;

  // Input
  private keys = new Set<string>();
  private joy: JoystickState = {
    active: false,
    originX: 0,
    originY: 0,
    curX: 0,
    curY: 0,
    vecX: 0,
    vecY: 0,
  };
  private pointerId: number | null = null;

  private handleKeyDown: (e: KeyboardEvent) => void;
  private handleKeyUp: (e: KeyboardEvent) => void;
  private handlePointerDown: (e: PointerEvent) => void;
  private handlePointerMove: (e: PointerEvent) => void;
  private handlePointerUp: (e: PointerEvent) => void;

  constructor(canvas: HTMLCanvasElement, prefetcher: StoryPrefetcher, onHud: (snap: HudSnapshot) => void) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.prefetcher = prefetcher;
    this.onHud = onHud;

    this.assets = loadSpriteAssets(() => {
      if (this.assets.roomBg && !this.roomBgBaked) {
        this.roomCache = buildRoomCache(this.dpr, this.assets.roomBg);
        this.cachedDpr = this.dpr;
        this.roomBgBaked = true;
      }
    });

    this.handleKeyDown = (e) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' '].includes(k)) {
        if (this.phase === 'PLAYING' || this.phase === 'CLIMAX') e.preventDefault();
        this.keys.add(k);
        audio.unlock();
      }
    };
    this.handleKeyUp = (e) => {
      this.keys.delete(e.key.toLowerCase());
    };
    this.handlePointerDown = (e) => {
      if (this.phase !== 'PLAYING' && this.phase !== 'CLIMAX') return;
      if (this.paused) return;
      audio.unlock();
      this.pointerId = e.pointerId;
      const rect = this.canvas.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      this.joy = { active: true, originX: lx, originY: ly, curX: lx, curY: ly, vecX: 0, vecY: 0 };
      this.canvas.setPointerCapture?.(e.pointerId);
    };
    this.handlePointerMove = (e) => {
      if (!this.joy.active || e.pointerId !== this.pointerId) return;
      const rect = this.canvas.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      const dx = lx - this.joy.originX;
      const dy = ly - this.joy.originY;
      const d = Math.hypot(dx, dy);
      if (d < JOYSTICK_DEADZONE) {
        this.joy.vecX = 0;
        this.joy.vecY = 0;
        this.joy.curX = lx;
        this.joy.curY = ly;
      } else {
        const clamped = Math.min(d, JOYSTICK_MAX_RADIUS);
        const nx = dx / d;
        const ny = dy / d;
        this.joy.curX = this.joy.originX + nx * clamped;
        this.joy.curY = this.joy.originY + ny * clamped;
        const strength = clamped / JOYSTICK_MAX_RADIUS;
        this.joy.vecX = nx * strength;
        this.joy.vecY = ny * strength;
      }
    };
    this.handlePointerUp = (e) => {
      if (e.pointerId !== this.pointerId) return;
      this.pointerId = null;
      this.joy.active = false;
      this.joy.vecX = 0;
      this.joy.vecY = 0;
    };
  }

  private freshStations(): Record<StationId, StationState> {
    return {
      // ONLY Electric Kettle is visible in Chapter 1 Step 1 — zero clutter!
      kettle: { id: 'kettle', visible: true, unlocked: true, paidToward: 0, craftProgress: 0, unlockBounce: 0, appearScale: 1 },
      xerox: { id: 'xerox', visible: false, unlocked: false, paidToward: 0, craftProgress: 0, unlockBounce: 0, appearScale: 0 },
      coding: { id: 'coding', visible: false, unlocked: false, paidToward: 0, craftProgress: 0, unlockBounce: 0, appearScale: 0 },
    };
  }

  private freshChotu(): ChotuState {
    return {
      visible: false,
      hired: false,
      paidToward: 0,
      x: PADS.hireChotu.x,
      y: PADS.hireChotu.y,
      mode: 'IDLE',
      targetStation: 'kettle',
      carry: [],
      stackOffsets: [0, 0, 0, 0],
      craftTimer: 0,
      walkPhase: 0,
      facingX: 1,
    };
  }

  private freshRaid(): WardenRaidState {
    return {
      phase: 'COOLDOWN',
      timer: 26,
      x: 40,
      y: CORRIDOR_Y,
      escaped: false,
      smiling: false,
      bannerText: '',
      climaxRaidFired: false,
    };
  }

  start() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);

    this.resize(this.canvas.clientWidth || WORLD_W, this.canvas.clientHeight || WORLD_H);
    this.lastTs = performance.now();
    this.emitHud(true);

    const loop = (ts: number) => {
      const rawDt = (ts - this.lastTs) / 1000;
      this.lastTs = ts;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.rafId = null;
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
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

    if (!this.roomCache || this.cachedDpr !== this.dpr || (this.assets.roomBg && !this.roomBgBaked)) {
      this.roomCache = buildRoomCache(this.dpr, this.assets.roomBg);
      this.cachedDpr = this.dpr;
      this.roomBgBaked = Boolean(this.assets.roomBg);
    }
  }

  startNewRun() {
    audio.unlock();
    audio.setScene('HUSTLE_GROOVE');
    audio.speak('ROHAN', 'Room 304 open! Make Maggi at the kettle and serve hungry hostelers!', 'high');

    this.prefetcher.reset();
    this.cashPool.reset();
    this.particles.reset();
    this.floats.reset();

    this.phase = 'PLAYING';
    this.paused = false;
    this.cash = STARTING_CASH;
    this.totalEarned = STARTING_CASH;
    this.act = 1;
    this.attendance = STARTING_ATTENDANCE;
    this.attendanceActive = false;
    this.priyaBond = STARTING_PRIYA;
    this.ordersServed = 0;
    this.raidsDodged = 0;
    this.aiLiveCount = 0;
    this.climaxSecLeft = 0;
    this.shakeMag = 0;
    this.toast = null;

    this.studyVisible = false;
    this.hideVisible = false;

    this.triggeredCrossroads.clear();
    this.pendingCrossroad = null;
    this.choiceHistory = [];
    this.activePerks.clear();
    this.chaiShieldCharges = 0;
    this.attendanceShieldSec = 0;
    this.endingSummary = null;
    this.endingPrefetched = false;
    this.attWarnCooldown = 0;

    this.px = 360;
    this.py = 300;
    this.pvx = 0;
    this.pvy = 0;
    this.carry = [];
    this.stackOffsets = [0, 0, 0, 0, 0, 0, 0];
    this.studyProgress = 0;
    this.serveCooldown = 0;
    this.chainCount = 0;
    this.chainResetTimer = 0;

    this.stations = this.freshStations();
    this.chotu = this.freshChotu();
    this.raid = this.freshRaid();
    this.customers = [];
    this.customerSpawnTimer = 0.5;
    this.spawnCustomer();

    // Immediately fire 0ms background prefetch for Crossroad X1!
    this.prefetcher.prefetchCrossroad('X1', this.getMetrics(), this.choiceHistory);
    this.pushToast('Chapter 1: Stand by the Kettle to cook Maggi!', '#F59E0B');
    this.emitHud(true);
  }

  setPaused(p: boolean) {
    this.paused = p;
    this.lastTs = performance.now();
    this.joy.active = false;
    this.joy.vecX = 0;
    this.joy.vecY = 0;
    this.keys.clear();
    this.dirtyHud = true;
    this.emitHud(true);
  }

  toggleMute() {
    audio.setMuted(!audio.muted);
    this.emitHud(true);
  }

  toggleVoice() {
    audio.setVoiceEnabled(!audio.voiceEnabled);
    this.emitHud(true);
  }

  private getMetrics(): PlayerMetrics {
    return {
      cash: Math.round(this.cash),
      totalEarned: Math.round(this.totalEarned),
      attendance: Math.round(this.attendance),
      priyaBond: Math.round(this.priyaBond),
      act: this.act,
      raidsDodged: this.raidsDodged,
      ordersServed: this.ordersServed,
    };
  }

  private getActGoal(): number {
    if (this.act === 1) return MILESTONE_REVENUE.X1;
    if (this.act === 2) return MILESTONE_REVENUE.X2;
    if (this.act === 3) return MILESTONE_REVENUE.X3;
    if (this.act === 4) return MILESTONE_REVENUE.X4;
    return MILESTONE_REVENUE.X4 + 1500;
  }

  private computeObjectiveText(): string {
    if (this.raid.phase === 'WARNING') {
      return `RAID! Run to Chai Nook (right side) · ${this.raid.timer.toFixed(1)}s!`;
    }
    if (this.phase === 'CLIMAX') {
      return `Shark Tank Rush! Serve VIPs for ${Math.ceil(this.climaxSecLeft)}s!`;
    }
    if (this.act === 1) {
      if (this.ordersServed < 3) {
        return `Step 1: Cook Maggi at Kettle & Serve (${this.ordersServed}/3)`;
      }
      if (!this.stations.xerox.unlocked) {
        return `Step 2: Stand on Xerox pad to unlock Lab-Files (₹${Math.max(0, Math.ceil(STATIONS.xerox.cost - this.stations.xerox.paidToward))})`;
      }
      return `Serve orders to reach ₹${MILESTONE_REVENUE.X1} → Story Choice 1!`;
    }
    if (this.act === 2) {
      if (!this.chotu.hired) {
        return `Hire Chotu (₹${Math.max(0, Math.ceil(PADS.hireChotu.cost - this.chotu.paidToward))}) so he helps serve automatically!`;
      }
      return `Scale Kettle & Xerox to ₹${MILESTONE_REVENUE.X2} · Watch for Shukla Ji!`;
    }
    if (this.act === 3) {
      if (this.attendance < 76) {
        return `URGENT: Attendance ${Math.round(this.attendance)}%! Step on Study Desk (left)!`;
      }
      if (!this.stations.coding.unlocked) {
        return `Unlock MERN Coding Desk (₹${Math.max(0, Math.ceil(STATIONS.coding.cost - this.stations.coding.paidToward))})!`;
      }
      return `Keep ≥75% Att & reach ₹${MILESTONE_REVENUE.X3} → Choice 3!`;
    }
    if (this.act === 4) {
      if (this.attendance < 76) {
        return `URGENT: Attendance ${Math.round(this.attendance)}%! Hit Study Desk now!`;
      }
      return `Push empire to ₹${MILESTONE_REVENUE.X4} → Angel Investor Pitch!`;
    }
    return `Keep serving orders!`;
  }

  private getCarryCap(): number {
    return this.stations.coding.unlocked || this.activePerks.has('PRIYA_COFOUNDER_2X') ? 7 : 5;
  }

  private pushToast(text: string, color = '#10B981') {
    this.toastId++;
    this.toast = { id: this.toastId, text, color, timer: 3.4 };
    this.dirtyHud = true;
  }

  applyCrossroadChoice(side: 'A' | 'B') {
    const pending = this.pendingCrossroad;
    if (!pending) return;

    audio.sfx?.choicePick();
    const chosen = side === 'A' ? pending.card.choices[0] : pending.card.choices[1];
    const unchosen = side === 'A' ? pending.card.choices[1] : pending.card.choices[0];

    if (chosen.cashDelta > 0) {
      this.cash += chosen.cashDelta;
      this.totalEarned += chosen.cashDelta;
    } else {
      this.cash = Math.max(0, this.cash + chosen.cashDelta);
    }
    this.attendance = clamp(this.attendance + chosen.attendanceDelta, 42, 100);
    this.priyaBond = clamp(this.priyaBond + chosen.priyaDelta, 0, 100);

    if (chosen.perkId !== 'NONE') {
      this.activePerks.add(chosen.perkId);
      if (chosen.perkId === 'WARDEN_CHAI_PASS') this.chaiShieldCharges += 1;
      if (chosen.perkId === 'ATTENDANCE_SHIELD') this.attendanceShieldSec = 45;
      if (chosen.perkId === 'GOLDEN_VIP_RUSH') {
        this.spawnCustomer(true);
        this.spawnCustomer(true);
      }
      if (chosen.perkId === 'PRIYA_COFOUNDER_2X') {
        for (let i = 0; i < 12; i++) {
          this.particles.spawn({
            x: PRIYA_SPOT.x + (Math.random() - 0.5) * 44,
            y: PRIYA_SPOT.y,
            vx: (Math.random() - 0.5) * 40,
            vy: -40 - Math.random() * 55,
            size: 6,
            color: '#F43F5E',
            maxLife: 1.1,
            kind: 'heart',
          });
        }
      }
    }

    this.choiceHistory.push({
      milestoneId: pending.milestoneId,
      title: pending.card.title,
      speaker: pending.card.speaker,
      chosenLabel: chosen.label,
      chosenSide: side,
      unchosenLabel: unchosen.label,
      alternateHint: pending.card.alternateHint,
      perkId: chosen.perkId,
      outcomeLine: chosen.outcomeLine,
    });

    this.pendingCrossroad = null;
    this.paused = false;
    this.lastTs = performance.now();
    this.particles.burstConfetti(this.px, this.py, 26);
    this.pushToast(chosen.outcomeLine, '#10B981');
    audio.speak(pending.card.speaker, chosen.label, 'high');

    // Step-by-step progressive unlocks at each chapter transition!
    if (pending.milestoneId === 'X1') {
      this.act = 2;
      this.chotu.visible = true;
      this.hideVisible = true;
      this.raid.phase = 'COOLDOWN';
      this.raid.timer = 20;
      this.particles.burstConfetti(PADS.hireChotu.x, PADS.hireChotu.y, 18);
      this.prefetcher.prefetchCrossroad('X2', this.getMetrics(), this.choiceHistory);
      this.pushToast('Chapter 2: Hire Chotu & watch for Shukla Ji!', '#F59E0B');
    } else if (pending.milestoneId === 'X2') {
      this.act = 3;
      this.studyVisible = true;
      this.attendanceActive = true;
      this.stations.coding.visible = true;
      this.stations.coding.appearScale = 0.2;
      this.particles.burstConfetti(STATIONS.coding.x, STATIONS.coding.y, 18);
      this.prefetcher.prefetchCrossroad('X3', this.getMetrics(), this.choiceHistory);
      audio.speak('CHATURVEDI', 'Attendance rule is live! Stay above 75 percent!', 'high');
      this.pushToast('Chapter 3: Study Desk & MERN Desk unlocked!', '#3B82F6');
    } else if (pending.milestoneId === 'X3') {
      this.act = 4;
      this.prefetcher.prefetchCrossroad('X4', this.getMetrics(), this.choiceHistory);
      this.pushToast('Chapter 4: Scale Campus Empire to ₹5,000!', '#8B5CF6');
    } else if (pending.milestoneId === 'X4') {
      this.act = 5;
      this.phase = 'CLIMAX';
      this.climaxSecLeft = CLIMAX_DURATION_SEC;
      this.raid.phase = 'COOLDOWN';
      this.raid.timer = 22;
      this.raid.climaxRaidFired = false;
      audio.setScene('CLIMAX_RUSH');
      audio.speak('INVESTOR', '45 seconds! Shark Tank Campus Finale starts now!', 'high');
      this.spawnCustomer(true);
      this.spawnCustomer(true);
      this.pushToast('CHAPTER 5: 45s SHARK TANK FINALE!', '#F59E0B');
      if (!this.endingPrefetched) {
        this.endingPrefetched = true;
        this.prefetcher.prefetchEnding(this.evaluateEndingId(), this.getMetrics(), this.choiceHistory);
      }
    }

    this.emitHud(true);
  }

  private evaluateEndingId(): EndingId {
    if (this.attendance < 75) return 'DETAINED_BY_SHUKLA';
    if (this.totalEarned >= 4500 && this.priyaBond >= 70) return 'POWER_COUPLE_UNICORN';
    if (this.totalEarned >= 4200) return 'SOLO_HOSTEL_KINGPIN';
    return 'SHARMA_JI_TOPPER';
  }

  private finishRun(forcedEnding?: EndingId) {
    const endingId = forcedEnding ?? this.evaluateEndingId();
    this.phase = 'ENDING';
    this.paused = false;
    audio.stopSpeech();
    if (endingId === 'DETAINED_BY_SHUKLA') {
      audio.sfx?.detained();
      audio.setScene('TITLE_COZY');
    } else {
      audio.sfx?.victory();
      audio.setScene('TITLE_COZY');
      this.particles.burstConfetti(WORLD_W / 2, WORLD_H / 2 - 40, 56);
    }

    this.endingSummary = {
      endingId,
      netWorth: Math.round(this.totalEarned),
      cash: Math.round(this.cash),
      attendance: Math.round(this.attendance),
      priyaBond: Math.round(this.priyaBond),
      ordersServed: this.ordersServed,
      raidsDodged: this.raidsDodged,
      aiLiveCount: this.aiLiveCount,
      choiceHistory: [...this.choiceHistory],
      activePerks: Array.from(this.activePerks),
    };

    recordCompletedRun(endingId, this.totalEarned, this.choiceHistory);
    this.emitHud(true);
  }

  private update(dt: number) {
    this.time += dt;

    // Gentle ambient kettle steam
    this.steamTimer += dt;
    if (this.steamTimer > 0.16) {
      this.steamTimer = 0;
      this.particles.spawn({
        x: STATIONS.kettle.x - 22 + (Math.random() - 0.5) * 14,
        y: STATIONS.kettle.y - 20,
        vx: (Math.random() - 0.5) * 12,
        vy: -28 - Math.random() * 18,
        size: 5 + Math.random() * 4,
        color: '#FFFFFF',
        alpha: 0.72,
        maxLife: 1.0,
        kind: 'steam',
      });
      if (this.activePerks.has('PRIYA_COFOUNDER_2X') && Math.random() < 0.35) {
        this.particles.spawn({
          x: PRIYA_SPOT.x + (Math.random() - 0.5) * 26,
          y: PRIYA_SPOT.y - 18,
          vx: (Math.random() - 0.5) * 14,
          vy: -30,
          size: 4.5,
          color: '#F43F5E',
          maxLife: 0.9,
          kind: 'heart',
        });
      }
    }

    this.updateParticlesAndFloats(dt);
    this.shakeMag = Math.max(0, this.shakeMag - dt * 26);

    if (this.toast) {
      this.toast.timer -= dt;
      if (this.toast.timer <= 0) {
        this.toast = null;
        this.dirtyHud = true;
      }
    }

    for (const id of ['kettle', 'xerox', 'coding'] as StationId[]) {
      const st = this.stations[id];
      if (st.unlockBounce > 0) st.unlockBounce = Math.max(0, st.unlockBounce - dt * 3.5);
      if (st.visible && st.appearScale < 1) st.appearScale = Math.min(1, st.appearScale + dt * 3.8);
    }

    if (this.phase === 'TITLE' || this.phase === 'ENDING' || this.paused) {
      if (this.phase === 'TITLE') {
        this.px = 390 + Math.sin(this.time * 0.7) * 55;
        this.py = 300 + Math.cos(this.time * 1.1) * 18;
        this.pWalkPhase += dt * 3.2;
      }
      this.hudAccum += dt;
      if (this.dirtyHud && this.hudAccum >= 0.083) this.emitHud();
      return;
    }

    this.updatePlayer(dt);
    this.updateStationsAndPads(dt);
    this.updateChotu(dt);
    this.updateCustomers(dt);
    this.updateCashBundles(dt);
    this.updateAttendance(dt);
    this.updateWardenRaid(dt);
    this.checkMilestones();

    if (this.phase === 'CLIMAX') {
      this.climaxSecLeft -= dt;
      if (this.climaxSecLeft <= 0) {
        this.climaxSecLeft = 0;
        this.finishRun();
        return;
      }
    }

    this.hudAccum += dt;
    if (this.dirtyHud && this.hudAccum >= 0.083) this.emitHud();
  }

  private updatePlayer(dt: number) {
    let ix = 0;
    let iy = 0;
    if (this.keys.has('w') || this.keys.has('arrowup')) iy -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) iy += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) ix -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) ix += 1;

    if (ix !== 0 || iy !== 0) {
      const len = Math.hypot(ix, iy);
      ix /= len;
      iy /= len;
    } else if (this.joy.active) {
      ix = this.joy.vecX;
      iy = this.joy.vecY;
    }

    if (Math.abs(ix) > 0.05 || Math.abs(iy) > 0.05) {
      this.pvx += ix * ACCEL * dt;
      this.pvy += iy * ACCEL * dt;
      const spd = Math.hypot(this.pvx, this.pvy);
      if (spd > MAX_SPEED) {
        this.pvx = (this.pvx / spd) * MAX_SPEED;
        this.pvy = (this.pvy / spd) * MAX_SPEED;
      }
      if (Math.abs(ix) > 0.1) this.pFacingX = Math.sign(ix);
    } else {
      const damp = Math.exp(-FRICTION * dt);
      this.pvx *= damp;
      this.pvy *= damp;
      if (Math.hypot(this.pvx, this.pvy) < 4) {
        this.pvx = 0;
        this.pvy = 0;
      }
    }

    this.px = clamp(this.px + this.pvx * dt, ROOM_BOUNDS.minX, ROOM_BOUNDS.maxX);
    this.py = clamp(this.py + this.pvy * dt, ROOM_BOUNDS.minY, ROOM_BOUNDS.maxY);

    const speedNorm = Math.hypot(this.pvx, this.pvy) / MAX_SPEED;
    if (speedNorm > 0.1) {
      this.pWalkPhase += dt * (8 + speedNorm * 6);
      if (Math.random() < dt * 10) {
        this.particles.spawn({
          x: this.px + (Math.random() - 0.5) * 10,
          y: this.py + 16,
          vx: -this.pvx * 0.08,
          vy: -8,
          size: 3.5,
          color: '#D6C4A5',
          alpha: 0.55,
          maxLife: 0.35,
          kind: 'dust',
        });
      }
    }

    const lead = clamp(-this.pvx * 0.03, -8, 8);
    for (let i = 0; i < this.stackOffsets.length; i++) {
      const target = i === 0 ? lead : this.stackOffsets[i - 1] * 1.05;
      this.stackOffsets[i] += (target - this.stackOffsets[i]) * Math.min(1, dt * 16);
    }

    if (this.chainResetTimer > 0) {
      this.chainResetTimer -= dt;
      if (this.chainResetTimer <= 0) this.chainCount = 0;
    }
    this.serveCooldown = Math.max(0, this.serveCooldown - dt);
  }

  private updateStationsAndPads(dt: number) {
    for (const id of ['kettle', 'xerox', 'coding'] as StationId[]) {
      const st = this.stations[id];
      if (!st.visible) continue;
      const cfg = STATIONS[id];
      const near = dist(this.px, this.py, cfg.padX, cfg.padY) <= cfg.padR + 18;

      if (!st.unlocked) {
        if (near && this.cash > 0) {
          const remaining = cfg.cost - st.paidToward;
          const pay = Math.min(PAD_DRAIN_RATE * dt, remaining, this.cash);
          if (pay > 0) {
            this.cash -= pay;
            st.paidToward += pay;
            this.dirtyHud = true;
            audio.sfx?.coinDrain();
            if (Math.random() < 0.4) {
              this.particles.spawn({
                x: this.px,
                y: this.py - 8,
                vx: (cfg.padX - this.px) * 5,
                vy: (cfg.padY - this.py) * 5,
                size: 4,
                color: '#10B981',
                maxLife: 0.22,
              });
            }
          }
          if (st.paidToward >= cfg.cost - 0.5) {
            st.unlocked = true;
            st.paidToward = cfg.cost;
            st.unlockBounce = 1;
            this.shakeMag = 7;
            audio.sfx?.unlock();
            this.particles.burstConfetti(cfg.x, cfg.y, 32);
            this.floats.spawn(cfg.x, cfg.y - 36, `${cfg.shortLabel.toUpperCase()} UNLOCKED!`, '#10B981', 1.25);
            this.pushToast(`${cfg.label} ready! Big margins incoming!`, '#06B6D4');
            this.emitHud(true);
          }
        }
        continue;
      }

      if (near && this.carry.length < this.getCarryCap()) {
        st.craftProgress += dt / cfg.craftSec;
        if (st.craftProgress >= 1) {
          st.craftProgress = 0;
          this.carry.push(cfg.item);
          audio.sfx?.pickup(this.carry.length);
          this.dirtyHud = true;
          this.particles.spawn({
            x: this.px,
            y: this.py - 32,
            vx: 0,
            vy: -30,
            size: 6,
            color: cfg.color,
            maxLife: 0.35,
          });
        }
      } else {
        st.craftProgress = Math.max(0, st.craftProgress - dt * 1.1);
      }
    }

    // Hire Chotu Pad (visible from Chapter 2 onward)
    if (this.chotu.visible && !this.chotu.hired) {
      const nearChotu = dist(this.px, this.py, PADS.hireChotu.x, PADS.hireChotu.y) <= PADS.hireChotu.r + 18;
      if (nearChotu && this.cash > 0) {
        const rem = PADS.hireChotu.cost - this.chotu.paidToward;
        const pay = Math.min(PAD_DRAIN_RATE * dt, rem, this.cash);
        if (pay > 0) {
          this.cash -= pay;
          this.chotu.paidToward += pay;
          this.dirtyHud = true;
          audio.sfx?.coinDrain();
        }
        if (this.chotu.paidToward >= PADS.hireChotu.cost - 0.5) {
          this.chotu.hired = true;
          this.chotu.paidToward = PADS.hireChotu.cost;
          this.shakeMag = 7;
          audio.sfx?.unlock();
          audio.speak('CHOTU', 'Bhaiya main aa gaya! Maggi ready karta hoon!', 'high');
          this.particles.burstConfetti(PADS.hireChotu.x, PADS.hireChotu.y, 34);
          this.floats.spawn(PADS.hireChotu.x, PADS.hireChotu.y - 34, 'CHOTU HIRED!', '#F59E0B', 1.3);
          this.pushToast('Chotu now auto-serves & vacuums cash!', '#F59E0B');
          this.emitHud(true);
        }
      }
    }

    // Biometric Study Pad (visible from Chapter 3 onward)
    if (this.studyVisible) {
      const nearStudy = dist(this.px, this.py, PADS.study.x, PADS.study.y) <= PADS.study.r + 18;
      if (nearStudy && this.attendance < 100) {
        this.studyProgress += dt / PADS.study.holdSec;
        if (this.studyProgress >= 1) {
          this.studyProgress = 0;
          this.attendance = Math.min(100, this.attendance + PADS.study.gain);
          audio.sfx?.attendanceUp();
          this.floats.spawn(PADS.study.x, PADS.study.y - 28, `+${PADS.study.gain}% ATT!`, '#3B82F6', 1.15);
          this.dirtyHud = true;
        }
      } else {
        this.studyProgress = Math.max(0, this.studyProgress - dt * 1.2);
      }
    }

    // Serving Counter
    const nearCounter = dist(this.px, this.py, PADS.counter.padX, PADS.counter.padY) <= PADS.counter.padR + 22;
    if (nearCounter && this.carry.length > 0 && this.serveCooldown <= 0) {
      const served = this.tryServeFromStack(this.carry);
      if (served) {
        this.serveCooldown = 0.22;
        this.dirtyHud = true;
      }
    }
  }

  private tryServeFromStack(stack: ItemType[]): boolean {
    for (let ci = 0; ci < this.customers.length; ci++) {
      const cust = this.customers[ci];
      if (cust.served || cust.leaving) continue;
      const idx = stack.lastIndexOf(cust.want);
      if (idx === -1) continue;

      stack.splice(idx, 1);
      cust.served = true;
      cust.leaving = true;
      this.ordersServed++;
      this.dirtyHud = true;

      const base =
        cust.want === 'maggi'
          ? STATIONS.kettle.price
          : cust.want === 'labfile'
            ? STATIONS.xerox.price
            : STATIONS.coding.price;
      let mult = 1;
      if (cust.isVip) mult *= 2.5;
      if (this.activePerks.has('PRIYA_COFOUNDER_2X')) mult *= 2;
      else if (this.priyaBond >= 70) mult *= 1.25;
      if (this.activePerks.has('SURGE_PRICING')) mult *= 1.4;

      const totalVal = Math.round(base * mult);
      const bundleCount = Math.min(6, Math.max(2, Math.round(totalVal / 65)));
      const perBundle = Math.max(10, Math.round(totalVal / bundleCount));

      for (let b = 0; b < bundleCount; b++) {
        const tx = CASH_SCATTER.minX + Math.random() * (CASH_SCATTER.maxX - CASH_SCATTER.minX);
        const ty = CASH_SCATTER.minY + Math.random() * (CASH_SCATTER.maxY - CASH_SCATTER.minY);
        const vx = (tx - PADS.counter.x) * 1.45 + (Math.random() - 0.5) * 40;
        const vy = (ty - PADS.counter.y) * 1.45 + (Math.random() - 0.5) * 30;
        this.cashPool.spawn(PADS.counter.x + 28, PADS.counter.y - 24, vx, vy, 180 + Math.random() * 75, perBundle, cust.isVip);
      }

      audio.sfx?.serve();
      audio.speak('UPI', `Rupees ${totalVal} received!`, 'ambient');

      const label = cust.isVip ? `VIP +₹${totalVal}!` : this.activePerks.has('SURGE_PRICING') ? `SURGE +₹${totalVal}!` : `+₹${totalVal}`;
      this.floats.spawn(cust.x, cust.y - 46, label, cust.isVip ? '#F59E0B' : '#10B981', cust.isVip ? 1.3 : 1.1);
      return true;
    }
    return false;
  }

  private updateChotu(dt: number) {
    if (!this.chotu.hired) return;
    const ch = this.chotu;
    const turbo = this.activePerks.has('CHOTU_TURBO');
    const spd = turbo ? CHOTU_TURBO_SPEED : CHOTU_SPEED;

    const moveTo = (tx: number, ty: number): boolean => {
      const dx = tx - ch.x;
      const dy = ty - ch.y;
      const d = Math.hypot(dx, dy);
      if (d < 10) return true;
      ch.x += (dx / d) * Math.min(d, spd * dt);
      ch.y += (dy / d) * Math.min(d, spd * dt);
      ch.facingX = Math.sign(dx) || 1;
      ch.walkPhase += dt * (turbo ? 14 : 9);
      if (turbo && Math.random() < dt * 14) {
        this.particles.spawn({
          x: ch.x,
          y: ch.y + 14,
          vx: 0,
          vy: -10,
          size: 3.5,
          color: '#F59E0B',
          maxLife: 0.3,
          kind: 'dust',
        });
      }
      return false;
    };

    const pickNeededStation = (): StationId => {
      const waiting = this.customers.filter((c) => !c.served && !c.leaving);
      const priority =
        waiting.find((c) => c.want === 'code' && this.stations.coding.unlocked) ??
        waiting.find((c) => c.want === 'labfile' && this.stations.xerox.unlocked) ??
        waiting.find((c) => c.want === 'maggi');
      if (priority) {
        if (priority.want === 'code') return 'coding';
        if (priority.want === 'labfile') return 'xerox';
      }
      return 'kettle';
    };

    if (ch.mode === 'IDLE') {
      const looseCash = this.cashPool.items.find(
        (b) => b.active && b.z <= 2 && dist(ch.x, ch.y, b.x, b.y) < 170
      );
      if (looseCash) {
        ch.mode = 'TO_CASH';
      } else if (ch.carry.length > 0 && this.customers.some((c) => !c.served && !c.leaving && ch.carry.includes(c.want))) {
        ch.mode = 'TO_COUNTER';
      } else if (ch.carry.length < CHOTU_CAPACITY) {
        ch.targetStation = pickNeededStation();
        ch.mode = 'TO_STATION';
      } else {
        ch.mode = 'TO_COUNTER';
      }
    } else if (ch.mode === 'TO_CASH') {
      const target = this.cashPool.items.find((b) => b.active && b.z <= 2);
      if (!target) ch.mode = 'IDLE';
      else if (moveTo(target.x, target.y)) ch.mode = 'IDLE';
    } else if (ch.mode === 'TO_STATION') {
      const st = STATIONS[ch.targetStation];
      if (!this.stations[ch.targetStation].unlocked) ch.targetStation = 'kettle';
      if (moveTo(st.padX, st.padY)) {
        ch.mode = 'CRAFT';
        ch.craftTimer = 0;
      }
    } else if (ch.mode === 'CRAFT') {
      const st = STATIONS[ch.targetStation];
      ch.craftTimer += dt / (st.craftSec * (turbo ? 0.8 : 1.15));
      if (ch.craftTimer >= 1) {
        ch.craftTimer = 0;
        ch.carry.push(st.item);
        const needed = this.customers.some((c) => !c.served && !c.leaving && c.want === st.item);
        if (ch.carry.length >= CHOTU_CAPACITY || needed) ch.mode = 'TO_COUNTER';
      }
    } else if (ch.mode === 'TO_COUNTER') {
      if (moveTo(PADS.counter.padX - 28, PADS.counter.padY)) {
        this.tryServeFromStack(ch.carry);
        ch.mode = 'IDLE';
      }
    }

    for (let i = 0; i < ch.stackOffsets.length; i++) {
      const target = i === 0 ? ch.facingX * 2 : ch.stackOffsets[i - 1];
      ch.stackOffsets[i] += (target - ch.stackOffsets[i]) * Math.min(1, dt * 14);
    }
  }

  private getUnlockedItems(): ItemType[] {
    const items: ItemType[] = ['maggi'];
    if (this.stations.xerox.unlocked) items.push('labfile');
    if (this.stations.coding.unlocked) items.push('code');
    return items;
  }

  private spawnCustomer(forceVip = false) {
    const active = this.customers.filter((c) => !c.leaving);
    if (active.length >= QUEUE_SLOTS.length) return;

    const usedSlots = new Set(active.map((c) => c.slotIndex));
    const slotIndex = QUEUE_SLOTS.findIndex((_, i) => !usedSlots.has(i));
    if (slotIndex === -1) return;

    const items = this.getUnlockedItems();
    const want = items[Math.floor(Math.random() * items.length)];
    const isVip =
      forceVip ||
      (this.phase === 'CLIMAX' && Math.random() < 0.42) ||
      (this.activePerks.has('GOLDEN_VIP_RUSH') && Math.random() < 0.35);

    const slot = QUEUE_SLOTS[slotIndex];
    const maxPat = this.phase === 'CLIMAX' ? 28 : 36;
    this.customers.push({
      id: this.nextCustomerId++,
      slotIndex,
      x: Math.random() < 0.5 ? 60 : 900,
      y: slot.y + 18,
      targetX: slot.x,
      targetY: slot.y,
      want,
      isVip,
      variant: (Math.floor(Math.random() * 3) as 0 | 1 | 2),
      patience: 1,
      maxPatience: maxPat,
      served: false,
      leaving: false,
      walkPhase: Math.random() * 6,
      popScale: 0.4,
    });
  }

  private updateCustomers(dt: number) {
    this.customerSpawnTimer -= dt;
    const spawnGap = this.phase === 'CLIMAX' ? 1.8 : this.act === 1 ? 3.8 : 2.9;
    if (this.customerSpawnTimer <= 0) {
      this.spawnCustomer();
      this.customerSpawnTimer = spawnGap;
    }

    for (let i = this.customers.length - 1; i >= 0; i--) {
      const c = this.customers[i];
      c.popScale = Math.min(1, c.popScale + dt * 5);

      if (c.leaving) {
        c.x += 220 * dt;
        if (c.x > WORLD_W + 60) this.customers.splice(i, 1);
        continue;
      }

      const dx = c.targetX - c.x;
      const dy = c.targetY - c.y;
      const d = Math.hypot(dx, dy);
      if (d > 2) {
        c.x += (dx / d) * Math.min(d, 190 * dt);
        c.y += (dy / d) * Math.min(d, 190 * dt);
      } else {
        c.patience -= dt / c.maxPatience;
        if (c.patience <= 0) {
          c.leaving = true;
          this.floats.spawn(c.x, c.y - 34, 'LEFT ANGRY!', '#EF4444', 0.95);
        }
      }
    }
  }

  private updateCashBundles(dt: number) {
    for (let i = 0; i < this.cashPool.items.length; i++) {
      const b = this.cashPool.items[i];
      if (!b.active) continue;
      b.age += dt;

      if (b.magnetTo === 'none') {
        if (b.z > 0 || b.vz > 0) {
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.vz -= 720 * dt;
          b.z += b.vz * dt;
          if (b.z <= 0) {
            b.z = 0;
            if (Math.abs(b.vz) > 55) {
              b.vz = Math.abs(b.vz) * 0.45;
              b.vx *= 0.45;
              b.vy *= 0.45;
            } else {
              b.vz = 0;
              b.vx = 0;
              b.vy = 0;
            }
          }
          b.x = clamp(b.x, ROOM_BOUNDS.minX + 10, ROOM_BOUNDS.maxX - 10);
          b.y = clamp(b.y, ROOM_BOUNDS.minY + 10, ROOM_BOUNDS.maxY - 6);
        }

        if (b.age > 0.25) {
          if (dist(this.px, this.py, b.x, b.y) <= MAGNET_RADIUS_PLAYER) {
            b.magnetTo = 'player';
          } else if (this.chotu.hired && dist(this.chotu.x, this.chotu.y, b.x, b.y) <= MAGNET_RADIUS_CHOTU) {
            b.magnetTo = 'chotu';
          }
        }
      } else {
        const tx = b.magnetTo === 'player' ? this.px : this.chotu.x;
        const ty = b.magnetTo === 'player' ? this.py : this.chotu.y;
        const dx = tx - b.x;
        const dy = ty - b.y;
        const d = Math.hypot(dx, dy);
        b.speed = Math.min(760, b.speed + 1450 * dt);
        b.x += (dx / Math.max(1, d)) * b.speed * dt;
        b.y += (dy / Math.max(1, d)) * b.speed * dt;
        b.z = Math.max(0, b.z - dt * 10);

        if (d < 22) {
          b.active = false;
          this.cash += b.value;
          this.totalEarned += b.value;
          this.dirtyHud = true;
          this.chainCount = Math.min(12, this.chainCount + 1);
          this.chainResetTimer = 0.65;
          audio.sfx?.cash(this.chainCount);
          this.particles.spawn({
            x: tx,
            y: ty - 14,
            vx: (Math.random() - 0.5) * 40,
            vy: -45,
            size: 4.5,
            color: b.isGold ? '#FBBF24' : '#10B981',
            maxLife: 0.35,
          });
        }
      }
    }
  }

  private updateAttendance(dt: number) {
    if (!this.attendanceActive) return;
    if (this.attendanceShieldSec > 0) {
      this.attendanceShieldSec = Math.max(0, this.attendanceShieldSec - dt);
    }

    let decayRate = this.phase === 'CLIMAX' ? 0.62 : this.act === 3 ? 0.34 : 0.45;
    if (this.activePerks.has('SURGE_PRICING')) decayRate *= 1.25;
    if (this.attendanceShieldSec > 0) decayRate *= 0.45;

    this.attendance = Math.max(42, this.attendance - decayRate * dt);
    this.attWarnCooldown = Math.max(0, this.attWarnCooldown - dt);

    if (this.attendance < 75 && this.attWarnCooldown <= 0) {
      this.attWarnCooldown = 9;
      audio.sfx?.attendanceWarn();
      audio.speak('CHATURVEDI', 'Attendance below 75 percent! Study desk on the left!', 'high');
      this.pushToast('Prof. Chaturvedi: Below 75%! Hit Study Desk!', '#EF4444');
    }
    this.dirtyHud = true;
  }

  private updateWardenRaid(dt: number) {
    if (!this.hideVisible) return;
    const r = this.raid;

    if (r.phase === 'COOLDOWN') {
      r.timer -= dt;
      if (this.phase === 'CLIMAX' && r.climaxRaidFired) return;
      if (r.timer <= 0) {
        r.phase = 'WARNING';
        r.timer = RAID_WARNING_SEC;
        r.escaped = false;
        r.smiling = false;
        r.x = 60;
        r.y = CORRIDOR_Y;
        r.bannerText = 'SHUKLA JI INCOMING!';
        if (this.phase === 'CLIMAX') r.climaxRaidFired = true;
        audio.setScene('RAID_TENSION');
        audio.sfx?.raidSiren();
        audio.speak('SHUKLA', 'Ae ladke! Hostel room check! Run to the Chai Nook!', 'high');
        this.dirtyHud = true;
      }
    } else if (r.phase === 'WARNING') {
      r.timer -= dt;
      const onHidePad = dist(this.px, this.py, PADS.hideChai.x, PADS.hideChai.y) <= PADS.hideChai.r + 22;
      if (onHidePad && !r.escaped) {
        r.escaped = true;
        r.smiling = true;
        this.raidsDodged++;
        this.cash += 60;
        this.totalEarned += 60;
        audio.sfx?.bribeEscape();
        audio.speak('SHUKLA', 'Wah beta! Badhiya adrak chai!', 'high');
        this.floats.spawn(PADS.hideChai.x, PADS.hideChai.y - 36, 'CHAI BRIBE +₹60!', '#10B981', 1.25);
        this.pushToast('Shukla Ji loved your Adrak Chai! +₹60 tip!', '#10B981');
      }

      if (r.timer <= 0) {
        if (!r.escaped && this.chaiShieldCharges > 0) {
          this.chaiShieldCharges--;
          r.escaped = true;
          r.smiling = true;
          this.raidsDodged++;
          this.cash += 60;
          this.totalEarned += 60;
          audio.sfx?.bribeEscape();
          this.floats.spawn(this.px, this.py - 36, 'CHAI SHIELD USED!', '#0F766E', 1.2);
          this.pushToast('Adrak Chai Pass auto-defused the raid!', '#0F766E');
        }
        r.phase = 'PATROL';
        r.timer = RAID_PATROL_SEC;
        this.dirtyHud = true;
      }
    } else if (r.phase === 'PATROL') {
      r.timer -= dt;
      const prog = 1 - r.timer / RAID_PATROL_SEC;
      r.x = 60 + prog * 840;

      if (!r.escaped && prog > 0.45) {
        r.escaped = true;
        const fine = Math.min(this.cash, 220);
        this.cash = Math.max(0, this.cash - fine);
        this.shakeMag = 10;
        audio.sfx?.raidFine();
        this.floats.spawn(this.px, this.py - 36, `RAID FINE -₹${Math.round(fine)}!`, '#EF4444', 1.3);
        this.pushToast('Busted by Shukla Ji! Kettle fine!', '#EF4444');
        this.dirtyHud = true;

        if (this.cash < 50 && this.attendance < 75) {
          this.finishRun('DETAINED_BY_SHUKLA');
          return;
        }
      }

      if (r.timer <= 0) {
        r.phase = 'COOLDOWN';
        r.timer = this.phase === 'CLIMAX' ? 99 : 28 + Math.random() * 8;
        audio.setScene(this.phase === 'CLIMAX' ? 'CLIMAX_RUSH' : 'HUSTLE_GROOVE');
        this.dirtyHud = true;
      }
    }
  }

  private checkMilestones() {
    // Progressive Step 2 reveal in Chapter 1: Xerox appears ONLY after 3 serves or ₹240!
    if (!this.stations.xerox.visible && (this.ordersServed >= 3 || this.totalEarned >= MILESTONE_REVENUE.XEROX_REVEAL)) {
      this.stations.xerox.visible = true;
      this.stations.xerox.appearScale = 0.2;
      audio.sfx?.unlock();
      this.particles.burstConfetti(STATIONS.xerox.x, STATIONS.xerox.y, 20);
      this.floats.spawn(STATIONS.xerox.x, STATIONS.xerox.y - 40, 'NEW: XEROX PRINTER!', '#06B6D4', 1.2);
      this.pushToast('Step 2 Unlocked: Stand on Xerox pad to buy it!', '#06B6D4');
      this.emitHud(true);
    }

    if (this.pendingCrossroad || this.phase === 'CLIMAX' || this.phase === 'ENDING') return;

    const trigger = (id: CrossroadId) => {
      if (this.triggeredCrossroads.has(id)) return;
      this.triggeredCrossroads.add(id);
      const result = this.prefetcher.consumeCrossroad(id);
      if (result.source === 'gemini') this.aiLiveCount++;
      this.pendingCrossroad = {
        milestoneId: id,
        card: result.card,
        source: result.source,
        modelUsed: result.modelUsed,
      };
      this.paused = true;
      audio.sfx?.choiceOpen();
      audio.speak(result.card.speaker, result.card.title, 'high');
      this.emitHud(true);
    };

    if (this.totalEarned >= MILESTONE_REVENUE.X1 && !this.triggeredCrossroads.has('X1')) {
      trigger('X1');
    } else if (this.totalEarned >= MILESTONE_REVENUE.X2 && !this.triggeredCrossroads.has('X2')) {
      trigger('X2');
    } else if (this.totalEarned >= MILESTONE_REVENUE.X3 && !this.triggeredCrossroads.has('X3')) {
      trigger('X3');
    } else if (this.totalEarned >= MILESTONE_REVENUE.X4 && !this.triggeredCrossroads.has('X4')) {
      trigger('X4');
    }
  }

  private updateParticlesAndFloats(dt: number) {
    for (let i = 0; i < this.particles.items.length; i++) {
      const p = this.particles.items[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'confetti') p.vy += 320 * dt;
      p.rot += p.vRot * dt;
    }

    for (let i = 0; i < this.floats.items.length; i++) {
      const f = this.floats.items[i];
      if (!f.active) continue;
      f.life += dt;
      if (f.life >= f.maxLife) {
        f.active = false;
        continue;
      }
      f.y += f.vy * dt;
    }
  }

  private render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    ctx.fillStyle = '#261A12';
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    const sx = this.shakeMag > 0.2 ? (Math.random() - 0.5) * this.shakeMag * 2 : 0;
    const sy = this.shakeMag > 0.2 ? (Math.random() - 0.5) * this.shakeMag * 2 : 0;
    ctx.translate(this.offsetX + sx, this.offsetY + sy);
    ctx.scale(this.scale, this.scale);

    // 1. Pre-baked illustrated Room 304 backdrop
    if (this.roomCache) ctx.drawImage(this.roomCache, 0, 0, WORLD_W, WORLD_H);

    // 2. Step-by-step visible special pads & Serving Counter
    const raidActive = this.raid.phase === 'WARNING';
    drawSpecialPadsAndCounter(
      ctx,
      this.studyVisible,
      this.studyProgress,
      this.chotu.visible,
      this.chotu.hired,
      this.chotu.paidToward,
      this.hideVisible,
      raidActive,
      this.time,
      this.attendance,
      this.chaiShieldCharges
    );

    // 3. Step-by-step visible stations
    for (const id of ['kettle', 'xerox', 'coding'] as StationId[]) {
      const cfg = STATIONS[id];
      const near = dist(this.px, this.py, cfg.padX, cfg.padY) <= cfg.padR + 18;
      drawStation(ctx, this.stations[id], this.time, near);
    }

    // 4. Priya Co-Founder cameo
    drawPriyaCameo(ctx, this.assets, PRIYA_SPOT.x, PRIYA_SPOT.y, this.priyaBond, this.activePerks.has('PRIYA_COFOUNDER_2X'), this.time);

    // 5. Cash bundles on floor
    for (let i = 0; i < this.cashPool.items.length; i++) {
      if (this.cashPool.items[i].active) drawCashBundle(ctx, this.cashPool.items[i], this.time);
    }

    // 6. Chotu Helper + Rohan Player
    drawChotu(ctx, this.assets, this.chotu, this.activePerks.has('CHOTU_TURBO'), this.time);
    const hiding = raidActive && dist(this.px, this.py, PADS.hideChai.x, PADS.hideChai.y) <= PADS.hideChai.r + 22;
    const speedNorm = Math.min(1, Math.hypot(this.pvx, this.pvy) / MAX_SPEED);
    drawPlayer(ctx, this.assets, this.px, this.py, this.pWalkPhase, speedNorm, this.pFacingX, hiding, this.activePerks.has('PRIYA_COFOUNDER_2X'));
    drawCarryStack(ctx, this.carry, this.px, this.py, this.stackOffsets, this.pWalkPhase);

    // 7. Corridor Customers & Warden Shukla Ji
    for (const c of this.customers) drawCustomer(ctx, this.assets, c, this.time);
    drawWarden(ctx, this.assets, this.raid, this.time);

    // 8. Clear single-focus bouncing pointer!
    if (this.phase === 'PLAYING' || this.phase === 'CLIMAX') {
      if (raidActive && !this.raid.escaped) {
        drawTutorialPointer(ctx, PADS.hideChai.x, PADS.hideChai.y, 'HIDE / CHAI BRIBE!', this.time);
      } else if (this.ordersServed < 2) {
        if (this.carry.length === 0) {
          drawTutorialPointer(ctx, STATIONS.kettle.padX, STATIONS.kettle.padY, '1. COOK MAGGI', this.time);
        } else {
          drawTutorialPointer(ctx, PADS.counter.padX, PADS.counter.padY, '2. SERVE ORDER', this.time);
        }
      } else if (this.stations.xerox.visible && !this.stations.xerox.unlocked && this.cash >= 160) {
        drawTutorialPointer(ctx, STATIONS.xerox.padX, STATIONS.xerox.padY, 'UNLOCK XEROX', this.time);
      } else if (this.chotu.visible && !this.chotu.hired && this.cash >= PADS.hireChotu.cost) {
        drawTutorialPointer(ctx, PADS.hireChotu.x, PADS.hireChotu.y, 'HIRE CHOTU', this.time);
      } else if (this.studyVisible && this.attendance < 76) {
        drawTutorialPointer(ctx, PADS.study.x, PADS.study.y, 'BOOST ATTENDANCE!', this.time);
      }
    }

    // 9. VFX & Floating Texts
    drawParticles(ctx, this.particles.items);
    drawFloatingTexts(ctx, this.floats.items);

    ctx.restore();

    // 10. Floating Virtual Joystick
    if (this.joy.active) {
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.fillStyle = 'rgba(255, 251, 242, 0.25)';
      ctx.strokeStyle = 'rgba(255, 251, 242, 0.72)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.joy.originX, this.joy.originY, JOYSTICK_MAX_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(245, 158, 11, 0.9)';
      ctx.strokeStyle = '#3D2B1F';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(this.joy.curX, this.joy.curY, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  private emitHud(force = false) {
    if (!force && !this.dirtyHud) return;
    this.hudAccum = 0;
    this.dirtyHud = false;

    this.onHud({
      phase: this.phase,
      cash: Math.round(this.cash),
      totalEarned: Math.round(this.totalEarned),
      act: this.act,
      actTitle: CHAPTER_TITLES[this.act],
      actGoal: this.getActGoal(),
      objectiveText: this.computeObjectiveText(),
      attendance: Math.round(this.attendance),
      attendanceActive: this.attendanceActive,
      priyaBond: Math.round(this.priyaBond),
      carryCount: this.carry.length,
      carryCap: this.getCarryCap(),
      chotuHired: this.chotu.hired,
      xeroxUnlocked: this.stations.xerox.unlocked,
      codingUnlocked: this.stations.coding.unlocked,
      activePerks: Array.from(this.activePerks),
      chaiShieldCharges: this.chaiShieldCharges,
      attendanceShieldSec: Math.ceil(this.attendanceShieldSec),
      wardenWarningSec: this.raid.phase === 'WARNING' ? Math.max(0, Number(this.raid.timer.toFixed(1))) : 0,
      wardenBanner: this.raid.phase === 'WARNING' ? this.raid.bannerText : '',
      climaxSecLeft: this.phase === 'CLIMAX' ? Math.ceil(this.climaxSecLeft) : 0,
      muted: audio.muted,
      voiceEnabled: audio.voiceEnabled,
      aiLiveCount: this.aiLiveCount,
      ordersServed: this.ordersServed,
      raidsDodged: this.raidsDodged,
      pendingCrossroad: this.pendingCrossroad,
      choiceHistory: [...this.choiceHistory],
      endingSummary: this.endingSummary,
      toast: this.toast ? { id: this.toast.id, text: this.toast.text, color: this.toast.color } : null,
    });
  }
}

export function getUnlockedEndingCount(): number {
  return loadProgress().unlockedEndings.length;
}
