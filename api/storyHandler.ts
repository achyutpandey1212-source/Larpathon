import { Annotation, END, START, StateGraph } from '@langchain/langgraph';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { z } from 'zod';
import {
  EndingVerdictSchema,
  type ChoiceRecord,
  type EndingId,
  type EndingVerdict,
  type PlayerMetrics,
  type StoryRequest,
  type StoryResponse,
} from '../src/ai/schema.ts';
import { pickFallbackEnding } from '../src/ai/fallbackDeck.ts';

// Verified latest Gemini 3.x family models (Dec 2026)
const DEFAULT_PRIMARY_MODEL = 'gemini-3.8-flash';
const DEFAULT_LITE_MODEL = 'gemini-3.5-flash-lite';

const WhatsappNoteSchema = z.object({
  whatsappNote: z.string().min(8).max(160),
});

function classifyArchetype(m: PlayerMetrics): string {
  if (m.priyaBond >= 65 && m.totalEarned >= 30000) return 'POWER_COUPLE_TRACK';
  if (m.attendance < 75) return 'ATTENDANCE_DANGER';
  if (m.totalEarned >= 35000 && m.priyaBond < 40) return 'LONE_WOLF_HUSTLER';
  if (m.totalEarned < 10000) return 'BROKE_SURVIVOR';
  return 'HEART_AND_HUSTLE';
}

