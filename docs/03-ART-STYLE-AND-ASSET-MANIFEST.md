# 03 — Art Direction & Complete Asset Manifest

**Design Principle:** *Lowest Cognitive Load + Instant Visual Readability + Maximum Tactile Dopamine.*  
A judge watching the 90-second demo video (or playing cold for 10 seconds) should immediately know: **who they are, where to walk, what pays money, and when danger hits — without reading a single paragraph.**

---

## 1. Art Style Comparison & Recommendation

| Option | Look & Feel | Cognitive Load | Speed & Cohesion | Verdict |
| :--- | :--- | :--- | :--- | :--- |
| **Option 1: "Warm Tactile Indie Toybox"** *(Recommended)* | Rounded top-down 2.5D vector art (*Pizza Ready / Overcooked* meets cozy Indian hostel). Warm cream/terracotta/chai floors contrasted with glowing neon-emerald cash, cyan upgrade pads, and crimson raid cones. Soft contact shadows + squash-and-stretch animations. | **Lowest** — instant figure-ground separation | **Fastest & 100% cohesive** — Retina-crisp at any screen size, zero broken PNGs, zero loading time | **✅ LOCK RECOMMENDED** |
| **Option 2: Retro 16-Bit Pixel Art** | Classic SNES/GBA hostel sprites | Medium — busy textures can blur in compressed video | Slower — hard to source matching Indian props (Maggi, lab file, Chaturvedi, Priya) | ❌ Skip |
| **Option 3: Flat Neon / Wireframe** | Dark cyberpunk boxes & glowing outlines | Low | Very fast, but cold — lacks cozy Indian hostel humor & emotional charm | ❌ Skip |

### Locked Color Palette (*Warm Tactile Indie Toybox*)
- **Room 304 Floor:** Warm Sand Cream (`#F5ECD7`) with subtle checkered grout (`#EADBC0`) + Woven Hostel Rug (`#C86D51` terracotta accent)
- **Corridor Floor:** Cool Slate Tile (`#DFE6EC`) so the hallway visually separates from your room
- **Walls & Trim:** Deep Espresso / Teak Wood (`#3D2B1F` outer trim, `#6F4E37` warm wood desks)
- **Cash & Success (High Contrast Pop):** UPI Emerald (`#10B981`) + Gold Coins/VIP (`#F59E0B`)
- **Action / Upgrade Pads:** Bright Teal/Mint (`#06B6D4` / `#10B981` pulsing ring)
- **Attendance / Study:** Academic Royal Blue (`#3B82F6`)
- **Priya / Rizz:** Warm Coral Rose (`#F43F5E`)
- **Warden Raid Danger:** Siren Crimson (`#EF4444` sweeping vision cone + flashing vignette)
- **Text / UI Surfaces:** Soft Off-White Cards (`#FFFBF2`), Dark Ink (`#1F2937`), WhatsApp Header Green (`#075E54`) on the Ending Card

### Typography
- **Display / Titles / Big Cash Numbers:** `Fredoka` or `Plus Jakarta Sans` (800 ExtraBold) — playful, rounded, indie-game energy
- **UI / Story Cards / Badges:** `Inter` / `Plus Jakarta Sans` (500–700) — razor-sharp legibility at small sizes
- **Monospace Tags (`₹`, `%`, Flowchart IDs):** `JetBrains Mono` / tabular numerals so ticking cash never shifts layout width

---

## 2. Asset Arrangement Strategy (Zero-Latency, Zero Broken Assets)

To ship a top-notch, cohesive look **inside our 90-minute build window** without external asset hunting delays:

1. **Layer 1 — Gameplay Canvas (100% Procedural Retina Vector Sprites):**
   - Every character, desk, prop, cash bundle, and particle is drawn via dedicated modular functions in `src/engine/sprites.ts` with rounded strokes, warm shading highlights, and soft oval contact shadows.
   - Static room geometry (floor tiles, rug, bed frame, posters, walls) is baked **once** into an **offscreen canvas cache** for zero per-frame overhead.
   - Benefit: **Zero network fetches, zero mismatched styles, infinite Retina sharpness, live squash-and-stretch & wobble physics!**
