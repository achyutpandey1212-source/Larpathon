import type { ChoiceRecord, EndingId } from '../ai/schema.ts';

const STORAGE_KEY = 'jugaad_inc_progress_v1';

export interface SavedProgress {
  unlockedEndings: EndingId[];
  bestNetWorth: number;
  runsPlayed: number;
  lastEnding: EndingId | null;
  lastTimeline: ChoiceRecord[];
}

const DEFAULT_PROGRESS: SavedProgress = {
  unlockedEndings: [],
  bestNetWorth: 0,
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
      bestNetWorth: typeof parsed.bestNetWorth === 'number' ? parsed.bestNetWorth : 0,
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
  netWorth: number,
  timeline: ChoiceRecord[]
): SavedProgress {
  const cur = loadProgress();
  const unlocked = cur.unlockedEndings.includes(endingId)
    ? cur.unlockedEndings
    : [...cur.unlockedEndings, endingId];

  const next: SavedProgress = {
    unlockedEndings: unlocked,
    bestNetWorth: Math.max(cur.bestNetWorth, Math.round(netWorth)),
    runsPlayed: cur.runsPlayed + 1,
    lastEnding: endingId,
    lastTimeline: timeline,
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
  return next;
}
