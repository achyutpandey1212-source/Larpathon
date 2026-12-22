# 06 — LangGraph 0ms Prefetch Pipeline, Perk Engine & Flowchart Spec

**Purpose:** Deep-dive engineering spec for **Complex Part #2 (Canvas ↔ React/GSAP Bridge)**, **Complex Part #3 (LangGraph + Gemini Flash-Lite 0ms Prefetch & Perks)**, and **Complex Part #4 (Interactive Story Flowchart DAG)**.

---

## 1. LangGraph `StateGraph` Contract (`api/storyHandler.ts`)

Uses **`@langchain/langgraph`** (`Annotation`, `StateGraph`, `START`, `END`) + **`@langchain/google-genai`** (`ChatGoogleGenerativeAI`, model `process.env.GEMINI_MODEL || 'gemini-2.5-flash-lite'`) + **`zod`**.

### Graph Flow
```text
START
  │
  ▼
[1. classifyPlayerState]   Pure TS — tags playstyle archetype from live metrics
  │
  ▼
[2. generateStoryNode]     Gemini Flash-Lite w/ .withStructuredOutput(Schema)
  │                        Strict 3500ms AbortController timeout
  ▼
[3. validateAndGuardrail]  Clamps deltas, trims copy, verifies PerkId enum,
  │                        swaps curated Indian-comedy fallback on failure
  ▼
END
```

### Input Payload (`StoryRequest`)
```ts
export interface PlayerMetrics {
  cash: number;
  attendance: number;      // 0–100
  priyaBond: number;       // 0–100
  act: 1 | 2 | 3 | 4;
  raidsDodged: number;
  ordersServed: number;
}

export interface ChoiceRecord {
  milestoneId: 'X1' | 'X2' | 'X3';
  title: string;
  chosenLabel: string;
  chosenSide: 'A' | 'B';
  perkId: PerkId;
  outcomeLine: string;
}

export interface StoryRequest {
  requestType: 'crossroad' | 'ending';
  milestoneId: 'X1' | 'X2' | 'X3' | 'ENDING';
  endingId?: EndingId;
  metrics: PlayerMetrics;
  choiceHistory: ChoiceRecord[];
}
```

### Archetype Classifier (`classifyPlayerState`)
| Archetype | Rule | AI Tone Direction |
| :--- | :--- | :--- |
| `POWER_COUPLE_TRACK` | `priyaBond >= 55 && cash >= 600` | Witty co-founder romance + campus power-couple buzz |
| `ATTENDANCE_DANGER` | `attendance < 77` | Urgent Prof. Chaturvedi detention humor + risky recovery options |
| `RUTHLESS_HUSTLER` | `cash >= 1000 && priyaBond < 40` | Hilarious "sigma B.Tech founder" money jokes & guilt trips |
| `BROKE_GRINDER` | `cash < 300` | Desperate ₹100 UPI / Splitwise survival comedy |
| `BALANCED_JUGAAD` | default | Classic hostel hustle, Maggi, lab files & chai diplomacy |

### Strict Zod Output Schemas (`src/ai/schema.ts`)
```ts
export const PerkIdSchema = z.enum([
  'NONE',
  'PRIYA_COFOUNDER_2X',
  'CHOTU_TURBO',
  'WARDEN_CHAI_PASS',
  'SURGE_PRICING',
  'ATTENDANCE_SHIELD',
  'GOLDEN_VIP_RUSH',
]);

export const SpeakerSchema = z.enum([
  'PRIYA',
  'SHUKLA',
  'CHATURVEDI',
  'SENIOR',
  'DAD',
  'INVESTOR',
]);

export const ChoiceOptionSchema = z.object({
  label: z.string().max(32),         // Max ~5 punchy words
  shortEffect: z.string().max(36),   // e.g. "+₹250 · -10% Priya"
  cashDelta: z.number().int().min(-300).max(600),
  attendanceDelta: z.number().int().min(-12).max(18),
  priyaDelta: z.number().int().min(-20).max(30),
  perkId: PerkIdSchema,
  outcomeLine: z.string().max(90),   // Shown on Flowchart & toast
});

export const CrossroadCardSchema = z.object({
  title: z.string().max(38),
  speaker: SpeakerSchema,
  setup: z.string().max(150),        // Reads in < 3 seconds!
  choices: z.tuple([ChoiceOptionSchema, ChoiceOptionSchema]),
  alternateHint: z.string().max(70), // Locked Flowchart teaser
});

export const EndingVerdictSchema = z.object({
  headline: z.string().max(42),
  dadMessage: z.string().max(180),    // Authentic WhatsApp Hindi-English Dad text
  sharmaJiUpdate: z.string().max(110),
  campusLegendLine: z.string().max(110),
});
```

### Guardrail Node (`validateAndGuardrail`)
- If `generateStoryNode` throws, times out (`> 3500ms`), or `GEMINI_API_KEY` is unset: returns the curated milestone fallback card with `source: 'fallback'` (HTTP `200`, **zero error thrown**).
- Clamps numeric deltas even after Zod parse to defend against extreme swings.
- Strips stray markdown/quotes so Dilemma Cards & WhatsApp bubbles stay razor-clean.

---

## 2. Live Perk Engine (`PerkId → Canvas Behavior`)

Every AI choice **visibly mutates the game** — never empty flavor text:

