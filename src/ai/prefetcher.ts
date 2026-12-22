import { pickFallbackCrossroad, pickFallbackEnding } from './fallbackDeck.ts';
import type {
  ChoiceRecord,
  CrossroadCard,
  CrossroadId,
  EndingId,
  EndingVerdict,
  PlayerMetrics,
  StoryRequest,
  StoryResponse,
} from './schema.ts';

// Zero-latency background prefetch manager:
// Fires /api/story silently 15-35s before milestones so player NEVER sees a spinner.

export class StoryPrefetcher {
  private crossroadCache = new Map<CrossroadId, { card: CrossroadCard; source: 'gemini' | 'fallback' }>();
  private endingCache = new Map<EndingId, { verdict: EndingVerdict; source: 'gemini' | 'fallback' }>();
  private inFlight = new Set<string>();
  private seed = Math.floor(Math.random() * 10);

  reset() {
    this.crossroadCache.clear();
    this.endingCache.clear();
    this.inFlight.clear();
    this.seed = Math.floor(Math.random() * 10);
  }

  prefetchCrossroad(milestoneId: CrossroadId, metrics: PlayerMetrics, choiceHistory: ChoiceRecord[]) {
    const key = `X:${milestoneId}`;
    if (this.crossroadCache.has(milestoneId) || this.inFlight.has(key)) return;
    this.inFlight.add(key);

    const payload: StoryRequest = {
      requestType: 'crossroad',
      milestoneId,
      metrics,
      choiceHistory,
    };

    fetch('/api/story', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as StoryResponse;
        if (data.card) {
          this.crossroadCache.set(milestoneId, { card: data.card, source: data.source });
        }
      })
      .catch(() => {
        // Fallback deck handles offline/error seamlessly
      })
      .finally(() => {
        this.inFlight.delete(key);
      });
  }

  prefetchEnding(endingId: EndingId, metrics: PlayerMetrics, choiceHistory: ChoiceRecord[]) {
    const key = `E:${endingId}`;
    if (this.endingCache.has(endingId) || this.inFlight.has(key)) return;
    this.inFlight.add(key);

    const payload: StoryRequest = {
      requestType: 'ending',
      milestoneId: 'ENDING',
      endingId,
      metrics,
      choiceHistory,
    };

    fetch('/api/story', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as StoryResponse;
        if (data.verdict) {
          this.endingCache.set(endingId, { verdict: data.verdict, source: data.source });
        }
      })
      .catch(() => {
        // Silent fallback
      })
      .finally(() => {
        this.inFlight.delete(key);
      });
  }

  /** Strictly synchronous 0ms consume — never blocks gameplay! */
  consumeCrossroad(milestoneId: CrossroadId): { card: CrossroadCard; source: 'gemini' | 'fallback' } {
    const cached = this.crossroadCache.get(milestoneId);
    if (cached) {
      this.crossroadCache.delete(milestoneId);
      return cached;
    }
    return {
      card: pickFallbackCrossroad(milestoneId, this.seed + milestoneId.charCodeAt(1)),
      source: 'fallback',
    };
  }

  consumeEnding(endingId: EndingId): { verdict: EndingVerdict; source: 'gemini' | 'fallback' } {
    const cached = this.endingCache.get(endingId);
    if (cached) {
      this.endingCache.delete(endingId);
      return cached;
    }
    return {
      verdict: pickFallbackEnding(endingId),
      source: 'fallback',
    };
  }
}
