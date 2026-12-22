# 08 — STORY BIBLE: *JUGAAD INC. — The ₹48,000 Semester*

> **Genre pivot:** Pokémon Emerald / FireRed-style **2D top-down story RPG** (tile overworld, NPCs, textboxes, turn-based "Showdowns") set on an Indian engineering campus.
> **Logline:** A broke ECE second-year has **30 days to raise ₹48,000** for his semester fee or his name gets struck off. He also has to hold 75% attendance, survive a rich rival, outsmart a raid-happy warden, and fall for the one girl whose hackathon dream he might accidentally ruin.
> **Theme:** *"Sab akele mat utha."* (Don't carry everything alone.) Rohan's flaw is hiding his problems and trying to fix everything solo. Every ending depends on whether he learns to let people in.

---

## 1. Real Problem → Game Mechanic (Larpathon Rubric)

| Real B.Tech Problem | In-Game Mechanic | How You Handle It |
| :--- | :--- | :--- |
| Fee deadline, broke by the 20th | **₹ Fee Meter** (₹0 → ₹48,000) + **30-Day Clock** | Hustle (Maggi / Xerox / repairs), team up, pitch for funding |
| 75% attendance rule | **Attendance %** + **Viva Showdown** vs Prof. Chaturvedi | Study at desk, attend class scenes, answer honestly |
| Ragging and rich-kid bullying | **Ragging Showdown** vs Kabir's gang | Stand up, protect juniors, earn loyalty |
| Hostel raids (kettle ban) | **Raid Showdown** vs Warden Shukla Ji | Hide, bribe with chai, or confess honestly |
| Crush + romance vs career | **Priya ❤️ Bond** + romance scenes | Show up for her, be honest, choose her dream or yours |
| Placement stress & mental health | **Bunty Bhaiya terrace scene** | Show up for a friend at 3 AM |
| Hiding money trouble from parents | **Papa Ji WhatsApp calls** | Lie ("sab theek hai") or finally tell the truth |
| Idea theft / trust | **Betrayal arc + Code Showdown** | Investigate, forgive or punish, prove with `git log` |

---

## 2. The Cast

| Character | Who They Are | Secret / Twist | Arc |
| :--- | :--- | :--- | :--- |
| **Rohan Verma** *(Player)* | 19, ECE 2nd year, Room 304, from Kanpur. Fixes anything with a soldering iron. | Lied to Papa that he got a scholarship. | Lone wolf → learns to trust people |
| **Priya Nair** | CSE hackathon prodigy from Kochi. Sharp, sarcastic, warm underneath. | Parents already took a loan for her US Master's. She secretly wants to build a startup in India. | Teammate → partner. Has to choose between her dream and her parents. |
| **Chotu (Aman Yadav)** | 1st-year from a village near Patna, first in his family to reach college. Rohan saves him from ragging on Day 1. | His mother is in hospital. Kabir pays the ₹30,000 bill **in exchange for Priya's code.** | Loyal sidekick → traitor → redemption (testifies with evidence) |
| **Kabir Malhotra** | 3rd-year CSE rich kid. Runs "Malhotra Notes" (paid assignments) and a ragging gang. Also likes Priya. | His industrialist father calls him a failure in public. | Villain → possible redemption *(hidden ending)* |
| **Warden Shukla Ji** | Mustache, whistle, red torch, kettle-hater. | **Room 304 was HIS room in 1996.** He ran the original hostel chai cartel. He confiscated the kettle to keep Rohan off a Dean complaint filed by Kabir. | Antagonist → secret guardian |
| **Prof. D.K. Chaturvedi** | ECE HOD, red attendance register, "75% ya Detained!" | He was detained himself once and lost a year. The harshness is how he protects students. | Wall → mentor (Merit-cum-Means scholarship) |
| **Bunty Bhaiya (Harsh Gill)** | 4th-year senior, loud big brother, hostel legend. | Rejected in 11 placement interviews, family loan pressure. | Comic relief → emotional heart of Ch 3 |
| **Papa Ji** | Runs "Verma Electronics" repair shop in Kanpur. | Flood damaged the shop. Secretly sells his Bajaj Chetak to send ₹5,000. | WhatsApp calls that hit hard |
| **Vikram Rao** | Alumni angel investor, finale judge. | Was Shukla Ji's junior and chai partner in Room 304, 1996. | Final boss → believer |
| **Side NPCs** | **Meera** (Priya's roommate and wingwoman), **Ramesh Kaka** (canteen owner who lets students run up a tab), **Bahadur** (gate guard who sees everything), **Library Didi**, **Golu** (Kabir's crony) | | Clues, comic relief, shops |

---

## 3. World Map (Overworld Zones)

```text
              [ AUDITORIUM ] (Ch 5 finale)
                     │
[ ECE LAB ] ── [ CAMPUS QUAD ] ── [ RAMESH KAKA CANTEEN ]
                     │   (banyan tree, notice board, Kabir's gang)
              [ HOSTEL GATE ] (Bahadur)
                     │
       [ BOYS HOSTEL CORRIDOR ] ── Shukla Ji's office ── [ TERRACE ]
                     │
               [ ROOM 304 ]  (home: kettle hustle, bed = next day, desk = study)
```

---

## 4. Chapter-by-Chapter Script Beats

### PROLOGUE: "₹100 Ki Raat" (Night 0)
- **1:47 AM, Room 304.** Phone buzzes. ERP notice: *"Semester fee ₹48,000 due in 30 days, or your name will be struck off."*
- **Papa Ji calls:** "Beta, Kanpur mein baarish ne dukaan dubo di... fees mein thoda time lagega." Rohan lies: **"Papa, scholarship mil gayi hai. Tension mat lo."** *(Seeds his flaw.)*
- UPI balance: **₹100**. Electric kettle hidden under the bed. Corridor guys bang on the door: "Bhai Maggi hai kya?" **JUGAAD INC. is born.**
- *Tutorial:* walk, talk, interact with the kettle → first ₹50 sale.

### CHAPTER 1: "The Kettle Cartel" (Days 1–6)
1. **Campus Quad, morning.** Kabir's gang is ragging Chotu ("50 pushups and sing *Kajra Re*!").
   ⚔️ **SHOWDOWN 1 — Ragging Battle vs Golu** *(tutorial battle)*. Win → **Chotu joins you.** Kabir: *"Room 304, huh? Yaad rakhunga."*
2. **Canteen meet-cute.** Priya bumps into Rohan and her cutting chai lands on his lab record. *"Your circuit diagram was wrong anyway."* Meera smirks. Ramesh Kaka opens a tab for you.
   🔀 **CHOICE C1:** **Fix Priya's broken Arduino for free** (+❤️, she notices you) **vs** **Charge her ₹200, business is business** (+₹, she thinks you're cold but interesting).
