import type { ChoiceId, ChoiceRecord, EndingId, EndingVerdict } from '../ai/schema.ts';

export type MapId =
  | 'ROOM_304'
  | 'HOSTEL_CORRIDOR'
  | 'TERRACE'
  | 'CAMPUS_QUAD'
  | 'CANTEEN'
  | 'ECE_LAB'
  | 'AUDITORIUM';

export type Direction = 'down' | 'up' | 'left' | 'right';

export type CharacterId =
  | 'ROHAN'
  | 'PRIYA'
  | 'CHOTU'
  | 'KABIR'
  | 'SHUKLA'
  | 'CHATURVEDI'
  | 'BUNTY'
  | 'DAD'
  | 'INVESTOR'
  | 'RAMESH'
  | 'MEERA'
  | 'BAHADUR'
  | 'GOLU'
  | 'DIDI'
  | 'SYSTEM';

export type InventoryItem = 'cutting_chai' | 'hot_samosa' | 'papas_blessing';

export type ShowdownId = 'GOLU_RAGGING' | 'SHUKLA_RAID' | 'CHATURVEDI_VIVA' | 'KABIR_CODE' | 'VIKRAM_PITCH';

export type MoveKind = 'JUGAAD' | 'TECH' | 'HEART' | 'BLUFF';

export interface StoryFlags {
  fixedPriyaFree: boolean;
  teamedWithPriya: boolean;
  savedBunty: boolean;
  lateNightLabRomance: boolean;
  shuklaRespect: boolean;
  honestViva: boolean;
  cluesFound: string[];
  forgaveChotu: boolean;
  toldPapaTruth: boolean;
  priyaCofounder: boolean;
  redeemedKabir: boolean;
  kettleConfiscated: boolean;
  kettleReturned: boolean;
}

export interface DialogueLine {
  speaker: CharacterId;
  text: string;
  emotion?: '!' | '?' | '❤' | '💧' | '★';
}

export interface DialogueChoice {
  label: string;
  sublabel: string;
  choiceId: ChoiceId;
  side: 'A' | 'B';
  unchosenLabel: string;
  alternateHint: string;
  outcomeLine: string;
  effects?: {
    feeDelta?: number;
    attendanceDelta?: number;
    priyaDelta?: number;
    chotuTrustDelta?: number;
    addItem?: InventoryItem;
    setFlags?: Partial<StoryFlags>;
  };
  followUp?: DialogueLine[];
  afterAction?: StoryAction;
}

export type StoryAction =
  | { type: 'START_SHOWDOWN'; id: ShowdownId }
  | { type: 'OPEN_HUSTLE'; rewardScale?: number; label?: string }
  | { type: 'OPEN_SHOP' }
  | { type: 'STUDY_BOOST' }
  | { type: 'WARP'; map: MapId; tx: number; ty: number; dir?: Direction }
  | { type: 'ADVANCE_QUEST'; to: number }
  | { type: 'FINISH_GAME'; forcedEnding?: EndingId }
  | { type: 'PREFETCH_ENDING' }
  | { type: 'SET_DAY'; day: number; chapter: 0 | 1 | 2 | 3 | 4 | 5 };

export interface DialogueSequence {
  id: string;
  title?: string;
  lines: DialogueLine[];
  choices?: {
    prompt?: string;
    options: [DialogueChoice, DialogueChoice];
  };
  onComplete?: StoryAction;
}

export interface ShowdownMove {
  id: string;
  name: string;
  kind: MoveKind;
  power: number;
  accuracy: number;
  flavor: string;
  effectiveness?: 'SUPER' | 'NORMAL' | 'WEAK' | 'BACKFIRE';
  selfHeal?: number;
  flagBonus?: keyof StoryFlags;
  flagText?: string;
  specialTag?: string;
}

export interface ShowdownEnemyMove {
  name: string;
  damage: number;
  line: string;
}

export interface ShowdownDef {
  id: ShowdownId;
  title: string;
  subtitle: string;
  opponent: CharacterId;
  opponentHp: number;
  opponentColor: string;
  bgGradient: string;
  introLine: string;
  winLines: DialogueLine[];
  loseLine: string;
  moves: (flags: StoryFlags) => ShowdownMove[];
  enemyMoves: ShowdownEnemyMove[];
  rewardFee: number;
  rewardAttendance?: number;
  rewardPriya?: number;
}

export interface NpcPlacement {
  id: string;
  character: CharacterId;
  tx: number;
  ty: number;
  dir: Direction;
  label?: string;
  visible?: (quest: number, flags: StoryFlags) => boolean;
  questMarker?: (quest: number, flags: StoryFlags) => '!' | '?' | '❤' | '★' | null;
}

export interface InteractableObj {
  id: string;
  tx: number;
  ty: number;
  w?: number;
  h?: number;
  label: string;
  kind: 'kettle' | 'desk' | 'bed' | 'board' | 'poster' | 'stage' | 'counter' | 'bench' | 'tree' | 'polaroid';
  questMarker?: (quest: number, flags: StoryFlags) => '!' | '?' | '❤' | '★' | null;
}

export interface WarpDef {
  tx: number;
  ty: number;
  toMap: MapId;
  toTx: number;
  toTy: number;
  toDir: Direction;
  label: string;
  edge: 'top' | 'bottom' | 'left' | 'right';
}

export interface MapDef {
  id: MapId;
  name: string;
  subtitle: string;
  width: number;  // tiles (20)
  height: number; // tiles (13)
  tiles: string[]; // 13 rows of 20 chars
  warps: WarpDef[];
  npcs: NpcPlacement[];
  objects: InteractableObj[];
  atmosphere: 'night_room' | 'corridor' | 'terrace_stars' | 'quad_day' | 'canteen_warm' | 'canteen_rain' | 'lab' | 'auditorium';
}

export interface RpgHudSnapshot {
  mode: 'TITLE' | 'PLAYING' | 'DIALOGUE' | 'SHOWDOWN' | 'HUSTLE' | 'SHOP' | 'ENDING';
  chapter: 0 | 1 | 2 | 3 | 4 | 5;
  chapterTitle: string;
  day: number;
  mapId: MapId;
  mapName: string;
  questStep: number;
  questText: string;
  feeFund: number;
  feeGoal: number;
  attendance: number;
  priyaBond: number;
  chotuTrust: number;
  cluesCount: number;
  items: Record<InventoryItem, number>;
  flags: StoryFlags;
  choiceHistory: ChoiceRecord[];
  activeDialogue: DialogueSequence | null;
  activeShowdown: ShowdownDef | null;
  activeHustle: { rewardScale: number; label: string } | null;
  endingId: EndingId | null;
  endingVerdict: EndingVerdict | null;
  endingSource: 'gemini' | 'fallback';
  muted: boolean;
  voiceEnabled: boolean;
  toast: { id: number; text: string; color: string } | null;
  interactPrompt: string | null;
  aiNote: string | null;
}
