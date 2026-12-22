# 08 — STORY BIBLE: *JUGAAD — The ₹48,000 Semester*

> **Genre:** Pokémon Emerald / FireRed-style **2D top-down story RPG** (tile overworld, NPCs, double-bordered dialogue boxes, turn-based confrontations) set on an Indian engineering campus.
> **Logline:** A second-year ECE student has **30 days to raise ₹48,000** for his semester tuition or be deregistered. Along the way he navigates 75% attendance pressure, a wealthy rival, a strict chief warden, and a growing bond with a classmate whose future he refuses to derail.
> **Tone:** Grounded, mature campus drama (*Kota Factory / Pitchers* register). Natural English with restrained, grammatically accurate Hindi phrases. No caricatures, no exclamation spam, no fourth-wall tutorial prompts inside character speech.
> **Theme:** *"Don't carry everything alone."* Rohan's flaw is hiding his troubles and trying to absorb every cost solo. Every ending turns on whether he lets people in.

---

## 1. Real Problem → Game Mechanic

| Real B.Tech Problem | In-Game Mechanic | How You Handle It |
| :--- | :--- | :--- |
| Fee deadline, tight monthly budget | **₹ Fee Meter** (₹0 → ₹48,000) + **30-Day Clock** | Night shifts, lab-file prints, delivery deals, Conclave pitch |
| 75% attendance rule | **Attendance %** + **Departmental Viva** vs Prof. Chaturvedi | Revise at the study desk, answer honestly under pressure |
| Senior intimidation | **Quad Confrontation** vs Raghav | Cite policy, rally witnesses, stay calm |
| Hostel inspections (kettle ban) | **Warden Inspection** vs Chief Warden R.K. Shukla | Own up plainly, offer ginger tea, avoid flimsy excuses |
| Ambition vs personal bond | **Priya Bond %** + lab & rain scenes | Show up, stay honest, decide whether to co-found or step back |
| Placement rejections & burnout | **Harsh Gill terrace scene** (2:40 AM) | Show up for a friend when he stops replying |
| Hiding financial strain from parents | **Incoming call from Kanpur** (Rajesh Verma) | Keep hiding it or finally tell the full truth |
| Authorship & broken trust | **3-lead investigation + Jury Review** vs Kabir | Gather leads, forgive or separate, present `git` timestamps |

---

## 2. The Cast

| Character | Display Name | Role | Twist / Arc |
| :--- | :--- | :--- | :--- |
| `ROHAN` | **Rohan Verma** | 2nd Year ECE · Block B | Lied to his father about a tuition waiver → learns to share the weight |
| `PRIYA` | **Priya Nair** | 2nd Year CSE · Embedded Systems | Parents financed her US applications; she wants to test her build in India first |
| `CHOTU` | **Aman Yadav** | 1st Year ECE · Patna | Mother admitted in hospital; took Kabir's ₹30,000 in exchange for Priya's firmware → redemption arc |
| `KABIR` | **Kabir Malhotra** | 3rd Year CSE · Malhotra Notes | Pressured brutally by his father → rival with optional redemption |
| `SHUKLA` | **R.K. Shukla** | Chief Warden · Batch of ’96 | Lived in Room 304 in 1996; hid the kettle to neutralize Kabir's formal complaint |
| `CHATURVEDI` | **Prof. D.K. Chaturvedi** | Head of Department, ECE | Detained once himself in 2nd year; signs a Merit-cum-Means waiver for honest students |
| `BUNTY` | **Harsh Gill** | 4th Year Mechanical | Eleven placement rejections; emotional heart of Chapter 3 |
| `DAD` | **Papa (Rajesh Verma)** | Verma Electronics · Kanpur | Flood damaged the shop; sells his Bajaj Chetak to send ₹6,000 |
| `INVESTOR` | **Vikram Rao** | Managing Partner, Rao Ventures · ’96 | Shukla's junior partner from Room 304, 1996 |
| `RAMESH` | **Ramesh Uncle** | Night Canteen | Extends tabs, offers a 40% delivery split, sells Resolve items |
| `MEERA` | **Meera Krishnan** | 2nd Year CSE | Priya's roommate; breaks the Chapter 3 fallout news |
| `BAHADUR` | **Bahadur Singh** | Main Gate Security | Lead #1 in the Chapter 4 investigation |
| `GOLU` | **Raghav** | 3rd Year Civil | Confronts Aman over free lab records in Chapter 1 |
| `DIDI` | **Sunita Ma'am** | Central Library | Lead #2 in the Chapter 4 investigation |
| `SYSTEM` | **Narrator** | Campus Chronicle | Distinct dark-amber narrator card (no character portrait) |