3. **Night hustle:** Maggi Rush in Room 304 (earn cash). Papa Ji voice note: "Khaana time pe khaya?"
- 🎬 **Hook:** A note slides under the door: *"ROOM 304 — INSPECTION TOMORROW. — Warden."* **Who complained?**

### CHAPTER 2: "Lab Files & Lies" (Days 7–13)
1. Chotu networks with the 1st years and Rohan starts a **Xerox lab-file service**. Kabir's "Malhotra Notes" starts losing customers. The rivalry heats up.
2. ⚔️ **SHOWDOWN 2 — Raid Battle vs Warden Shukla Ji.** Moves: *Hide Kettle, Adrak Chai Offer, Fake Excuse, Confess Honestly.*
   **Twist:** Win or lose, Shukla Ji confiscates the kettle and leaves a cryptic line: *"Beta, iss kamre ki deewarein bahut kuch jaanti hain."* (Using *Confess* sets the `shuklaRespect` flag.)
3. **ECE Lab:** Priya needs a hardware partner for **Campus Code Clash (₹1,00,000 prize).**
   🔀 **CHOICE C2 (major branch):** **Team up with Priya** (romance route) **vs** **Join Kabir's team for ₹10,000 upfront** (money route, Priya is hurt).
4. With no kettle, Rohan pivots to a **night canteen delivery** deal with Ramesh Kaka.
- 🎬 **Hook:** SMS: *"Attendance: 68%. Detention review on Day 18."*

### CHAPTER 3: "75% or Bust" (Days 14–20)
1. **Classroom:** Chaturvedi slams the red register. *"Viva tomorrow. Pass, or you're detained."*
2. **2:40 AM, two messages at once:**
   - Priya: *"Lab mein aa jao please, demo crash ho raha hai 😭"*
   - Chotu: *"Bhaiya... Bunty bhaiya terrace pe akele baithe hain. Kuch theek nahi lag raha."*
   🔀 **CHOICE C3 (emotional):**
   - **Go to the terrace:** Bunty, rejected 11 times, says he feels like a failure. You sit with him, share chai, and listen. Bunty: *"Tu bhi sab akele mat utha, Rohan."* → `savedBunty` (+Hostel Karma)
   - **Go to the lab:** Debugging under fluorescent lights, then stars through the lab window. An **almost-kiss, interrupted by a power cut.** (+❤️❤️)
3. ⚔️ **SHOWDOWN 3 — Viva Battle vs Prof. Chaturvedi.** Moves: *Ohm's Law Flex, Jugaad Answer, Show Lab Record, Honest "Sir, mujhe nahi pata."*
   **Twist mechanic:** **Honesty is SUPER EFFECTIVE.** Bluffing backfires. Win → Chaturvedi admits he was detained once and hands you a **Merit-cum-Means scholarship form** (which needs a project win).
- 🎬 **TWIST:** Prelim results are out. **Kabir's team submitted Priya's exact project.** Priya: *"Rohan... the code was only on your laptop."*