2. **Layer 2 — UI / Story Cards / Hero & Portraits (Generated Cohesive Art Pack + Tailwind + GSAP):**
   - **7 custom matching *Warm Tactile Indie Toybox* illustrations are generated and arranged inside `public/assets/`** (indexed in `public/assets/ASSET-INDEX.json`):
     - ✅ `/assets/hero/title-banner.jpg` — Widescreen 16:9 key art for Title Overlay & Devpost cover
     - ✅ `/assets/portraits/rohan.jpg` — Rohan (protagonist)
     - ✅ `/assets/portraits/priya.jpg` — Priya (CSE crush / co-founder)
     - ✅ `/assets/portraits/shukla.jpg` — Warden Shukla Ji
     - ✅ `/assets/portraits/chaturvedi.jpg` — Prof. D.K. Chaturvedi
     - ✅ `/assets/portraits/dad.jpg` — Papa Ji (WhatsApp DP on Ending Card)
     - ✅ `/assets/portraits/investor.jpg` — Alumni Angel Investor (Act 4 Shark Tank Campus)
   - Dilemma Cards, Flowchart nodes, HUD badges, and the WhatsApp Ending Card render these crisp cached images alongside Tailwind/GSAP styling.
3. **Layer 3 — Sound Effects (100% Procedural Web Audio API):**
   - Zero `.mp3` or `.wav` files to host or preload. Unlocked cleanly on first pointer/key gesture with a visible mute toggle in the HUD.

---

## 3. Complete Itemized Asset & Material Manifest

### A. Characters & Avatars (`sprites.ts` + SVG Card Portraits)
| Item | Role | Key Visual Silhouette & Details | Source |
| :--- | :--- | :--- | :--- |
| **Rohan (Player)** | Protagonist | Top-down rounded hoodie (vibrant coral-indigo), dark hair tuft, sneakers, soft shadow, squash-stretch walk bob, arms holding wobbly item stack | Procedural Canvas + SVG Avatar |
| **Chotu (Helper)** | Hired 1st-Year Junior | Slightly smaller scale, mustard-yellow tee, energetic speed dust puffs, cap/headband, mini carry stack | Procedural Canvas |
| **Priya (Crush / Co-Founder)** | Story VIP / Cameo | Stylish pastel-rose kurta/jacket, dark ponytail, tiny heart sparkle aura when Bond ≥ 50%, appears on VIP cameo & Co-Founder boost | Procedural Canvas + SVG Avatar |
| **Hosteler Customers (3 variants)** | Waiting queue | Varied tee colors (teal, olive, slate), glasses/messy hair tweaks, patience ring arc, speech bubble icon showing desired item | Procedural Canvas |
| **Warden Shukla Ji** | Raid Threat | Khaki/safari shirt, unmistakable thick curled mustache, round belly, clipboard/whistle, **sweeping red flashlight cone** | Procedural Canvas + SVG Avatar |
| **Prof. D.K. Chaturvedi** | Attendance Enforcer | Formal grey shirt, spectacles, attendance register, strict eyebrow icon (appears in HUD warnings & Dilemma cards) | SVG Avatar + HUD Badge |
| **Dad (Ending Card)** | Emotional Payoff | Classic WhatsApp contact DP (smiling Indian dad w/ glasses), delivers AI-generated message + Sharma Ji verdict | SVG Avatar |
| **Alumni Angel Investor** | Act 4 VIP | Sleek dark blazer, sunglasses/sharp hair, golden briefcase icon, triggers VIP tip burst | Procedural Canvas + SVG Avatar |

### B. Room 304 Environment & Interactive Stations
| Item | Position / State | Visual Cue |
| :--- | :--- | :--- |
| **Hostel Room Floor & Rug** | Static (Offscreen Cache) | Warm cream tiles + subtle grout + terracotta rug + study mat + poster decals (*"75% ya Detained"*, *"Maggi > Mess"*) |
| **Corridor & Doorway** | Bottom edge (Offscreen Cache) | Cool slate tiles + wooden door frame marking queue entry + Warden patrol lane |
| **Station 1: Electric Kettle** | Top-Left (Unlocked Act 1) | Countertop, glowing blue-orange kettle coil, rising white steam puffs, golden Maggi bowl tray |
| **Station 2: Xerox & Lab-File Printer** | Top-Center (`₹350` Pad → Unlock) | Chunky office printer, blinking green LED, animated paper output slot, neat file stacks |
| **Station 3: Freelance Coding Desk** | Top-Right (`₹1,100` Pad → Unlock) | Dual-tone wooden desk, glowing laptop screen (`</>` tint), RGB coffee mug |
| **Serving Counter** | Bottom-Center | L-shaped wood counter, UPI QR standee icon (subtle blue/green), waiting mat lane |
| **Biometric Study Desk** | Left-Middle | Academic blue glowing pad, open notebook + thumbprint scanner glow, `+Attendance %` ring |
| **Hide / Adrak Chai Bribe Pad** | Right-Middle | Cozy blanket/cupboard nook + small steaming *Adrak Chai* icon, glows bright amber during raids |
| **Hire Chotu Pad** | Center-Left (`₹600` Pad) | Pulsing teal dashed circle with mini worker badge + live draining `₹` counter |

