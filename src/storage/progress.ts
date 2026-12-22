import type { ChoiceRecord, EndingId } from '../ai/schema.ts';

const STORAGE_KEY = 'jugaad_rpg_progress_v2';

export interface SavedProgress {
  unlockedEndings: EndingId[];
  bestFeeFund: number;
  runsPlayed: number;
  lastEnding: EndingId | null;
  lastTimeline: ChoiceRecord[];
}

const DEFAULT_PROGRESS: SavedProgress = {
  unlockedEndings: [],
  bestFeeFund: 0,
  runsPlayed: 0,
  lastEnding: null,
  lastTimeline: [],
};

export function loadProgress(): SavedProgress {
  if (typeof window === 'undefined') return { ...DEFAULT_PROGRESS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      unlockedEndings: Array.isArray(parsed.unlockedEndings) ? parsed.unlockedEndings : [],
      bestFeeFund: typeof parsed.bestFeeFund === 'number' ? parsed.bestFeeFund : 0,
      runsPlayed: typeof parsed.runsPlayed === 'number' ? parsed.runsPlayed : 0,
      lastEnding: parsed.lastEnding ?? null,
      lastTimeline: Array.isArray(parsed.lastTimeline) ? parsed.lastTimeline : [],
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function recordCompletedRun(
  endingId: EndingId,
  feeFund: number,
  timeline: ChoiceRecord[]
): SavedProgress {
  const cur = loadProgress();
  const unlocked = cur.unlockedEndings.includes(endingId)
    ? cur.unlockedEndings
    : [...cur.unlockedEndings, endingId];

  const next: SavedProgress = {
    unlockedEndings: unlocked,
    bestFeeFund: Math.max(cur.bestFeeFund, Math.round(feeFund)),
    runsPlayed: cur.runsPlayed + 1,
    lastEnding: endingId,
    lastTimeline: timeline,
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}