| `PerkId` | Live Gameplay Effect | Visual Signifier on Canvas / HUD |
| :--- | :--- | :--- |
| `PRIYA_COFOUNDER_2X` | **2× order tip multiplier** + unlocks Priya cameo | Priya appears beside Serving Counter `(385, 425)` with pulsing coral heart sparkles & `"2× Co-Founder"` pill |
| `CHOTU_TURBO` | **1.4× Chotu move & craft speed** | Chotu trails golden speed dust puffs + `"TURBO"` mini badge |
| `WARDEN_CHAI_PASS` | Auto-defuses next Warden Shukla Ji raid (`+₹50` tip!) | Steaming **Chai Shield** icon glows in top HUD |
| `SURGE_PRICING` | **+40% order cash**, `1.35×` faster attendance decay | Emerald `"+40% SURGE"` floating tags on serves |
| `ATTENDANCE_SHIELD` | **50% slower attendance decay** for `45s` | Subtle royal-blue ring shield around Attendance HUD pill |
| `GOLDEN_VIP_RUSH` | Spawns **Golden VIP Alumni Investor** orders (`2.5×` cash) | Golden sparkling customers enter the queue immediately |
| `NONE` | Applies pure immediate stat deltas (`cash`, `attendance`, `priyaBond`) | Crisp floating delta pills |

---

## 3. Zero-Latency Client Prefetch Queue (`src/ai/prefetcher.ts`)

| Trigger Moment | Background Prefetch Call | Time Before Needed | Player-Facing Latency |
| :--- | :--- | :---: | :---: |
| Player clicks **`PLAY`** | `POST /api/story` → **`X1`** (`₹350`) | `~20–30s` | **`0 ms`** |
| Player selects **`X1` choice** | `POST /api/story` → **`X2`** (`₹1,100`) | `~35–45s` | **`0 ms`** |
| Player selects **`X2` choice** | `POST /api/story` → **`X3`** (`₹2,200`) | `~35–45s` | **`0 ms`** |
| Player enters **Act 4 Climax** | `POST /api/story` → **`ENDING`** | `30s` | **`0 ms`** |

- Deduplicates in-flight calls by `milestoneId`.
- `consume(milestoneId)` is **strictly synchronous**:
  - Returns `cache.get(milestoneId)` if Gemini already resolved (`source: 'gemini'`, shows tiny `"LIVE AI"` badge on the card!).
  - Otherwise instantly returns the matching curated card from `src/ai/fallbackDeck.ts` (`source: 'fallback'`) — **never a loading spinner**.

---

## 4. Interactive Story Flowchart (`YOUR TIMELINE`) DAG Spec

### Fixed 5-Column Layout (Zero Horizontal Scroll on `1280×720`)
```text
[ Col 1 ]       [ Col 2 ]         [ Col 3 ]         [ Col 4 ]         [ Col 5 ]
Start (₹100) ─►  X1 · A (Chosen) ─► X2 · A          ─► X3 · A          ─► 🏆 Power Couple Unicorn
                 X1 · B (??? )      X2 · B (Chosen)    X3 · B (Chosen)    🏍️ Solo Hostel Kingpin
                                                                          🎓 Sharma Ji Topper
                                                                          🚨 Detained by Shukla Ji
```

- **Rendering Method:** Responsive 5-column CSS Grid (`items-center`) overlaid with a crisp **SVG cubic-bezier connector layer** computed from fixed logical node anchors (zero overlapping arrows, instant resize).
- **Visual States:**
  - **Active / Chosen Path:** Solid glowing emerald/gold border (`#10B981`), solid animated SVG curve (`GSAP strokeDashoffset` draw-in on open), speaker portrait thumbnail, outcome line & perk pill.
  - **Unchosen Alternate Branch:** Dashed muted slate card (`???`), faded dashed SVG curve, reveals **`alternateHint`** on hover/click (*"What if you chose Priya's hackathon debug?"*).
  - **Locked / Unlocked Endings:** Synced with `localStorage` key `jugaad_inc_progress_v1` showing **`X / 4 Endings Unlocked`** badge so judges immediately see replay value.

---

## 5. Decoupled Canvas ↔ React/GSAP Bridge

```ts
export interface HudSnapshot {
  phase: 'TITLE' | 'PLAYING' | 'PAUSED' | 'CLIMAX' | 'ENDING';
  cash: number;
  act: 1 | 2 | 3 | 4;
  actGoal: number;
  attendance: number;       // Rounded integer 0–100
  priyaBond: number;        // Rounded integer 0–100
  carryCount: number;
  carryCap: number;
  chotuHired: boolean;
  xeroxUnlocked: boolean;
  codingUnlocked: boolean;
  activePerks: PerkId[];
  wardenWarningSec: number; // 0 when safe, >0 during countdown
  climaxSecLeft: number;    // 0 outside Act 4
  muted: boolean;
  aiLiveCount: number;      // Count of Gemini-generated cards served this run
  pendingCrossroad: { milestoneId: 'X1' | 'X2' | 'X3'; card: CrossroadCard; source: 'gemini' | 'fallback' } | null;
}
```

- **Emission Policy:** `GameEngine` calls `onSnapshot(snapshot)` at max **`12 Hz`** (every `~83ms`) **only if any field changed**, plus immediate emission on discrete state transitions (crossroad open, raid start, unlock, ending).
- **API Key Wiring:** User drops `GEMINI_API_KEY="your-key"` into `.env.local` (gitignored!) for local dev and into **Vercel Project Settings → Environment Variables** for production. Zero code edits required!