---

## 3. World Map (7 Interconnected Zones)

```text
              [ MAIN AUDITORIUM ] (Founders' Conclave)
                       │
[ ECE LAB ] ── [ CAMPUS QUAD ] ── [ NIGHT CANTEEN ]
                       │
             [ HOSTEL CORRIDOR ] ── Warden Office ── [ TERRACE ]
                       │
                 [ ROOM 304 ] (Kettle, Study Desk, 1996 Photo)
```

---

## 4. Chapters (`CHAPTER_PRESETS`)

1. **Prologue · Thirty Days** (`PRO`) — ERP ₹48,000 notice, Rajesh Verma's call from Kanpur, first night shift in Room 304.
2. **Ch 1 · First Principles** (`CH1`) — Quad Confrontation against Raghav, Canteen meet-cute & Choice **C1** (Priya's Arduino).
3. **Ch 2 · Parallel Circuits** (`CH2`) — Lab-file orders, Warden Inspection against R.K. Shukla, Choice **C2** (Priya vs Kabir's ₹10,000).
4. **Ch 3 · The Shortfall** (`CH3`) — Ramesh Uncle's delivery offer, 2:40 AM Choice **C3** (Harsh on the Terrace vs Priya in the ECE Lab), Departmental Viva.
5. **Ch 4 · Commit History** (`CH4`) — 3-lead investigation (Bahadur Singh, Sunita Ma'am, Ramesh Uncle), Aman confrontation & Choice **C4**, Kanpur Chetak call & Choice **C5**, Conclave Jury Review vs Kabir, rain confession & Choice **C6**.
6. **Ch 5 · Batch of ’96** (`CH5`) — Warden Shukla's 1996 Polaroid reveal, Kabir's father call & Choice **C7**, Founders' Conclave Finals vs Vikram Rao.

---

## 5. Endings (6 Total — Locked Endings Never Spoiled in UI)

| Internal Key | Display Title | Summary |
| :--- | :--- | :--- |
| `POWER_COUPLE_UNICORN` | **Co-Founders** | Two names on the incorporation deed, and a semester neither of you carried alone. |
| `BITTERSWEET_FOUNDER` | **Departure Gate** | The seed grant cleared your tuition. Her flight left before sunrise. |
| `SOLO_HOSTEL_KINGPIN` | **Corner Room** | Tuition paid in full, bank balance healthy, and an empty chair across the desk. |
| `CHATURVEDI_SCHOLAR` | **The Merit Waiver** | Departmental waiver approved. A steady degree, and a quiet 'what if'. |
| `NAME_STRUCK_OFF` | **Winter Train to Kanpur** | Withdrawn for the semester — with your father waiting at Platform 2. |
| `HOSTEL_FAMILY_SECRET` | **Block B, 1996** *(Hidden)* | Every person you stood beside stood beside you when the deadline hit. |

---

## 6. AI Layer (LangGraph + Gemini 3.8 Flash)
- Primary model: `gemini-3.8-flash` (fallback: `gemini-3.5-flash-lite`, then local curated deck).
- `api/storyHandler.ts` runs a 3-node LangGraph `StateGraph` (`classifyPlayerState → generateStoryNode → validateAndGuardrail`) for dynamic mid-game WhatsApp messages and personalized ending verdicts, strictly enforcing the mature tone and real cast names.