### CHAPTER 4: "The Betrayal" (Days 21–26)
1. Priya stops talking to you. Meera: *"She cried in the washroom for an hour."* A rumor spreads that Rohan sold the code.
2. 🔍 **Investigation (talk to NPCs for clues):** Bahadur saw Chotu outside Kabir's room at 1 AM. Library Didi says Chotu borrowed a pendrive. Ramesh Kaka says Kabir cleared Chotu's canteen tab.
3. **Confrontation in Room 304:** Chotu breaks down. His mother is in hospital in Patna, and Kabir paid ₹30,000 for the code.
   🔀 **CHOICE C4:** **Forgive Chotu and fight together** (unlocks the *Witness* move) **vs** **Throw him out of Room 304.**
4. **Papa Ji call:** Rohan learns Dad **sold his Bajaj Chetak** to send ₹5,000.
   🔀 **CHOICE C5:** **Tell Papa the truth about the fee** (gain the **Papa's Blessing** item: full heal in the final battle) **vs** **Keep lying, "sab theek hai."**
5. ⚔️ **SHOWDOWN 4 — Code Battle vs Kabir (Hackathon Finals).** Moves: *`git blame`* (commit timestamps from 2:13 AM on Priya's GitHub), *Live Demo, Call Chotu as Witness, Roast.* Win → Kabir is disqualified and Priya learns the truth.
6. 💞 **Rain outside the canteen.** Priya: *"You could've told me about the fees. You don't have to carry everything alone."*
   🔀 **CHOICE C6:** **Ask her to co-found Jugaad Inc. (and maybe more)** **vs** **Tell her to take the US offer, it's her dream.**

### CHAPTER 5: "Shark Tank Campus" (Days 27–30)
1. Fee deadline in **48 hours**, still short. Vikram Rao is offering ₹5,00,000 in seed money at the tech fest.
2. 🎬 **TWIST:** Shukla Ji walks into Room 304 holding the confiscated kettle and a dusty **1996 photo** of young Shukla and young Vikram selling chai in this same room. *"Jugaad Inc. ka pehla CEO main tha, beta."* He reveals he confiscated the kettle to bury Kabir's Dean complaint.
3. At the fest gate, Kabir's father humiliates him in front of everyone, and Rohan sees it.
   🔀 **CHOICE C7:** **Offer Kabir a place on the team** (hidden ending flag) **vs** **Let karma handle it.**
4. ⚔️ **FINAL SHOWDOWN — Pitch Battle vs Vikram Rao.** **Your earlier choices become your battle moves:**
   - *Priya's Live Demo* (C2 + C6) · *Chotu's Supply Chain* (C4) · *Shukla's 1996 Story* (`shuklaRespect`) · *Hostel Crowd Cheer* (Bunty, C3) · *Papa's Blessing* (C5) · *Kabir's Investor Network* (C7)

---

## 5. Secret Endings (6 Total, Never Spoiled in UI)

| # | Ending | Trigger (Hidden) | Final Scene |
| :- | :--- | :--- | :--- |
| 1 | 🏆 **Power Couple Unicorn** | Team Priya + Co-founder (C6) + win the pitch | Priya stays to build in India. Terrace under the stars, fee paid, Papa Ji's proud WhatsApp |
| 2 | 💔 **Bittersweet Founder** | Win the pitch but tell Priya to go (C6-B) | Airport goodbye, "see you on the other side" video call |
| 3 | 🏍️ **Solo Kingpin** | Joined Kabir (C2-B) or threw Chotu out (C4-B), but rich | Royal Enfield, empty Room 304, nobody to share the chai |
| 4 | 🎓 **Chaturvedi's Scholar** | Honest viva + lose the pitch | Scholarship pays the fee. A safe life, and the question "what if?" |
| 5 | 🚨 **Name Struck Off** | Attendance < 75% or fee unpaid | Bus back to Kanpur. Papa hugs him: *"Phir se karenge, beta."* |
| 6 | 🌟 **HIDDEN — Hostel Family** | `savedBunty` + forgave Chotu + told Papa + redeemed Kabir | The whole hostel crowdfunds the fee, Shukla Ji cries, the final photo recreates 1996 |

---

## 6. How It Plays (Pokémon-Style Systems)
- **Overworld:** Tile-grid movement (arrows/WASD, 4 directions), **Space/E to talk**, bottom **textbox with typewriter text + character portrait**, choice menus.
- **Showdowns (turn-based battles):** "PROF. CHATURVEDI wants to VIVA!" screen with HP bars (**Confidence** vs **Patience**), 4 moves, items (*Cutting Chai* +20, *Samosa*, *Papa's Blessing*), and type-effectiveness humor ("Honesty is super effective!").
- **Meters:** ₹ Fee Fund · Attendance % · Priya ❤️ · Chotu Trust · Day counter (Day X/30).
- **Hustle side activity:** The kettle in Room 304 launches a short Maggi Rush minigame for cash.
- **AI layer (Gemini 3.8 Flash, prefetched):** Dynamic Papa Ji WhatsApps that react to your choices, live NPC chatter on the Quad, Kabir's battle taunts, and a personalized epilogue. The **main plot stays scripted** so the twists land cleanly.
- **Run length:** ~12–15 min full story. A **Chapter Select** on the title screen lets judges jump straight to any chapter.
