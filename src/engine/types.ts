import type { ChoiceRecord, CrossroadCard, CrossroadId, EndingId, PerkId } from '../ai/schema.ts';

export type ItemType = 'maggi' | 'labfile' | 'code';
export type StationId = 'kettle' | 'xerox' | 'coding';
export type GamePhase = 'TITLE' | 'PLAYING' | 'PAUSED' | 'CLIMAX' | 'ENDING';

export interface StationState {
  id: StationId;
  visible: boolean;
  unlocked: boolean;
  paidToward: number;
  craftProgress: number;
  unlockBounce: number;
  appearScale: number;
}

export interface Customer {
  id: number;
  slotIndex: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  want: ItemType;
  isVip: boolean;
  variant: 0 | 1 | 2;
  patience: number; // 0..1
  maxPatience: number;
  served: boolean;
  leaving: boolean;
  walkPhase: number;
  popScale: number;
}

export interface CashBundle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  value: number;
  isGold: boolean;
  magnetTo: 'none' | 'player' | 'chotu';
  speed: number;
  age: number;
}

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  kind: 'circle' | 'steam' | 'confetti' | 'heart' | 'dust';
  rot: number;
  vRot: number;
}

export interface FloatingText {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export type ChotuMode = 'IDLE' | 'TO_STATION' | 'CRAFT' | 'TO_COUNTER' | 'TO_CASH';

export interface ChotuState {
  visible: boolean;
  hired: boolean;
  paidToward: number;
  x: number;
  y: number;
  mode: ChotuMode;
  targetStation: StationId;
  carry: ItemType[];
  stackOffsets: number[];
  craftTimer: number;
  walkPhase: number;
  facingX: number;
}

export type RaidPhase = 'COOLDOWN' | 'WARNING' | 'PATROL' | 'RESOLVED';

export interface WardenRaidState {
  phase: RaidPhase;
  timer: number;
  x: number;
  y: number;
  escaped: boolean;
  smiling: boolean;
  bannerText: string;
  climaxRaidFired: boolean;
}

export interface JoystickState {
  active: boolean;
  originX: number;
  originY: number;
  curX: number;
  curY: number;
  vecX: number;
  vecY: number;
}

export interface PendingCrossroad {
  milestoneId: CrossroadId;
  card: CrossroadCard;
  source: 'gemini' | 'fallback';
  modelUsed?: string;
}

export interface RunSummary {
  endingId: EndingId;
  netWorth: number;
  cash: number;
  attendance: number;
  priyaBond: number;
  ordersServed: number;
  raidsDodged: number;
  aiLiveCount: number;
  choiceHistory: ChoiceRecord[];
  activePerks: PerkId[];
}

export interface HudSnapshot {
  phase: GamePhase;
  cash: number;
  totalEarned: number;
  act: 1 | 2 | 3 | 4 | 5;
  actTitle: string;
  actGoal: number;
  objectiveText: string;
  attendance: number;
  attendanceActive: boolean;
  priyaBond: number;
  carryCount: number;
  carryCap: number;
  chotuHired: boolean;
  xeroxUnlocked: boolean;
  codingUnlocked: boolean;
  activePerks: PerkId[];
  chaiShieldCharges: number;
  attendanceShieldSec: number;
  wardenWarningSec: number;
  wardenBanner: string;
  climaxSecLeft: number;
  muted: boolean;
  voiceEnabled: boolean;
  aiLiveCount: number;
  ordersServed: number;
  raidsDodged: number;
  pendingCrossroad: PendingCrossroad | null;
  choiceHistory: ChoiceRecord[];
  endingSummary: RunSummary | null;
  toast: { id: number; text: string; color: string } | null;
}