function cleanText(s: string, maxLen: number): string {
  return s.replace(/[`*_#]/g, '').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

const StoryGraphState = Annotation.Root({
  requestType: Annotation<'ending' | 'whatsapp'>(),
  endingId: Annotation<EndingId | undefined>(),
  metrics: Annotation<PlayerMetrics>(),
  choiceHistory: Annotation<ChoiceRecord[]>(),
  archetype: Annotation<string>(),
  rawVerdict: Annotation<EndingVerdict | null>(),
  rawNote: Annotation<string | null>(),
  validatedVerdict: Annotation<EndingVerdict | null>(),
  validatedNote: Annotation<string | null>(),
  source: Annotation<'gemini' | 'fallback'>(),
  modelUsed: Annotation<string | undefined>(),
});

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`LLM timeout after ${ms}ms`)), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function getCandidateModels(): string[] {
  const configured = process.env.GEMINI_MODEL?.trim();
  return Array.from(new Set([configured || DEFAULT_PRIMARY_MODEL, DEFAULT_LITE_MODEL].filter(Boolean)));
}

const classifyNode = async (state: typeof StoryGraphState.State) => ({
  archetype: classifyArchetype(state.metrics),
});

const generateStoryNode = async (state: typeof StoryGraphState.State) => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return { rawVerdict: null, rawNote: null, source: 'fallback' as const, modelUsed: undefined };
  }

  const historySummary =
    state.choiceHistory.length > 0
      ? state.choiceHistory.map((c) => `${c.choiceId}: "${c.chosenLabel}"`).join(' | ')
      : 'Just started the semester.';

  for (const modelName of getCandidateModels()) {
    try {
      const model = new ChatGoogleGenerativeAI({
        apiKey,
        model: modelName,
        temperature: 0.9,
        maxOutputTokens: 380,
      });

      if (state.requestType === 'whatsapp') {
        const structured = model.withStructuredOutput(WhatsappNoteSchema);
        const prompt = [
          'Write ONE short, grounded, warm WhatsApp line from Rajesh Verma (a middle-class father in Kanpur) to his B.Tech son Rohan.',
          `Progress: Chapter ${state.metrics.act}, Fee raised ₹${state.metrics.totalEarned}/₹48000, Attendance ${state.metrics.attendance}%, Priya bond ${state.metrics.priyaBond}%.`,
          `Choices: ${historySummary}`,
          'Style rules: Natural, mature English (at most one short, grammatically exact Hindi phrase if it feels natural). Never call Rohan "Room 304". No exclamation spam or caricatures. Max 20 words. Mention meals, Kanpur, or neighbor Mr. Sharma subtly.',
        ].join('\n');
        const res = await withTimeout(structured.invoke(prompt), 3500);
        return { rawNote: res.whatsappNote, source: 'gemini' as const, modelUsed: modelName };
      }

      const structured = model.withStructuredOutput(EndingVerdictSchema);
      const endingId = state.endingId ?? 'POWER_COUPLE_UNICORN';
      const prompt = [
        'Write the restrained, grounded closing WhatsApp message from Rajesh Verma (Kanpur) in the Indian college drama RPG "JUGAAD — The ₹48,000 Semester".',
        `Ending achieved: ${endingId} (Archetype: ${state.archetype})`,
        `Final Stats: Fee Fund ₹${state.metrics.totalEarned}/₹48,000, Attendance ${state.metrics.attendance}%, Priya Bond ${state.metrics.priyaBond}%`,
        `Key Choices Made: ${historySummary}`,
        'Cast names to use accurately: Aman (first-year roommate), Harsh (fourth-year senior), Priya (co-founder/classmate), Kabir, Warden Shukla, Prof. Chaturvedi, Mr. Sharma (neighbor).',
        'Tone rules: Mature, believable Indian family warmth (Kota Factory / Pitchers register). Natural English with at most one short, grammatically accurate Hindi phrase. Zero caricature, zero exclamation spam, never address Rohan as "Room 304". Include a subtle 1-line Mr. Sharma update and a quiet campus epilogue line.',
      ].join('\n');
      const res = await withTimeout(structured.invoke(prompt), 3800);
      return { rawVerdict: res, source: 'gemini' as const, modelUsed: modelName };
    } catch (err) {
      console.warn(`[LangGraph ${modelName}]`, err instanceof Error ? err.message : err);
    }
  }

  return { rawVerdict: null, rawNote: null, source: 'fallback' as const, modelUsed: undefined };
};

const validateNode = async (state: typeof StoryGraphState.State) => {
  if (state.requestType === 'whatsapp') {
    const note = state.rawNote ? cleanText(state.rawNote, 160) : 'Have dinner on time, Rohan. Call me once you finish studying.';
    return { validatedNote: note, source: state.rawNote ? ('gemini' as const) : ('fallback' as const) };
  }

  const endingId: EndingId = state.endingId ?? 'POWER_COUPLE_UNICORN';
  const parsed = state.rawVerdict ? EndingVerdictSchema.safeParse(state.rawVerdict) : null;
  if (!parsed || !parsed.success) {
    return { validatedVerdict: pickFallbackEnding(endingId), source: 'fallback' as const };
  }
  const v = parsed.data;
  return {
    validatedVerdict: {
      headline: cleanText(v.headline, 52),
      dadMessage: cleanText(v.dadMessage, 240),
      sharmaJiUpdate: cleanText(v.sharmaJiUpdate, 130),
      campusLegendLine: cleanText(v.campusLegendLine, 140),
    },
    source: 'gemini' as const,
  };
};

const storyGraph = new StateGraph(StoryGraphState)
  .addNode('classifyPlayerState', classifyNode)
  .addNode('generateStoryNode', generateStoryNode)
  .addNode('validateAndGuardrail', validateNode)
  .addEdge(START, 'classifyPlayerState')
  .addEdge('classifyPlayerState', 'generateStoryNode')
  .addEdge('generateStoryNode', 'validateAndGuardrail')
  .addEdge('validateAndGuardrail', END)
  .compile();

export async function handleStoryRequest(body: unknown): Promise<StoryResponse> {
  const input = (body && typeof body === 'object' ? body : {}) as Partial<StoryRequest>;
  const requestType = input.requestType === 'whatsapp' ? 'whatsapp' : 'ending';
  const metrics: PlayerMetrics = {
    cash: Number(input.metrics?.cash ?? 100),
    totalEarned: Number(input.metrics?.totalEarned ?? 100),
    attendance: Number(input.metrics?.attendance ?? 82),
    priyaBond: Number(input.metrics?.priyaBond ?? 18),
    act: Number(input.metrics?.act ?? 1),
    raidsDodged: Number(input.metrics?.raidsDodged ?? 0),
    ordersServed: Number(input.metrics?.ordersServed ?? 0),
  };
  const choiceHistory = Array.isArray(input.choiceHistory) ? input.choiceHistory.slice(0, 10) : [];

  const finalState = await storyGraph.invoke({
    requestType,
    endingId: input.endingId,
    metrics,
    choiceHistory,
    archetype: 'HEART_AND_HUSTLE',
    rawVerdict: null,
    rawNote: null,
    validatedVerdict: null,
    validatedNote: null,
    source: 'fallback',
    modelUsed: undefined,
  });

  if (requestType === 'whatsapp') {
    return {
      requestType: 'whatsapp',
      archetype: finalState.archetype,
      source: finalState.source,
      modelUsed: finalState.modelUsed,
      whatsappNote: finalState.validatedNote ?? 'Have a proper meal tonight, Rohan. We’ll talk tomorrow.',
    };
  }

  return {
    requestType: 'ending',
    archetype: finalState.archetype,
    source: finalState.source,
    modelUsed: finalState.modelUsed,
    verdict: finalState.validatedVerdict ?? pickFallbackEnding(input.endingId ?? 'POWER_COUPLE_UNICORN'),
  };
}
