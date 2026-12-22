import { z } from 'zod';

export const ChoiceIdSchema = z.enum(['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7']);
export type ChoiceId = z.infer<typeof ChoiceIdSchema>;

export const EndingIdSchema = z.enum([
  'POWER_COUPLE_UNICORN',
  'BITTERSWEET_FOUNDER',
  'SOLO_HOSTEL_KINGPIN',
  'CHATURVEDI_SCHOLAR',
  'NAME_STRUCK_OFF',
  'HOSTEL_FAMILY_SECRET',
]);
export type EndingId = z.infer<typeof EndingIdSchema>;

export const EndingVerdictSchema = z.object({
  headline: z.string().min(4).max(52),
  dadMessage: z.string().min(10).max(240),
  sharmaJiUpdate: z.string().min(6).max(130),
  campusLegendLine: z.string().min(6).max(140),
});
export type EndingVerdict = z.infer<typeof EndingVerdictSchema>;

export interface PlayerMetrics {
  cash: number;
  totalEarned: number;
  attendance: number;
  priyaBond: number;
  act: number;
  raidsDodged: number;
  ordersServed: number;
}

export interface ChoiceRecord {
  choiceId: ChoiceId;
  title: string;
  chosenLabel: string;
  chosenSide: 'A' | 'B';
  unchosenLabel: string;
  alternateHint: string;
  outcomeLine: string;
}

export interface StoryRequest {
  requestType: 'ending' | 'whatsapp';
  endingId?: EndingId;
  metrics: PlayerMetrics;
  choiceHistory: ChoiceRecord[];
}

export interface StoryResponse {
  requestType: 'ending' | 'whatsapp';
  archetype: string;
  source: 'gemini' | 'fallback';
  modelUsed?: string;
  verdict?: EndingVerdict;
  whatsappNote?: string;
}

// Metadata for REVEALED endings only — locked slots never show titles or criteria.
export const ENDING_META: Record<
  EndingId,
  {
    title: string;
    emoji: string;
    accent: string;
    bg: string;
    tagline: string;
    isHidden?: boolean;
  }
> = {
  POWER_COUPLE_UNICORN: {
    title: 'Co-Founders',
    emoji: '🏆',
    accent: '#F43F5E',
    bg: '#FFF1F2',
    tagline: 'Two names on the incorporation deed, and a semester neither of you carried alone.',
  },
  BITTERSWEET_FOUNDER: {
    title: 'Departure Gate',
    emoji: '✈️',
    accent: '#8B5CF6',
    bg: '#F5F3FF',
    tagline: 'The seed grant cleared your tuition. Her flight left before sunrise.',
  },
  SOLO_HOSTEL_KINGPIN: {
    title: 'Corner Room',
    emoji: '🗝️',
    accent: '#10B981',
    bg: '#ECFDF5',
    tagline: "Tuition paid in full, bank balance healthy, and an empty chair across the desk.",
  },
  CHATURVEDI_SCHOLAR: {
    title: 'The Merit Waiver',
    emoji: '🎓',
    accent: '#3B82F6',
    bg: '#EFF6FF',
    tagline: "Departmental waiver approved. A steady degree, and a quiet 'what if'.",
  },
  NAME_STRUCK_OFF: {
    title: 'Winter Train to Kanpur',
    emoji: '🚆',
    accent: '#EF4444',
    bg: '#FEF2F2',
    tagline: 'Withdrawn for the semester — with your father waiting at Platform 2.',
  },
  HOSTEL_FAMILY_SECRET: {
    title: 'Block B, 1996',
    emoji: '🌟',
    accent: '#D97706',
    bg: '#FEF3C7',
    tagline: 'Every person you stood beside stood beside you when the deadline hit.',
    isHidden: true,
  },
};

export const ALL_ENDING_IDS: EndingId[] = [
  'POWER_COUPLE_UNICORN',
  'BITTERSWEET_FOUNDER',
  'SOLO_HOSTEL_KINGPIN',
  'CHATURVEDI_SCHOLAR',
  'NAME_STRUCK_OFF',
  'HOSTEL_FAMILY_SECRET',
];
