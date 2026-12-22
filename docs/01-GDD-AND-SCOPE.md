# 01 — Game Design Document & Locked MVP Scope

**Project:** **JUGAAD INC.** — *From ₹100 to Campus Empire*  
**Event:** Larpathon (Dec 22, 2026) · **Submission Deadline:** **6:00 PM IST**  
**Genre:** Top-Down 2D Hostel Tycoon (*Pizza Ready / My Mini Mart* feel) + AI-Driven Branching Storyline  
**Target Run Length:** **2.5 – 3 minutes** (fast, high-dopamine, judge-friendly, built to shine in a 90-second demo video)

---

## 1. Larpathon Rubric Mapping (*Real Problem → Mechanic → How You Solve It*)

| Game Element | Real Indian B.Tech Problem | How You Solve It in Gameplay |
| :--- | :--- | :--- |
| **`₹ Cash` & Floor Pads** | It's the 20th of the month. Only **₹100** left in UPI, watery mess *lauki*, and endless Splitwise debt. | Turn everyday hostel pain points into revenue: smuggled Maggi/Chai → Lab-File Xerox → Freelance MERN/AI gigs → automated junior help. |
| **`Attendance %` Bar (75% Rule)** | **Prof. D.K. Chaturvedi** enforces the strict 75% attendance cutoff — one wrong bunk and you're detained. | Balance hustle speed with short 1.5s pit-stops at the **Biometric Study Desk** (or smart story choices like *Samosa Diplomacy*). |
| **Warden Shukla Ji Raids** | Surprise hostel room inspections confiscating electric kettles and handing out fines. | Read the **4-second telegraphed siren & red cone** and duck into the **Hide / Adrak Chai Bribe Pad** to keep operations alive. |
| **Priya Bond / Rizz Meter (`❤️`)** | Feeling broke, lonely, and stressed while everyone else seems to have their campus life sorted. | Invest time & smart choices into **Priya (CSE Crush → Potential Co-Founder)** to unlock VIP hype boosts and the **Power Couple Unicorn** ending. |
| **AI Life Crossroads & Flowchart** | Real college outcomes compound from tiny daily trade-offs — hustle vs. grades vs. relationships. | **0ms-lag prefetched Gemini Flash-Lite** dilemmas shape your live run perks and plot your unique path on an interactive **Branching Story Flowchart** (`X / 4 Endings Unlocked`). |

---

## 2. Persona & 4-Act Storyline

**Protagonist:** **Rohan** — 3rd Sem B.Tech, Room 304, **₹100** in UPI, **82%** attendance, **15%** rizz, Dad threatening to compare him to *"Sharma Ji ka Beta"*.

**Key Cast:**
- **Chotu** — Eager 1st-year junior hired at `₹600`; autonomously runs Maggi/Chai deliveries and vacuums cash.
- **Priya** — Sharp CSE topper, campus crush, and potential startup co-founder.
- **Warden Shukla Ji** — Mustachioed hostel patrol boss who hates kettles *but melts for Adrak Chai*.
- **Prof. D.K. Chaturvedi** — *"75% ya Detained!"* HOD who monitors your attendance bar.
- **Ashneer-style Alumni Judge** — Drops in during the Act 4 climax to validate your empire.

| Act | Title | Story Beat | Unlocks & Threats | Cash Target |
| :--- | :--- | :--- | :--- | :--- |
| **Act 1** | **The 2 AM Kettle Cartel** | Mess serves watery *lauki* again. Hungry hostelers bang on Room 304. Dad refuses pocket money. | **Electric Kettle** (Maggi/Chai, ₹50/order) + **Serving Counter** | `₹100 → ₹350` |
| **Act 2** | **The Lab-File Mafia** | Mid-sems tomorrow, nobody finished lab files. **Warden Shukla Ji** begins patrolling! | **Xerox & Lab-File Printer** (₹140/order) + **Hire Chotu** (`₹600`) + **Warden Raids** | `₹350 → ₹1,100` |
| **Act 3** | **The Freelance Factory** | Seniors need overnight MERN/AI projects. **Prof. Chaturvedi** warns about 75% attendance! | **Freelance Coding Desk** (₹320/order) + **Attendance Drain** + **Biometric Study Pad** | `₹1,100 → ₹2,200` |
| **Act 4** | **Shark Tank Campus (Climax)** | Shukla Ji & Chaturvedi corner Room 304 right as an **Alumni Angel Investor** walks in! | **30-Sec Exam Week Rush**: 2× customer flow, Golden VIP orders, raid + attendance pressure test | Final Verdict! |

---

## 3. Core Meters & Controls (Zero Cognitive Load)

### Three Visible HUD Meters
1. **`₹ Cash`** — Explodes into physical green bundles on the floor when you serve customers; magnetically vacuums into Rohan when he walks close.
2. **`Attendance %`** — Starts at `82%`. Slowly ticks down from Act 2 onward; danger zone `< 75%` pulses red with Prof. Chaturvedi warning. Recharge at the **Biometric Study Desk** (`1.5s` pit-stop = `+10%`).
3. **`Priya Bond / Rizz ❤️`** — `0% → 100%`. Built via life choices (*Canteen Cold Coffee treat, debugging her code, inviting her as Co-Founder*). At `≥ 70%`, grants **VIP Hype (+25% order tips)** and unlocks the *Power Couple Unicorn* ending.

