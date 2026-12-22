# 07 — Phased Development Roadmap & Launch Plan

**Target Deadline:** **6:00 PM IST (Dec 22, 2026)**  
Each major complex system gets its **own isolated phase**, acceptance test, and clean checkpoint so performance stays locked at **60 FPS** and nothing blocks submission.

---

## Stack Alignment Note
- **Locked Active Stack:** **Vite + React + TypeScript + Tailwind CSS + GSAP + HTML5 2D Canvas (60 FPS) + LangGraph (`@langchain/langgraph`) + LangChain Google GenAI (`gemini-2.5-flash-lite`) + Zod + Procedural Web Audio API + Vercel Serverless (`/api/story`)**.
- **Consciously Skipped for This 6-Hour Sprint:** *MongoDB* (replaced by instant zero-latency `localStorage` for `X/4 Endings`) and *n8n* (replaced by in-process **LangGraph** `StateGraph` inside `/api/story` so there is zero external webhook latency or infra fragility during judge playtests).

---

## The 6 Development Phases

### Phase 1 — Project Scaffold, Retina Canvas Shell, Asset Wiring & Audio Engine `(~15 mins)`
- **Focus:** Clean foundation & instant live frame.
- **Key Files:** `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/engine/constants.ts`, `src/engine/types.ts`, `src/engine/pools.ts`, `src/audio/sfx.ts`, `public/assets/*`
- **Done When:** `npm run dev` renders the crisp DPR-scaled warm Room 304 offscreen floor cache at 60 FPS with our Title Overlay (`title-banner.png`) and working Web Audio mute toggle.

### Phase 2 — Game Feel & Dopamine Engine ("Juice") `(~25 mins)` *(Complex Part #1)*
- **Focus:** Making walking, stacking, serving, vacuuming cash, and unlocking pads feel **addictively smooth**.
- **Key Files:** `src/engine/sprites.ts`, `src/engine/GameEngine.ts`, `src/components/VirtualJoystick.tsx`
- **Features:** WASD/Arrow + floating virtual joystick, acceleration/damping, spring-delayed wobbly carry stack, Kettle/Xerox/Coding stations, customer queue, ballistic exploding cash, magnetic vacuum + semitone pitch-climb SFX, radial pad-drain rings, confetti & micro screen shake.
- **Done When:** Walking → crafting Maggi → serving → vacuuming cash → unlocking Xerox (`₹350`) feels genuinely joyful in the first 15 seconds.

### Phase 3 — Autonomous Chotu AI, Warden Raids, 75% Attendance & Act 4 Climax `(~20 mins)` *(Complex Part #5)*
- **Focus:** Real B.Tech tension, comedy, and full playable **Act 1 → Act 4 → Ending** arc.
- **Key Files:** `src/engine/GameEngine.ts`, `src/storage/progress.ts`
- **Features:** Chotu autonomous waypoint state machine (`₹600`), 4.0s telegraphed Warden Shukla Ji raids + Hide/Adrak Chai Bribe Pad, Prof. Chaturvedi 75% attendance decay + Biometric Study Pad, 30s **Act 4 Shark Tank Campus Rush**, Golden VIP Alumni Investor, and 4 Ending evaluators persisted in `localStorage`.
- **Done When:** Full run completes start-to-finish in ~2.5 mins with Chotu visibly helping and never snagging on desks.

### Phase 4 — LangGraph + Gemini Flash-Lite 0ms Prefetch Pipeline & Perk Engine `(~20 mins)` *(Complex Part #3)*
- **Focus:** On-the-spot unique AI life choices with **zero lag** and **real gameplay mutations**.
- **Key Files:** `src/ai/schema.ts`, `src/ai/fallbackDeck.ts`, `src/ai/prefetcher.ts`, `api/storyHandler.ts`, `api/story.ts`, `vite.config.ts` (`/api/story` middleware)
- **Features:** 3-node LangGraph `StateGraph` (`classifyPlayerState → generateStoryNode → validateAndGuardrail`), strict Zod schemas, 3.5s AbortController timeout, instant curated Indian comedy fallback deck, background prefetch queue, and live `PerkId` hooks inside `GameEngine` (`PRIYA_COFOUNDER_2X`, `CHOTU_TURBO`, `WARDEN_CHAI_PASS`, `SURGE_PRICING`, `ATTENDANCE_SHIELD`, `GOLDEN_VIP_RUSH`).
- **Done When:** Both live Gemini mode (with `.env.local` key) AND offline fallback mode deliver 0ms-latency cards that visibly change the canvas!

### Phase 5 — GSAP HUD, Portrait Dilemma Cards, Story Flowchart & WhatsApp Ending `(~20 mins)` *(Complex Parts #2 & #4)*
- **Focus:** Studio-grade UI polish that makes judges say *"WHOA"* inside 3 seconds.
- **Key Files:** `src/components/HudBar.tsx`, `src/components/TitleOverlay.tsx`, `src/components/DilemmaModal.tsx`, `src/components/FlowchartModal.tsx`, `src/components/EndingModal.tsx`, `src/App.tsx`
- **Features:** Minimal top HUD with tabular numerals, **custom portrait avatars** (`rohan.png`, `priya.png`, `shukla.png`, `chaturvedi.png`, `dad.png`, `investor.png`) in GSAP-animated Dilemma Cards (`1`/`2` keyboard shortcuts), responsive 5-column SVG-connected **`YOUR TIMELINE` Story Flowchart** (`X / 4 Endings Unlocked` + `???` teasers), and authentic **Papa Ji WhatsApp Ending Card**.
- **Done When:** Zero HUD jitter at 60 FPS, clean pause/resume on modals, and entire Flowchart fits cleanly on `1280×720` with zero scroll.

### Phase 6 — Playtest, API Key Wire, GitHub Repo, Vercel Deploy & 90-Sec Demo `(~25 mins)`
- **Focus:** Safe ship before **6:00 PM IST**.
- **Checklist:**
  1. `npm run build` passes cleanly with zero TypeScript errors.
  2. Wire `GEMINI_API_KEY` into `.env.local` (never committed!) and Vercel Environment Variables.
  3. Create fresh public GitHub repo (after 11:45 AM IST Dec 22, 2026) and push.
  4. Deploy to Vercel and test live incognito browser link (no login required!).
  5. Record crisp **90-second demo video** + submit **2-sentence Devpost pitch**.

---

## Simple API Key Wiring (Done Once at the End)
```env
# Local: c:\Users\Achyut\Desktop\Larpathon\.env.local (gitignored)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash-lite
```
*(Mirror the exact same `GEMINI_API_KEY` in Vercel → Project Settings → Environment Variables.)*
