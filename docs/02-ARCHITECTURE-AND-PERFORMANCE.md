# 02 — Technical Architecture, 60 FPS Engine & LangGraph AI Pipeline

**Non-Negotiable Goal:** Locked, silky-smooth **60 FPS** canvas gameplay + **0ms player-facing AI latency** + zero React re-render jitter + reliable Vercel deployment.

---

## 1. Tech Stack

| Layer | Choice | Why |
| :--- | :--- | :--- |
| **Build & UI** | **Vite + React + TypeScript + Tailwind CSS** | Instant HMR, type safety across engine/AI schemas, rapid crisp HUD styling |
| **UI Motion** | **GSAP** | Smooth Dilemma Card reveals, pad-unlock celebrations, Story Flowchart node animations, WhatsApp Ending Card stagger |
| **Game Simulation** | **HTML5 2D Canvas (Decoupled TS Class)** | Zero React overhead per frame, Retina crispness via `devicePixelRatio`, full control over shadows & juice |
| **Audio** | **Procedural Web Audio API** | Zero external MP3s, instant load, dynamic pitch-scaling for cash vacuum chains |
| **AI Orchestration** | **LangGraph (`@langchain/langgraph`) + Gemini Flash-Lite (`@langchain/google-genai`)** | Explicit stateful graph with structured Zod output, guardrail validation, and deterministic fallback |
| **Hosting** | **Vercel** (static Vite dist + `/api/story` serverless function) | Instant shareable browser link for judges, keeps `GEMINI_API_KEY` strictly server-side |

---

## 2. Decoupled 60 FPS Performance Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    React Shell (HUD)                    │
│  Cash · Attendance · Priya Bond · Raid Pill · Modals    │
│        ▲                                     │          │
│        │ Throttled Snapshot (10–15 Hz        │ Commands │
│        │ or dirty-checked integer change)    ▼          │
├─────────────────────────────────────────────────────────┤
│               GameEngine (Pure TypeScript)              │
│  requestAnimationFrame(dt clamped <= 0.05s)             │
│  • Input (WASD/Arrows + Virtual Joystick)               │
│  • Physics, Collision, Carry-Stack Springs              │
│  • Autonomous Chotu AI & Customer Queue                 │
│  • Warden Shukla Ji Raid State Machine                  │
│  • Object Pools (Cash, Particles, Floating Text)        │
│  • Offscreen Cached Static Floor + Dynamic Layer Render │
└─────────────────────────────────────────────────────────┘
```

### Mandatory Performance Guardrails
1. **ZERO `setState` inside `requestAnimationFrame`:** All mutable entity positions, timers, particle arrays, and spring velocities live strictly inside `GameEngine` (referenced via `useRef` in React).
2. **Throttled Dirty-Checked HUD Snapshots:** React only receives an immutable `HudSnapshot` when an integer HUD value changes or at max `12 Hz` — eliminating reconciliation overhead during busy cash explosions.
3. **Clamped Delta-Time (`dt`):** `const dt = Math.min((now - last) / 1000, 0.05)` ensures identical movement speed across 60Hz, 120Hz, and 144Hz monitors and prevents teleporting after tab-switching.
4. **Retina DPR Scaling:** ResizeObserver sets `canvas.width = Math.floor(w * Math.min(window.devicePixelRatio || 1, 2))` and scales the 2D context once per resize. Capping DPR at `2` keeps high-DPI laptops razor-sharp without wasting GPU fill-rate.
5. **Offscreen Static Background Cache:** Room 304's tiled floor, rugs, corridor doorway, walls, posters, and desk footprints are drawn **once** onto an offscreen canvas (regenerated only on resize). Each frame does a single `ctx.drawImage(bgCache, 0, 0)` instead of hundreds of tile draw calls.
6. **Pre-Allocated Object Pools:** Fixed-size pools for:
   - `CashBundle` (`max 80`)
   - `Particle` — steam, confetti, sparkles, sweat drops (`max 160`)
   - `FloatingText` — `+₹60!`, `"₹50 prapt hue!"`, `"Attendance -2%"` (`max 24`)
   Reusing pool slots eliminates garbage-collection frame drops during the Act 4 Exam Week Rush.
7. **Clean Pause/Resume:** When a Dilemma Card or the Story Flowchart opens, the simulation sets `paused = true` (stops game timers/raids cleanly while keeping idle steam/UI gorgeous) and resets `lastTimestamp` on resume.

---

## 3. LangGraph Zero-Latency Prefetch AI Pipeline (`/api/story`)

### Backend `StateGraph` Design (3 Deterministic Nodes)

```
  [Request: playerState + milestoneId]
                   │
                   ▼
   ┌───────────────────────────────┐
   │  1. classifyPlayerState       │  Computes playstyle tags:
   │     (Pure TS logic)           │  e.g. 'RISKY_HUSTLER', 'BROKE_ROMANTIC',
   └───────────────┬───────────────┘  'ATTENDANCE_DANGER', 'SAFE_TOPPER'
                   │
                   ▼
   ┌───────────────────────────────┐
   │  2. generateStoryNode         │  Calls Gemini Flash-Lite via
   │     (Gemini Flash-Lite + Zod) │  .withStructuredOutput(StoryCardSchema)
   │     Timeout: 3.5s             │  Prompt tailored with Indian B.Tech comedy
   └───────────────┬───────────────┘
                   │
                   ▼
   ┌───────────────────────────────┐
   │  3. validateAndGuardrail      │  Checks text length (concise!), clamps stat
   │     (Pure TS safety net)      │  deltas, validates PerkEnum; swaps in
   └───────────────┬───────────────┘  curated fallback if LLM fails/times out
                   │
                   ▼
         [Structured JSON Card]