### One-Hand Controls (No Manual Required)
- **Desktop:** `WASD` or `Arrow Keys`
- **Mouse / Touch:** Click-and-drag anywhere on the canvas (floating virtual joystick)
- **Auto-Interactions:** Walk onto any glowing floor pad and it **automatically** triggers:
  - *Station Pad:* Crafts & visually stacks items (Maggi bowls, Lab Files, Code Laptops) in Rohan's hands.
  - *Serving Counter:* Auto-serves matching waiting hostelers → UPI chime + exploding cash.
  - *Upgrade Pad:* Streams cash straight from your pocket (`₹350 → ₹210 → ₹0!`) → *BOOM* confetti unlock!
  - *Biometric Study Pad:* Recharges Attendance %.
  - *Hide / Adrak Chai Bribe Pad:* Evades Warden Shukla Ji's raid before the 4s siren expires.

---

## 4. Branching AI Crossroads & 4 Unlockable Endings

### 3 Major Crossroads (`₹350`, `₹1,100`, `₹2,200` Climax)
Each crossroad pauses the canvas cleanly and pops up a **0ms-lag prefetched Gemini Flash-Lite** dilemma card (2 choices with crisp stat badges + immediate gameplay perk). Examples:
- *Mess Paneer Cancelled:* **Surge-Price Maggi** (`+₹250`, `-10% Priya Bond`) vs. **Free Chai Combo** (`+15% Priya Bond`, `1.25× Chotu speed`)
- *Priya's Hackathon Bug:* **Help Debug Tonight** (`+25% Priya Bond`, `-6% Attendance`, unlocks *Co-Founder* tag) vs. **Grind Freelance Client** (`+₹450`, `-10% Priya Bond`)
- *Caught Proxy by Prof. Chaturvedi:* **Samosa Diplomacy** (`-₹150`, `+14% Attendance`) vs. **Fake Medical Slip** (`Free`, speeds up next Warden raid)

### 4 Distinct Endings (`localStorage` Tracked: `X / 4 Endings Unlocked`)
Every ending prints an **AI-Generated Dad's WhatsApp Reply** + **Sharma Ji Reaction** + **Interactive Story Flowchart** highlighting your exact path alongside locked `???` alternate branches:

| Ending | Trigger Condition | Shareable Verdict |
| :--- | :--- | :--- |
| 🏆 **Power Couple Unicorn** | Cash ≥ `₹2,500`, Priya Bond ≥ `70%`, Attendance ≥ `75%` | You & Priya co-found **Jugaad Inc.** — Dad brags to Sharma Ji! |
| 🏍️ **Solo Hostel Kingpin** | Cash ≥ `₹2,500`, Priya Bond < `70%`, Attendance ≥ `75%` | Rich in Room 304, bought a Royal Enfield, ghosted on WhatsApp. |
| 🎓 **Sharma Ji Approved Topper** | Attendance ≥ `85%`, Cash < `₹2,500` (safe/balanced path) | Prof. Chaturvedi's favorite, 6 LPA offer, wondering *"what if?"* |
| 🚨 **Detained by Shukla Ji** | Attendance < `75%` at climax **or** caught broke in a raid | Kettle confiscated, instant hilarious retry button! |

---

## 5. Strict MVP Scope Lock (IN vs. OUT)

### ✅ STRICTLY IN (Must Ship & Deploy First)
- Vite + React + TypeScript + Tailwind CSS + GSAP + HTML5 2D Canvas (60 FPS decoupled engine)
- **Single cozy Room 304 + Corridor arena** with 3 revenue stations, Chotu autonomous helper, Biometric Study Pad, and Hide/Chai Bribe Pad
- Procedural Web Audio API SFX (UPI chime, pitch-rising cash vacuum, raid siren, unlock boom, victory fanfare)
- **LangGraph + Gemini Flash-Lite** `/api/story` backend with **background prefetch (0ms lag)** + deterministic curated Indian-comedy fallback
- **Interactive Branching Story Flowchart (`YOUR TIMELINE`)** modal (accessible mid-run & on Ending Screen) showing taken path + locked `???` branches
- 4 Unlockable Endings (`localStorage`) + Dad's WhatsApp Reply ending card
- Fresh public GitHub repo + Vercel deployment + 90-second demo video + 2-sentence Devpost pitch

### ❌ STRICTLY OUT (Cut to Protect the 6:00 PM IST Deadline)
- ❌ No user accounts, login, database, or multiplayer (`localStorage` only)
- ❌ No multi-room scene transitions or tilemap editors
- ❌ No external MP3 soundtracks, 3D WebGL models, or heavy third-party sprite sheets
- ❌ No blocking AI loading spinners during active gameplay
- ❌ No 20-minute slow grind — strictly tuned for a **2.5–3 min complete run**

---

## 6. Time-Boxed Sprint Schedule (`3:10 PM` → `6:00 PM IST`)

| Window | Milestone | Deliverable |
| :--- | :--- | :--- |
| **3:10 – 3:20 PM** | Lock docs & art style | Confirm 4 docs + start scaffold |
| **3:20 – 4:35 PM** | Core MVP Build | 60 FPS Canvas tycoon + Chotu + Raids + Audio + LangGraph prefetch + Flowchart UI |
| **4:35 – 4:55 PM** | Ship & Deploy (Safe Checkpoint!) | Fresh public GitHub repo + live Vercel URL + full end-to-end playtest |
| **4:55 – 5:25 PM** | Juice & Balance Pass | Tune pacing for demo clarity, extra comedy lines, visual polish |
| **5:25 – 5:50 PM** | Submission Assets | Record 90-sec demo video + write 2-sentence Devpost pitch + submit before 6:00 PM IST |
