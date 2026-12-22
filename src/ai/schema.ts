import { z } from 'zod';

export const PerkIdSchema = z.enum([
  'NONE',
  'PRIYA_COFOUNDER_2X',
  'CHOTU_TURBO',
  'WARDEN_CHAI_PASS',
  'SURGE_PRICING',
  'ATTENDANCE_SHIELD',
  'GOLDEN_VIP_RUSH',
]);
export type PerkId = z.infer<typeof PerkIdSchema>;

export const SpeakerSchema = z.enum([
  'PRIYA',
  'SHUKLA',
  'CHATURVEDI',
  'SENIOR',
  'DAD',
  'INVESTOR',
]);
export type SpeakerId = z.infer<typeof SpeakerSchema>;

export const EndingIdSchema = z.enum([
  'POWER_COUPLE_UNICORN',
  'SOLO_HOSTEL_KINGPIN',
  'SHARMA_JI_TOPPER',
  'DETAINED_BY_SHUKLA',
]);
export type EndingId = z.infer<typeof EndingIdSchema>;

export const MilestoneIdSchema = z.enum(['X1', 'X2', 'X3', 'ENDING']);
export type MilestoneId = z.infer<typeof MilestoneIdSchema>;
export type CrossroadId = 'X1' | 'X2' | 'X3';

export const ChoiceOptionSchema = z.object({
  label: z.string().min(2).max(36),
  shortEffect: z.string().min(2).max(40),
  cashDelta: z.number().int().min(-300).max(600),
  attendanceDelta: z.number().int().min(-12).max(18),
  priyaDelta: z.number().int().min(-20).max(30),
  perkId: PerkIdSchema,
  outcomeLine: z.string().min(4).max(96),
});
export type ChoiceOption = z.infer<typeof ChoiceOptionSchema>;

export const CrossroadCardSchema = z.object({
  title: z.string().min(3).max(42),
  speaker: SpeakerSchema,
  setup: z.string().min(10).max(165),
  choices: z.tuple([ChoiceOptionSchema, ChoiceOptionSchema]),
  alternateHint: z.string().min(6).max(80),
});
export type CrossroadCard = z.infer<typeof CrossroadCardSchema>;

export const EndingVerdictSchema = z.object({
  headline: z.string().min(4).max(46),
  dadMessage: z.string().min(10).max(200),
  sharmaJiUpdate: z.string().min(6).max(120),
  campusLegendLine: z.string().min(6).max(120),
});
export type EndingVerdict = z.infer<typeof EndingVerdictSchema>;

export interface PlayerMetrics {
  cash: number;
  totalEarned: number;
  attendance: number;
  priyaBond: number;
  act: 1 | 2 | 3 | 4;
  raidsDodged: number;
  ordersServed: number;
}

export interface ChoiceRecord {
  milestoneId: CrossroadId;
  title: string;
  speaker: SpeakerId;
  chosenLabel: string;
  chosenSide: 'A' | 'B';
  unchosenLabel: string;
  alternateHint: string;
  perkId: PerkId;
  outcomeLine: string;
}

export interface StoryRequest {
  requestType: 'crossroad' | 'ending';
  milestoneId: MilestoneId;
  endingId?: EndingId;
  metrics: PlayerMetrics;
  choiceHistory: ChoiceRecord[];
}

export interface StoryResponse {
  requestType: 'crossroad' | 'ending';
  milestoneId: MilestoneId;
  archetype: string;
  source: 'gemini' | 'fallback';
  card?: CrossroadCard;
  verdict?: EndingVerdict;
}

export const PERK_META: Record<
  Exclude<PerkId, 'NONE'>,
  { label: string; short: string; color: string; bg: string }
> = {
  PRIYA_COFOUNDER_2X: {
    label: 'Priya Co-Founder (2× Tips)',
    short: '2× Priya',
    color: '#BE123C',
    bg: '#FFE4E6',
  },
  CHOTU_TURBO: {
    label: 'Chotu Turbo Mode (1.4× Speed)',
    short: 'Turbo Chotu',
    color: '#B45309',
    bg: '#FEF3C7',
  },
  WARDEN_CHAI_PASS: {
    label: 'Adrak Chai Pass (Auto-Defuse Raid)',
    short: 'Chai Shield',
    color: '#0F766E',
    bg: '#CCFBF1',
  },
  SURGE_PRICING: {
    label: 'Midnight Surge (+40% Cash)',
    short: '+40% Surge',
    color: '#047857',
    bg: '#D1FAE5',
  },
  ATTENDANCE_SHIELD: {
    label: 'Proxy Shield (Slow Decay 45s)',
    short: 'Att. Shield',
    color: '#1D4ED8',
    bg: '#DBEAFE',
  },
  GOLDEN_VIP_RUSH: {
    label: 'Alumni VIP Wave (2.5× Orders)',
    short: 'VIP Rush',
    color: '#A16207',
    bg: '#FEF9C3',
  },
};

export const SPEAKER_META: Record<
  SpeakerId,
  { name: string; role: string; avatar: string; accent: string }
> = {
  PRIYA: {
    name: 'Priya',
    role: 'CSE Topper · Crush & Co-Founder',
    avatar: '/assets/portraits/priya.jpg',
    accent: '#F43F5E',
  },
  SHUKLA: {
    name: 'Warden Shukla Ji',
    role: 'Room Raid Legend · Chai Lover',
    avatar: '/assets/portraits/shukla.jpg',
    accent: '#EF4444',
  },
  CHATURVEDI: {
    name: 'Prof. D.K. Chaturvedi',
    role: 'HOD · "75% Ya Detained!"',
    avatar: '/assets/portraits/chaturvedi.jpg',
    accent: '#3B82F6',
  },
  SENIOR: {
    name: 'Bunty Bhaiya (4th Yr)',
    role: 'Hostel Legend · Midnight Regular',
    avatar: '/assets/portraits/rohan.jpg',
    accent: '#D97706',
  },
  DAD: {
    name: 'Papa Ji',
    role: 'Chief Sharma-Ji Comparator',
    avatar: '/assets/portraits/dad.jpg',
    accent: '#075E54',
  },
  INVESTOR: {
    name: 'Vikram (Alumni Angel)',
    role: 'Shark Tank Campus Judge',
    avatar: '/assets/portraits/investor.jpg',
    accent: '#0F172A',
  },
};

export const ENDING_META: Record<
  EndingId,
  {
    title: string;
    emoji: string;
    accent: string;
    bg: string;
    subtitle: string;
  }
> = {
  POWER_COUPLE_UNICORN: {
    title: 'Power Couple Unicorn',
    emoji: '🏆',
    accent: '#F43F5E',
    bg: '#FFF1F2',
    subtitle: 'High Cash · Priya ≥ 70% · Attendance ≥ 75%',
  },
  SOLO_HOSTEL_KINGPIN: {
    title: 'Solo Hostel Kingpin',
    emoji: '🏍️',
    accent: '#10B981',
    bg: '#ECFDF5',
    subtitle: 'High Cash · Solo Hustle · Attendance ≥ 75%',
  },
  SHARMA_JI_TOPPER: {
    title: 'Sharma Ji Topper',
    emoji: '🎓',
    accent: '#3B82F6',
    bg: '#EFF6FF',
    subtitle: 'Safe Attendance · Balanced Campus Path',
  },
  DETAINED_BY_SHUKLA: {
    title: 'Detained by Shukla Ji',
    emoji: '🚨',
    accent: '#EF4444',
    bg: '#FEF2F2',
    subtitle: 'Attendance < 75% or Caught Broke in Raid',
  },
};
