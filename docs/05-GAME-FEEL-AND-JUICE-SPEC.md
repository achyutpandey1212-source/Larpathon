# 05 — Game Feel & Dopamine Engine Spec ("Juice")

**Purpose:** Deep-dive engineering spec for **Complex Part #1 (Game Feel & Juice)** and **Complex Part #5 (Autonomous Chotu AI & Warden Shukla Ji Raids)**. Every coordinate, velocity, easing curve, and pool limit is locked here so implementation feels studio-grade on the very first run.

---

## 1. Logical World Coordinate System

- **Logical World Size:** `960 × 600` units (exact `16:10` aspect ratio).
- **Viewport Scaling:** Canvas fills its container cleanly at `devicePixelRatio` capped at `2` (`Math.min(window.devicePixelRatio || 1, 2)`). An **aspect-fit transform** computes `scale`, `offsetX`, and `offsetY` once on resize so hitboxes, walking aisles, and pad radii behave identically on `1280×720`, `1920×1080`, MacBook Retina, and narrow laptops.
- **Pointer Unprojection:** Mouse/touch coordinates convert straight back into logical world coordinates via `(clientX - rect.left - offsetX) / scale`.

---

## 2. Exact Room 304 Floor Coordinates & Wide Obstacle-Free Aisles

- **Playable Room Bounds (Rohan & Chotu):** `x: [70, 890]`, `y: [80, 470]`
- **Corridor Bounds (Queue & Warden Shukla Ji):** `x: [40, 920]`, `y: [470, 590]`
- **Minimum Aisle Clearance:** `≥ 110 px` everywhere (player radius = `20 px`) — **zero narrow gaps, zero corner snagging**.

| Entity / Pad | Visual Box Center `(x, y)` | Interactive Pad `(x, y)` | Pad Radius | Cost / Trigger |
| :--- | :---: | :---: | :---: | :--- |
| **Station 1: Electric Kettle** *(Maggi & Chai, `₹50`)* | `(175, 145)` | `(175, 215)` | `48` | Unlocked at Start |
| **Station 2: Xerox Lab-File Printer** *(Lab Files, `₹140`)* | `(480, 145)` | `(480, 215)` | `52` | Unlock pad **`₹350`** |
| **Station 3: Freelance Coding Desk** *(MERN/AI Gig, `₹320`)* | `(785, 145)` | `(785, 215)` | `52` | Unlock pad **`₹1,100`** |
| **Biometric Study Desk** *(`+12% Attendance`)* | `(95, 360)` | `(135, 360)` | `48` | Hold `1.5s` (repeatable) |
| **Hire Chotu Pad** *(Autonomous Junior Helper)* | — | `(310, 360)` | `48` | Unlock pad **`₹600`** |
| **Hide / Adrak Chai Bribe Pad** *(Defuses Raid)* | `(865, 360)` | `(825, 360)` | `50` | Active during Raid `WARNING` |
| **Serving Counter** *(Doorway Handoff)* | `(480, 455)` | `(480, 410)` | `58` | Auto-serves matching items |
| **Cash Pile Scatter Zone** | — | `x: [570, 680], y: [395, 450]` | — | Cash arc target after serve |
| **Customer Queue Slots** *(Up to 4 visible)* | `(400–560, 515–565)` | Corridor below counter | — | Slot 0 served first |

**Priya Cameo Spot:** When `PRIYA_COFOUNDER_2X` is active (or Priya Bond ≥ 70%), Priya stands warmly beside the counter at `(385, 425)` emitting subtle rising heart sparkles and doubling tip cash!

---

## 3. Movement & Virtual Joystick Math

- **Max Speed (`MAX_SPEED`):** `265 px/s` (Rohan)
- **Acceleration (`ACCEL`):** `2100 px/s²` (snappy start in ~0.12s)
- **Stop Damping (`FRICTION`):** `16 / s` (exponential decay `v *= Math.exp(-FRICTION * dt)` so stopping squarely on a pad feels crisp with zero ice-skating)
- **Input Blending:**
  - Keyboard (`WASD` / `Arrow Keys`) normalized to unit vector `length ≤ 1`
  - Pointer / Touch drag anywhere on canvas spawns subtle floating ring joystick:
    - **Deadzone:** `8 px` (prevents accidental drift on tap)
    - **Max Drag Radius:** `60 px` (full speed at `≥ 60 px` drag)
- **Walk Squash-and-Stretch:** Subtle `scaleX = 1 + sin(walkPhase * 2) * 0.05`, `scaleY = 1 - sin(walkPhase * 2) * 0.05` while moving; smoothly relaxes back to `1.0` when idle.

---

## 4. Carry-Stack Spring Physics

- **Base Max Capacity:** `5` items (`7` when Act 3 Freelance Desk unlocks or VIP perk applies).
- **Crafting Cadence:** Standing inside an unlocked station's pickup pad fills a crisp radial craft ring:
  - Kettle (Maggi/Chai): `0.45s` / item
  - Xerox (Lab File): `0.65s` / item
  - Coding Desk (MERN Gig): `0.85s` / item
- **Critically-Damped Wobbly Tower:**
  - Item `0` anchors to Rohan's front hands `(player.x, player.y - 22)`.
  - Each higher item `i` trails horizontally behind item `i - 1`:
    ```ts
    stackOffsetX[i] += (stackOffsetX[i - 1] - stackOffsetX[i]) * Math.min(1, dt * 16);
    const drawY = baseY - i * 14 + Math.sin(walkPhase + i * 0.4) * 2.5;
    ```
  - Gives immediate physical weight and makes carrying a towering 5-stack look hilarious and deeply satisfying!

---

## 5. Exploding Cash, Magnetic Vacuum & Musical Chain

