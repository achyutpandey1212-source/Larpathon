import { Annotation, END, START, StateGraph } from '@langchain/langgraph';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import {
  CrossroadCardSchema,
  EndingVerdictSchema,
  type ChoiceRecord,
  type CrossroadCard,
  type CrossroadId,
  type EndingId,
  type EndingVerdict,
  type PlayerMetrics,
  type StoryRequest,
  type StoryResponse,
} from '../src/ai/schema.ts';
import { pickFallbackCrossroad, pickFallbackEnding } from '../src/ai/fallbackDeck.ts';

function classifyArchetype(m: PlayerMetrics): string {
  if (m.priyaBond >= 55 && m.cash >= 600) return 'POWER_COUPLE_TRACK';
  if (m.attendance < 77) return 'ATTENDANCE_DANGER';
  if (m.cash >= 1000 && m.priyaBond < 40) return 'RUTHLESS_HUSTLER';
  if (m.cash < 300) return 'BROKE_GRINDER';
  return 'BALANCED_JUGAAD';
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function cleanText(s: string, maxLen: number): string {
  return s
    .replace(/[`*_#]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

const StoryGraphState = Annotation.Root({
  requestType: Annotation<'crossroad' | 'ending'>(),
  milestoneId: Annotation<'X1' | 'X2' | 'X3' | 'ENDING'>(),
  endingId: Annotation<EndingId | undefined>(),
  metrics: Annotation<PlayerMetrics>(),
  choiceHistory: Annotation<ChoiceRecord[]>(),
  archetype: Annotation<string>(),
  rawCard: Annotation<CrossroadCard | null>(),
  rawVerdict: Annotation<EndingVerdict | null>(),
  validatedCard: Annotation<CrossroadCard | null>(),
  validatedVerdict: Annotation<EndingVerdict | null>(),
  source: Annotation<'gemini' | 'fallback'>(),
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

function createModel() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  const modelName = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash-lite';
  return new ChatGoogleGenerativeAI({
    apiKey,
    model: modelName,
    temperature: 0.9,
    maxOutputTokens: 420,
  });
}

const classifyNode = async (state: typeof StoryGraphState.State) => {
  return {
    archetype: classifyArchetype(state.metrics),
  };
};

const generateStoryNode = async (state: typeof StoryGraphState.State) => {
  const model = createModel();
  if (!model) {
    return { rawCard: null, rawVerdict: null, source: 'fallback' as const };
  }

  const historySummary =
    state.choiceHistory.length > 0
      ? state.choiceHistory
          .map((c) => `${c.milestoneId}: picked "${c.chosenLabel}" (${c.perkId})`)
          .join(' | ')
      : 'No prior choices yet.';

  try {
    if (state.requestType === 'crossroad') {
      const structured = model.withStructuredOutput(CrossroadCardSchema);
      const actFlavor =
        state.milestoneId === 'X1'
          ? 'Act 1->2: Kettle Maggi hustle expanding into Xerox lab-files, first brush with Priya or seniors.'
          : state.milestoneId === 'X2'
            ? 'Act 2->3: Mid-sem pressure, Priya hackathon bug/co-founder choice OR Prof. Chaturvedi 75% attendance scare.'
            : 'Act 3->4 CLIMAX: Alumni Angel Judge Vikram walks in right as Warden Shukla Ji raids Room 304!';

      const prompt = [
        'You are the comedy writer for "JUGAAD INC.", a hilarious Indian B.Tech hostel tycoon game.',
        'Characters: Rohan (protagonist), Chotu (1st-yr junior helper), Priya (CSE crush/co-founder), Warden Shukla Ji (mustache, hates kettles, loves adrak chai), Prof. D.K. Chaturvedi ("75% ya Detained!"), Vikram (Shark-Tank alumni investor).',
        'Write ONE ultra-crisp, witty, readable life crossroad card (max 2 short sentences for setup, player reads in <3 seconds).',
        'Use light authentic Indian college flavor (UPI, Maggi, lauki, Splitwise, proxy, chai, samosa, Sharma Ji ka beta).',
        `Milestone: ${state.milestoneId} (${actFlavor})`,
        `Archetype: ${state.archetype}`,
        `Live metrics: cash=₹${state.metrics.cash}, totalEarned=₹${state.metrics.totalEarned}, attendance=${state.metrics.attendance}%, priyaBond=${state.metrics.priyaBond}%, raidsDodged=${state.metrics.raidsDodged}`,
        `Previous choices: ${historySummary}`,
        'Give 2 meaningfully contrasting choices (money/risk vs Priya/attendance/chai diplomacy) using valid perkId enums.',
      ].join('\n');

      const result = await withTimeout(structured.invoke(prompt), 3400);
      return { rawCard: result, source: 'gemini' as const };
    }

    const structured = model.withStructuredOutput(EndingVerdictSchema);
    const endingId = state.endingId ?? 'SOLO_HOSTEL_KINGPIN';
    const prompt = [
      'You are writing the WhatsApp ending message from Papa Ji (Indian dad) in "JUGAAD INC.", a funny Indian B.Tech hostel tycoon game.',
      `Ending achieved: ${endingId}`,
      `Archetype: ${state.archetype}`,
      `Stats: netWorth=₹${state.metrics.totalEarned}, cash=₹${state.metrics.cash}, attendance=${state.metrics.attendance}%, priyaBond=${state.metrics.priyaBond}%, ordersServed=${state.metrics.ordersServed}, raidsDodged=${state.metrics.raidsDodged}`,
      `Choices made: ${historySummary}`,
      'Write a warm, hilarious Hinglish WhatsApp reply from Papa Ji mentioning Sharma Ji ka Beta, plus a 1-line Sharma Ji update and campus legend line. Keep it punchy!',
    ].join('\n');

    const result = await withTimeout(structured.invoke(prompt), 3400);
    return { rawVerdict: result, source: 'gemini' as const };
  } catch (err) {
    console.warn('[LangGraph generateStoryNode fallback]', err instanceof Error ? err.message : err);
    return { rawCard: null, rawVerdict: null, source: 'fallback' as const };
  }
};

const validateAndGuardrailNode = async (state: typeof StoryGraphState.State) => {
  if (state.requestType === 'crossroad') {
    const milestone = (state.milestoneId === 'ENDING' ? 'X1' : state.milestoneId) as CrossroadId;
    if (!state.rawCard) {
      return {
        validatedCard: pickFallbackCrossroad(milestone, state.metrics.cash + state.metrics.ordersServed),
        source: 'fallback' as const,
      };
    }

    const parsed = CrossroadCardSchema.safeParse(state.rawCard);
    if (!parsed.success) {
      return {
        validatedCard: pickFallbackCrossroad(milestone, state.metrics.ordersServed),
        source: 'fallback' as const,
      };
    }

    const c = parsed.data;
    const sanitized: CrossroadCard = {
      title: cleanText(c.title, 42),
      speaker: c.speaker,
      setup: cleanText(c.setup, 165),
      alternateHint: cleanText(c.alternateHint, 80),
      choices: [
        {
          ...c.choices[0],
          label: cleanText(c.choices[0].label, 36),
          shortEffect: cleanText(c.choices[0].shortEffect, 40),
          outcomeLine: cleanText(c.choices[0].outcomeLine, 96),
          cashDelta: clamp(c.choices[0].cashDelta, -300, 600),
          attendanceDelta: clamp(c.choices[0].attendanceDelta, -12, 18),
          priyaDelta: clamp(c.choices[0].priyaDelta, -20, 30),
        },
        {
          ...c.choices[1],
          label: cleanText(c.choices[1].label, 36),
          shortEffect: cleanText(c.choices[1].shortEffect, 40),
          outcomeLine: cleanText(c.choices[1].outcomeLine, 96),
          cashDelta: clamp(c.choices[1].cashDelta, -300, 600),
          attendanceDelta: clamp(c.choices[1].attendanceDelta, -12, 18),
          priyaDelta: clamp(c.choices[1].priyaDelta, -20, 30),
        },
      ],
    };

    return { validatedCard: sanitized, source: 'gemini' as const };
  }

  const endingId: EndingId = state.endingId ?? 'SOLO_HOSTEL_KINGPIN';
  if (!state.rawVerdict) {
    return {
      validatedVerdict: pickFallbackEnding(endingId),
      source: 'fallback' as const,
    };
  }

  const parsed = EndingVerdictSchema.safeParse(state.rawVerdict);
  if (!parsed.success) {
    return {
      validatedVerdict: pickFallbackEnding(endingId),
      source: 'fallback' as const,
    };
  }

  const v = parsed.data;
  return {
    validatedVerdict: {
      headline: cleanText(v.headline, 46),
      dadMessage: cleanText(v.dadMessage, 200),
      sharmaJiUpdate: cleanText(v.sharmaJiUpdate, 120),
      campusLegendLine: cleanText(v.campusLegendLine, 120),
    },
    source: 'gemini' as const,
  };
};

const storyGraph = new StateGraph(StoryGraphState)
  .addNode('classifyPlayerState', classifyNode)
  .addNode('generateStoryNode', generateStoryNode)
  .addNode('validateAndGuardrail', validateAndGuardrailNode)
  .addEdge(START, 'classifyPlayerState')
  .addEdge('classifyPlayerState', 'generateStoryNode')
  .addEdge('generateStoryNode', 'validateAndGuardrail')
  .addEdge('validateAndGuardrail', END)
  .compile();

export async function handleStoryRequest(body: unknown): Promise<StoryResponse> {
  const input = (body && typeof body === 'object' ? body : {}) as Partial<StoryRequest>;
  const requestType = input.requestType === 'ending' ? 'ending' : 'crossroad';
  const milestoneId =
    input.milestoneId === 'X1' ||
    input.milestoneId === 'X2' ||
    input.milestoneId === 'X3' ||
    input.milestoneId === 'ENDING'
      ? input.milestoneId
      : requestType === 'ending'
        ? 'ENDING'
        : 'X1';

  const metrics: PlayerMetrics = {
    cash: Number(input.metrics?.cash ?? 100),
    totalEarned: Number(input.metrics?.totalEarned ?? 100),
    attendance: Number(input.metrics?.attendance ?? 82),
    priyaBond: Number(input.metrics?.priyaBond ?? 18),
    act: (input.metrics?.act === 2 || input.metrics?.act === 3 || input.metrics?.act === 4
      ? input.metrics.act
      : 1) as 1 | 2 | 3 | 4,
    raidsDodged: Number(input.metrics?.raidsDodged ?? 0),
    ordersServed: Number(input.metrics?.ordersServed ?? 0),
  };

  const choiceHistory: ChoiceRecord[] = Array.isArray(input.choiceHistory)
    ? input.choiceHistory.slice(0, 6)
    : [];

  const finalState = await storyGraph.invoke({
    requestType,
    milestoneId,
    endingId: input.endingId,
    metrics,
    choiceHistory,
    archetype: 'BALANCED_JUGAAD',
    rawCard: null,
    rawVerdict: null,
    validatedCard: null,
    validatedVerdict: null,
    source: 'fallback',
  });

  if (requestType === 'crossroad') {
    return {
      requestType: 'crossroad',
      milestoneId,
      archetype: finalState.archetype,
      source: finalState.source,
      card:
        finalState.validatedCard ??
        pickFallbackCrossroad((milestoneId === 'ENDING' ? 'X1' : milestoneId) as CrossroadId),
    };
  }

  return {
    requestType: 'ending',
    milestoneId: 'ENDING',
    archetype: finalState.archetype,
    source: finalState.source,
    verdict: finalState.validatedVerdict ?? pickFallbackEnding(input.endingId ?? 'SOLO_HOSTEL_KINGPIN'),
  };
}