```

### Strict Zod Output Schema (`src/ai/schema.ts`)
```ts
export type PerkId =
  | 'NONE'
  | 'PRIYA_COFOUNDER_2X'   // +2x tip multiplier + Priya avatar boost
  | 'CHOTU_TURBO'          // Chotu moves 1.4x faster
  | 'WARDEN_CHAI_PASS'     // Next raid auto-defused with Adrak Chai
  | 'SURGE_PRICING'        // +40% order cash, faster attendance drain
  | 'ATTENDANCE_SHIELD'    // Slower attendance decay for 45s
  | 'GOLDEN_VIP_RUSH';     // Spawns extra golden VIP customers

// Each Crossroad returns:
// - title (max 5 words)
// - speaker ('PRIYA' | 'SHUKLA' | 'CHATURVEDI' | 'SENIOR' | 'DAD' | 'INVESTOR')
// - setup (max 22 punchy words)
// - choices: [ChoiceA, ChoiceB] each with:
//     label (max 5 words), shortEffect, cashDelta, attendanceDelta, priyaDelta, perkId, outcomeLine
// - alternateHint (short teaser shown on locked Flowchart node: "What if you chose...?")
```

### Client Zero-Lag Prefetch Strategy (`src/ai/prefetcher.ts`)
- **On Run Start (`t = 0s`):** Immediately fires background `POST /api/story` for **Crossroad 1** (`₹350` milestone). Player has ~20–30s of active gameplay before reaching `₹350` → card arrives **well before it's needed (0ms perceived latency)**.
- **After Choice `N` is picked:** Immediately fires background prefetch for **Crossroad `N+1`** passing the updated `choiceHistory`, `playstyle`, and current meters.
- **On entering Act 4 Climax:** Prefetches the personalized **Ending Verdict + Dad's WhatsApp Reply + Sharma Ji Reaction** using the complete decision trail.
- **Bulletproof Fallback:** Every milestone already has a hilarious, hand-crafted **instant fallback card** compiled into the client bundle (`src/ai/fallbackDeck.ts`). If the network is offline, API key is missing, or the background call hasn't resolved at the exact millisecond the player crosses the milestone, the fallback renders instantaneously — **never a spinner, never a broken demo**.

### Dual-Mode Dev / Production Routing
- A single shared handler (`api/storyHandler.ts`) powers:
  - **Local Dev:** Vite custom middleware inside `vite.config.ts` mounting `POST /api/story`
  - **Production:** Vercel Serverless Function `api/story.ts`
- `GEMINI_API_KEY` stays strictly in `.env.local` (dev) and Vercel Environment Variables (prod) — **never exposed in client JS**.

---

## 4. Target Folder Structure

```text
c:\Users\Achyut\Desktop\Larpathon\
├── api/
│   ├── story.ts                    # Vercel serverless entrypoint
│   └── storyHandler.ts             # Shared LangGraph + Gemini Flash-Lite pipeline
├── docs/                           # Locked pre-implementation docs (01–04)
├── src/
│   ├── ai/
│   │   ├── schema.ts               # Shared Zod schemas & PerkId types
│   │   ├── fallbackDeck.ts         # Curated Indian B.Tech comedy deck (instant fallback)
│   │   └── prefetcher.ts           # Zero-latency background prefetch queue
│   ├── audio/
│   │   └── sfx.ts                  # Procedural Web Audio API sound engine
│   ├── engine/
│   │   ├── types.ts                # Mutable simulation types & HudSnapshot
│   │   ├── constants.ts            # Room 304 layout, costs, tuning constants
│   │   ├── pools.ts                # Pre-allocated Cash, Particle & FloatingText pools
│   │   ├── sprites.ts              # Procedural Retina vector draw helpers + bg cache
│   │   └── GameEngine.ts           # Fixed-dt loop, physics, Chotu AI, Raids, input
│   ├── components/
│   │   ├── TitleOverlay.tsx        # Crisp launch screen + PLAY CTA + endings badge
│   │   ├── HudBar.tsx              # Cash, Attendance, Priya Bond, Act badge, Timeline btn
│   │   ├── DilemmaModal.tsx        # GSAP 2-choice AI Crossroad card
│   │   ├── FlowchartModal.tsx      # Interactive SVG/CSS branching story tree
│   │   ├── EndingModal.tsx         # Dad's WhatsApp Reply + Shareable Report Card
│   │   └── VirtualJoystick.tsx     # Subtle touch/mouse drag indicator
│   ├── storage/
│   │   └── progress.ts             # localStorage unlocked endings (X / 4) & best runs
│   ├── App.tsx                     # Thin React orchestrator mounting Canvas + overlays
│   ├── main.tsx
│   └── index.css
├── vite.config.ts                  # Includes /api/story dev middleware
└── package.json
```