### C. Stackable Carry Props & Collectibles
| Item | Earned From | Visual Detail |
| :--- | :--- | :--- |
| **Masala Maggi / Chai Bowl** | Electric Kettle | Warm yellow bowl with curly noodle lines & steam dot (₹50 base) |
| **Spiral-Bound Lab File** | Xerox Printer | Crisp white sheet stack with colored spiral edge & red stamp dot (₹140 base) |
| **Freelance Code Module** | Coding Desk | Sleek mini silver-cyan laptop/chip icon with glowing screen edge (₹320 base) |
| **Cash Bundles (`₹`)** | Served orders | Emerald rectangular bill stacks with white band + gold shine glint; arc-bounce out of counter, magnet-fly into player |
| **Golden VIP Cash Stack** | Act 4 / Priya Hype | Glowing amber-gold thick bundle worth 2×–3× |

### D. VFX, Signifiers & Floating Feedback (Object-Pooled)
- **Steam Puffs** (kettle & Adrak Chai), **Dust Puffs** (footsteps & Chotu turbo), **Confetti Burst** (pad unlocks & victory)
- **Sparkles / Hearts** (Priya Bond gain, Co-Founder VIP aura), **Sweat Drops** (Attendance < 78% or low patience)
- **Floating World Texts:** `+₹50`, `+₹140!`, `"Paytm par ₹50 prapt hue!"`, `"+10% Att"`, `"CHAI BRIBE!"`, `"DETAINED?"`
- **Pad Drain Arc:** Radial progress fill around every upgrade/study/hide pad showing exact remaining ₹ or hold time
- **Raid Warning Overlay:** Sweeping crimson corridor flash + directional footsteps banner (`"SHUKLA JI INCOMING! 3.2s"`)
- **Subtle Screen Shake:** Triggered on station unlocks, raid escape, and Act 4 climax start

### E. UI / HUD & Meta Elements (React + Tailwind + GSAP)
- **Title Overlay:** Bold **JUGAAD INC.** logo badge, 1-line subtitle (*"From ₹100 to Campus Empire"*), floating live animated Room 304 behind it, big `PLAY` CTA, `X / 4 Endings` badge
- **Minimal Top HUD:** `₹ Cash` pill (with Act goal progress bar), `Attendance %` pill (pulses red < 75%), `Priya ❤️` pill, `Timeline` (Flowchart) button, `Audio` mute button
- **AI Dilemma Modal:** Compact 2-choice card with speaker avatar, witty 1–2 line setup, clear stat pills (`+₹250`, `-10% ❤️`, `Perk badge`), keyboard shortcuts `1` / `2`
- **Interactive Story Flowchart Modal (`YOUR TIMELINE`):** Responsive DAG showing taken nodes (glowing emerald/gold), unchosen alternate branches (`???` locked dashed nodes + AI teaser hint), and ending nodes (`1/4` to `4/4`)
- **Ending Card (WhatsApp Style):** Authentic green-header **Papa Ji** WhatsApp chat bubble with AI-generated reaction + Sharma Ji status line + Run Stats + `View Flowchart` + `Play Again`

### F. Procedural Audio SFX Manifest (`src/audio/sfx.ts`)
| Sound ID | Trigger | Synth Recipe |
| :--- | :--- | :--- |
| `pickup` | Stack item added | Soft ascending wood-pop marimba blip |
| `serve` | Order handed off | Crisp double chime (*UPI-inspired pleasant two-note ding*) |
| `cash` | Vacuum cash bundle | Bright coin ping with **chain pitch climb** (+1 semitone per rapid grab!) |
| `unlock` | Upgrade pad hits ₹0 | Warm major-chord arpeggio + soft thump boom |
| `raidSiren` | Warden approaches | Low comedic muted-alarm pulse (short, non-annoying) |
| `bribeEscape` | Hide/Chai pad success | Relief whoosh + bright bell |
| `attendanceUp` | Biometric scan tick | Quick futuristic clean beep |
| `choiceOpen` | AI Crossroad pops | Soft card swoosh + chime |
| `victory` | Game won | Celebratory 5-note synth fanfare |
| `detained` | Ending 4 loss | Playful descending trombone-style buzz |