- **Serving Payoff (3 Synchronized Hits):**
  1. Customer flashes happy burst + exits smiling with tip indicator
  2. Crisp UPI two-note chime (`sfx.serve()`) + floating text (`+₹50` or `"Paytm par ₹140 prapt hue!"`)
  3. **2–6 Cash Bundles** launch out of the counter toward the Cash Pile Scatter Zone on a **ballistic parabolic arc**:
     - Initial velocities: `vx = random(-55, 85)`, `vy = random(-35, 35)`, `vz = random(180, 260)`, gravity `g = 720`
     - **Single bounce** when `z <= 0`: `z = 0; vz = Math.abs(vz) * 0.45` (restitution `0.45`), settling flat with a faint gold glint shimmer.
- **Magnetic Vacuum:**
  - Trigger radius: **`115 px`** around Rohan (and `90 px` around Chotu).
  - Once inside radius, bundle enters `MAGNETIZED`: accelerates smoothly (`speed = Math.min(720, speed + 1400 * dt)`) straight into collector's chest.
- **Ascending Musical Chain:**
  - Each rapid pickup increments `chainCount` (resets after `0.65s` without collecting).
  - `sfx.cash(chainCount)` shifts frequency upward by **`+1 semitone`** per bundle (`Math.pow(2, Math.min(chainCount, 12) / 12)`), producing an irresistible *ding-ding-ding-DING!* cascade.

---

## 6. Upgrade Pad-Drain Mechanics

- Walking onto an **affordable** locked pad (Xerox `₹350`, Hire Chotu `₹600`, Coding Desk `₹1,100`) automatically streams cash from Rohan's pocket:
  - **Drain Rate:** `~₹450 / s` (so `₹350` unlocks in `~0.78s`, `₹1,100` in `~2.4s` — fast enough for demo videos, tactile enough to savor!)
  - **Visual Stream:** Every `0.06s`, a flying mini coin particle arcs from Rohan to the pad center.
  - **Radial Ring:** Crisp teal/emerald arc fills from `0% → 100%` alongside the live decrementing `₹` counter.
  - **Unlock Climax (`remaining === 0`):** **`6px` micro screen shake (`0.22s`)** + **30 confetti particles** + `sfx.unlock()` major-chord arpeggio + station pops in with elastic bounce (`scale 0.2 → 1.15 → 1.0`).

---

## 7. Autonomous Chotu AI State Machine

Hired at **`₹600`**. Moves cleanly down central wide lanes with **zero collision traps**:

```text
IDLE
 └─► if nearby cash bundle exists within 150px → VACUUM_NEARBY_CASH
 └─► else if carrying ≥ 1 item AND customer needs it → MOVE_TO_COUNTER
 └─► else if carrying < 3 items → MOVE_TO_KETTLE (or Xerox if unlocked & needed)
 └─► else → MOVE_TO_COUNTER

MOVE_TO_KETTLE ──► PICKUP (stacks up to 3 items, 0.55s each) ──► MOVE_TO_COUNTER
MOVE_TO_COUNTER ──► SERVE (auto-serves matching slot, spawns cash) ──► VACUUM_NEARBY_CASH
```

- **Base Speed:** `190 px/s` (`265 px/s` + golden dust trail when **`CHOTU_TURBO`** perk is active!).
- **Safeguard:** Every waypoint route stays inside `x: [140, 820], y: [215, 415]`, so Chotu **can never get stuck** behind a desk or wall.

---

## 8. Warden Shukla Ji Raid Choreography

- **Starts:** Act 2 onward (after first Xerox unlock or Crossroad `X1`).
- **Cooldown:** `26–34s` (compressed to `16s` during Act 4 Exam Week Rush; `0` raid penalties if **`WARDEN_CHAI_PASS`** is held).
- **Phase 1 — `WARNING` (`4.0s`):**
  - Doorway corridor flashes pulsing crimson border + directional alert banner (`"SHUKLA JI INCOMING! 3.8s"`).
  - Comedic muted siren pulse (`sfx.raidSiren()`).
  - **Hide / Adrak Chai Bribe Pad** `(825, 360)` pulses bright amber with bouncing arrow beacon.
- **Phase 2 — `PATROL` (`3.5s`):**
  - Mustachioed Warden Shukla Ji marches left-to-right across the corridor `(80 → 880, y = 525)` sweeping a translucent **red flashlight cone**.
- **Resolution:**
  - **Player reached Hide/Chai Pad during `WARNING`** (or has `WARDEN_CHAI_PASS` auto-consume):
    - Shukla pauses smiling! Floating toast: `"Wah beta, badhiya adrak chai!"` + **`+₹50` goodwill tip** + `sfx.bribeEscape()` + `raidsDodged++`.
  - **Player caught exposed:**
    - `-₹250` confiscation fine + `8px` screen shake + crimson flash.
    - If `cash < ₹50` AND `attendance < 75%` → triggers Ending 4 (**`Detained by Shukla Ji`**)!

---

## 9. Act 4 Climax: 30-Second "Shark Tank Campus" Rush

Triggered after completing Crossroad `X3` (or reaching `₹2,200` cash):
- **Duration:** `30.0s` crisp countdown pill at top center.
- **Modifiers:** Customer spawn rate `2×`, **Golden VIP Alumni Investor** orders worth `2.5×` cash, active attendance decay, and **1 dramatic final Warden raid** at `t = 15s`.
- **Completion (`t = 0`):** Plays celebratory flash, freezes simulation, evaluates final Ending condition (Section 4 of `01-GDD-AND-SCOPE.md`), consumes prefetched **AI Ending Verdict + Dad's WhatsApp Reply**, unlocks the ending in `localStorage`, and reveals the **Ending Card + Interactive Story Flowchart**!
