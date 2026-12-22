# 04 — Complex Systems & Demo-Critical Risk Register

This document flags the **5 most complex, highest-impact parts** of **JUGAAD INC.** — the exact systems that separate a forgettable hackathon prototype from an **addictive, judge-winning game**.  
If you want to refine any of these further before coding, we can spin up a focused micro-spec (`05-*.md`) — keeping the discussion tight to protect the **6:00 PM IST** deadline.

---

## Priority Matrix

| # | System | Complexity | Demo / Judge Impact | Biggest Failure Mode | Target Solution |
| :- | :--- | :---: | :---: | :--- | :--- |
| **1** | **Game Feel & Dopamine Engine ("Juice")** | 🔴 High | ⭐⭐⭐⭐⭐ Critical | Floaty/stiff movement, boring item pickup, flat cash collection | Smooth acceleration + virtual joystick deadzone + wobbly spring carry-stack + exploding cash arc + magnetic vacuum w/ chain pitch-up SFX + radial pad-drain rings |
| **2** | **Decoupled 60 FPS Canvas ↔ React/GSAP Bridge** | 🟡 Medium | ⭐⭐⭐⭐⭐ Critical | React re-rendering 60×/s causing frame stutters, blurry canvas on Retina, un-paused raid during Dilemma modal | Zero `setState` in `rAF`, throttled 12 Hz snapshot emitter, clamped `dt`, DPR≤2 scaling, offscreen floor cache, pre-allocated object pools, clean `paused` freeze |
| **3** | **LangGraph + Gemini Flash-Lite 0ms Prefetch & Perks** | 🔴 High | ⭐⭐⭐⭐⭐ Critical | Waiting spinners killing pacing, broken JSON crashing modal, API key leak, meaningless choices that feel like plain text | 3-node `StateGraph` (`classify → generate → guardrail`), Zod `.withStructuredOutput`, background prefetch 1 act ahead, instant fallback deck, real `PerkId` gameplay modifiers |
| **4** | **Interactive Story Flowchart ("YOUR TIMELINE")** | 🟡 Medium | ⭐⭐⭐⭐⭐ High ("WOW") | Overlapping SVG arrows, unreadable tiny nodes on laptop screens, confusing locked branches | Clean fixed-column layered DAG (`Start → Act 1 → X1 → Act 2 → X2 → Act 3 → X3 → 4 Endings`) with responsive CSS grid + crisp SVG bezier connectors & `localStorage` persistence |
| **5** | **Autonomous Chotu AI & Warden Raid Choreography** | 🟡 Medium | ⭐⭐⭐⭐ High | Chotu getting stuck on desks/corners or idling; Warden raids feeling unfair or instantly ending the run | Simple deterministic waypoint state machine (`IDLE → GO_KETTLE → PICKUP → GO_COUNTER → SERVE → VACUUM_CASH`) with clear obstacle-free aisles + fair 4s telegraphed raids with unmistakable directional banner |

---

## Deep-Dive Checklists (What "Perfect" Looks Like for Each)

### 1. Game Feel & Dopamine Engine ("Juice")
- [ ] Movement feels snappy within the first **1 second** (`accel` + `friction` tuned so Rohan stops cleanly on pads without sliding off).
- [ ] Carrying 1–5 items creates a **visible spring-delayed wobbly tower** above/in front of Rohan.
- [ ] Serving triggers **3 synchronized payoffs**: customer happy pop + UPI two-note chime + cash bills physically **arcing & bouncing** onto the floor before magnet-flying into Rohan.
- [ ] Walking near 6 cash bills produces an **ascending musical scale** (*ding-ding-ding-DING!*).
- [ ] Upgrade pads visually **drain coins from your pocket** into the glowing ring, culminating in a crisp **confetti burst + micro screen shake**.

### 2. Decoupled 60 FPS Canvas ↔ React/GSAP Bridge
- [ ] Stable **60 FPS** in Chrome DevTools Performance tab with 0 GC spikes during Act 4 rush (max 25 customers, 60 cash bills, 100 particles).
- [ ] Razor-sharp rendering on both **1080p** and **Retina 2×** displays.
- [ ] Opening the **Dilemma Card** or **Flowchart** freezes simulation timers cleanly — no unfair raid fines while reading!
- [ ] **First frame is live** — Room 304 gently animates with rising kettle steam *behind* the crisp Title Overlay before clicking `PLAY`.

### 3. LangGraph + Gemini Flash-Lite 0ms Prefetch & Perks
- [ ] `POST /api/story` never stalls the player: prefetch fires at Act start so choices are already in memory when the cash threshold hits.
- [ ] **Every single AI choice mutates gameplay** via a validated `PerkId` (e.g., `PRIYA_COFOUNDER_2X` literally brings Priya's sparkle buff + 2× tips onto the canvas!).
- [ ] If `.env` key is absent or network drops, the **curated fallback deck** fires identically with zero errors in console.
- [ ] Prompts strictly cap text length so Dilemma Cards read in **< 3 seconds** (zero walls of text).

### 4. Interactive Story Flowchart ("YOUR TIMELINE")
- [ ] Fits cleanly inside a single `1280×720` screen with **zero horizontal scroll**.
- [ ] Clearly distinguishes:
  - **Solid glowing emerald/gold** = Path you actually took this run
  - **Soft amber highlight** = Previously unlocked ending (`localStorage`)
  - **Dashed muted slate (`???`)** = Unexplored alternate branch + short AI teaser on hover/click
- [ ] Judges instantly grasp the replayability loop inside **3 seconds** during the 90-second demo video.

### 5. Autonomous Chotu AI & Warden Raid Choreography
- [ ] Room 304 layout guarantees **wide, convex walking aisles** — zero narrow traps where Chotu or Rohan can snag.
- [ ] Chotu visibly carries Maggi/Chai bowls, drops cash on serving, and occasionally zooms with **turbo sparkles** if boosted by a story choice.
- [ ] Warden Shukla Ji raids give a **full 4.0s unmistakable telegraph** (crimson doorway siren + countdown pill + amber pulse on Hide/Adrak Chai pad).
- [ ] Touching the Hide/Chai pad turns Shukla Ji into a smiling *"Wah beta, badhiya chai!"* moment instead of a boring vanish.

---

## Pre-Code Verification & Demo Readiness Gate
Before recording the 90-second demo video:
1. Full **Act 1 → Act 4 → Ending → Flowchart → Retry** run completes cleanly in **2–3 minutes** with zero console errors.
2. Verified both **live Vercel URL** (incognito tab, no login) and **fresh public GitHub repo** (created after 11:45 AM IST, Dec 22, 2026).
3. Verified **both** AI mode (with Gemini Flash-Lite key active) and offline fallback mode.
4. Verified mobile/narrow-viewport virtual joystick responsiveness alongside WASD.
5. **90-second demo storyboard:**
   - `0:00–0:15` — Hook: Real B.Tech ₹100 UPI pain + instant **Title → PLAY** click
   - `0:15–0:35` — Act 1–2 dopamine loop: Maggi stack, UPI chime cash vacuum, unlocking Xerox & **Chotu**
   - `0:35–0:55` — **Warden Shukla Ji raid dodge** + **0ms-lag AI Life Crossroad** (Priya Co-Founder choice mutating gameplay!)
   - `0:55–1:15` — Act 4 **Exam Week Rush** climax + **Power Couple Unicorn Ending** & **Dad's WhatsApp Reply**
   - `1:15–1:30` — Reveal **Interactive Story Flowchart (`YOUR TIMELINE`)** showing unlocked vs. `???` branches + live URL callout
