import { pickFallbackEnding } from './fallbackDeck.ts';
import type { ChoiceRecord, EndingId, EndingVerdict, PlayerMetrics, StoryRequest, StoryResponse } from './schema.ts';

export class StoryPrefetcher {
  private endingCache = new Map<EndingId, { verdict: EndingVerdict; source: 'gemini' | 'fallback'; modelUsed?: string }>();
  private noteCache: string | null = null;
  private inFlight = new Set<string>();

  reset() {
    this.endingCache.clear();
    this.noteCache = null;
    this.inFlight.clear();
  }

  prefetchWhatsappNote(metrics: PlayerMetrics, choiceHistory: ChoiceRecord[]) {
    if (this.inFlight.has('WA')) return;
    this.inFlight.add('WA');
    const payload: StoryRequest = { requestType: 'whatsapp', metrics, choiceHistory };
    fetch('/api/story', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(async (r) => {
        if (!r.ok) return;
        const d = (await r.json()) as StoryResponse;
        if (d.whatsappNote) this.noteCache = d.whatsappNote;
      })
      .catch(() => {})
      .finally(() => this.inFlight.delete('WA'));
  }

  consumeWhatsappNote(): string | null {
    const n = this.noteCache;
    this.noteCache = null;
    return n;
  }

  prefetchEnding(endingId: EndingId, metrics: PlayerMetrics, choiceHistory: ChoiceRecord[]) {
    const key = `E:${endingId}`;
    if (this.endingCache.has(endingId) || this.inFlight.has(key)) return;
    this.inFlight.add(key);

    const payload: StoryRequest = { requestType: 'ending', endingId, metrics, choiceHistory };
    fetch('/api/story', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as StoryResponse;
        if (data.verdict) {
          this.endingCache.set(endingId, { verdict: data.verdict, source: data.source, modelUsed: data.modelUsed });
        }
      })
      .catch(() => {})
      .finally(() => this.inFlight.delete(key));
  }

  consumeEnding(endingId: EndingId): { verdict: EndingVerdict; source: 'gemini' | 'fallback'; modelUsed?: string } {
    const cached = this.endingCache.get(endingId);
    if (cached) {
      this.endingCache.delete(endingId);
      return cached;
    }
    return { verdict: pickFallbackEnding(endingId), source: 'fallback' };
  }
}
