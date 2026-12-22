import type { DialogueSequence, MapId, StoryFlags } from './types.ts';

// Complete 5-Chapter Story Script (questStep 0 → 19) aligned with docs/08-STORY-BIBLE.md

export const QUEST_OBJECTIVES: Record<number, { chapter: 0 | 1 | 2 | 3 | 4 | 5; day: number; title: string; text: string }> = {
  0: { chapter: 0, day: 1, title: 'Prologue · Thirty Days', text: 'Inspect the electric kettle in Room 304 (Space / Click)' },
  1: { chapter: 1, day: 2, title: 'Ch 1 · First Principles', text: 'Head south to the Campus Quad — Aman is cornered' },
  2: { chapter: 1, day: 4, title: 'Ch 1 · First Principles', text: 'Walk east to the Night Canteen to meet Priya & Meera' },
  3: { chapter: 1, day: 6, title: 'Ch 1 · First Principles', text: 'Return to Room 304 — run a late-night kettle shift' },
  4: { chapter: 2, day: 8, title: 'Ch 2 · Parallel Circuits', text: 'Speak with Aman in Room 304 about lab-file orders' },
  5: { chapter: 2, day: 10, title: 'Ch 2 · Parallel Circuits', text: 'Warden Shukla is at your door — face the inspection' },
  6: { chapter: 2, day: 12, title: 'Ch 2 · Parallel Circuits', text: 'Go west from the Quad to the ECE Lab to meet Priya' },
  7: { chapter: 2, day: 13, title: 'Ch 2 · Parallel Circuits', text: 'Talk to Ramesh Uncle at the Night Canteen' },
  8: { chapter: 3, day: 15, title: 'Ch 3 · The Shortfall', text: '2:40 AM — choose Harsh on the Terrace or Priya in the ECE Lab' },
  9: { chapter: 3, day: 17, title: 'Ch 3 · The Shortfall', text: 'Report to Prof. Chaturvedi in the ECE Lab for your viva' },
  10: { chapter: 3, day: 19, title: 'Ch 3 · The Shortfall', text: 'Find Meera at the Night Canteen — something went wrong' },
  11: { chapter: 4, day: 21, title: 'Ch 4 · Commit History', text: 'Check 3 leads: Bahadur Singh, Sunita Ma’am, and Ramesh Uncle' },
  12: { chapter: 4, day: 23, title: 'Ch 4 · Commit History', text: 'Confront Aman back in Room 304' },
  13: { chapter: 4, day: 24, title: 'Ch 4 · Commit History', text: 'Incoming call from Kanpur — answer your phone' },
  14: { chapter: 4, day: 25, title: 'Ch 4 · Commit History', text: 'Head north from the Quad to the Auditorium for jury review' },
  15: { chapter: 4, day: 26, title: 'Ch 4 · Commit History', text: 'Meet Priya outside the Night Canteen in the rain' },
  16: { chapter: 4, day: 26, title: 'Ch 4 · Commit History', text: 'Return to Room 304 — forty-eight hours remain' },
  17: { chapter: 5, day: 28, title: 'Ch 5 · Batch of ’96', text: 'Speak with Warden Shukla inside Room 304' },
  18: { chapter: 5, day: 29, title: 'Ch 5 · Batch of ’96', text: 'Go to the Auditorium — Kabir is outside the doors' },
  19: { chapter: 5, day: 30, title: 'Ch 5 · Batch of ’96', text: 'Take the stage — Founders’ Conclave pitch with Vikram Rao' },
};

export interface ChapterPreset {
  id: string;
  label: string;
  questStep: number;
  map: MapId;
  tx: number;
  ty: number;
  dir?: 'up' | 'down' | 'left' | 'right';
  feeFund: number;
  attendance: number;
  priyaBond: number;
  chotuTrust: number;
  flags?: Partial<StoryFlags>;
}

export const CHAPTER_PRESETS: ChapterPreset[] = [
  { id: 'PRO', label: 'Prologue', questStep: 0, map: 'ROOM_304', tx: 9, ty: 5, dir: 'up', feeFund: 100, attendance: 82, priyaBond: 20, chotuTrust: 40 },
  { id: 'CH1', label: 'Ch 1 · Quad', questStep: 1, map: 'CAMPUS_QUAD', tx: 8, ty: 8, dir: 'up', feeFund: 2600, attendance: 80, priyaBond: 25, chotuTrust: 45 },
  { id: 'CH2', label: 'Ch 2 · Inspection', questStep: 5, map: 'ROOM_304', tx: 9, ty: 6, dir: 'down', feeFund: 8500, attendance: 78, priyaBond: 42, chotuTrust: 65, flags: { fixedPriyaFree: true } },
  { id: 'CH3', label: 'Ch 3 · 2:40 AM', questStep: 8, map: 'HOSTEL_CORRIDOR', tx: 10, ty: 5, dir: 'up', feeFund: 16500, attendance: 68, priyaBond: 56, chotuTrust: 75, flags: { fixedPriyaFree: true, teamedWithPriya: true, kettleConfiscated: true, shuklaRespect: true } },
  { id: 'CH4', label: 'Ch 4 · Confrontation', questStep: 12, map: 'ROOM_304', tx: 12, ty: 6, dir: 'right', feeFund: 26000, attendance: 80, priyaBond: 62, chotuTrust: 60, flags: { fixedPriyaFree: true, teamedWithPriya: true, savedBunty: true, shuklaRespect: true, honestViva: true, cluesFound: ['bahadur', 'didi', 'ramesh'] } },
  { id: 'CH5', label: 'Ch 5 · Finale', questStep: 17, map: 'ROOM_304', tx: 9, ty: 6, dir: 'down', feeFund: 38000, attendance: 84, priyaBond: 86, chotuTrust: 90, flags: { fixedPriyaFree: true, teamedWithPriya: true, savedBunty: true, shuklaRespect: true, honestViva: true, forgaveChotu: true, toldPapaTruth: true, priyaCofounder: true, cluesFound: ['bahadur', 'didi', 'ramesh'] } },
];

export const PROLOGUE_INTRO: DialogueSequence = {
  id: 'prologue_intro',
  lines: [
    { speaker: 'SYSTEM', text: '1:47 AM · Block B, Room 304. A phone vibrates flat against a steel desk.' },
    { speaker: 'SYSTEM', text: 'ERP Notice: Tuition balance ₹48,000 due in 30 days. Unpaid accounts will be deregistered.' },
    { speaker: 'DAD', text: 'The rain flooded the lower shelf at the shop, Rohan. I might need a few extra weeks for the fee. I am sorry.' },
    { speaker: 'ROHAN', text: 'Don’t worry about it, Papa. The department approved a partial waiver this morning. You focus on drying out the stock.' },
    { speaker: 'SYSTEM', text: 'Call ended. UPI balance: ₹100. Beneath the bunk sits a borrowed electric kettle. Two soft knocks on the door.' },
    { speaker: 'CHOTU', text: 'Rohan bhaiya? Is the kettle plugged in? Half the corridor skipped mess dinner again.' },
    { speaker: 'ROHAN', text: 'Thirty days to find forty-eight thousand. Give me ten minutes — I’ll put the water on.' },
  ],
};

export const PAPA_CHETAK_CALL: DialogueSequence = {
  id: 'papa_chetak',
  title: 'Incoming Call · Kanpur',
  lines: [
    { speaker: 'DAD', text: 'I transferred ₹6,000 just now. Check if it came through — keep some aside for proper meals.' },
    { speaker: 'ROHAN', text: 'Papa, where did six thousand come from? You told me the shop was closed all week.' },
    { speaker: 'DAD', text: 'Sharma next door had been asking about the old Bajaj Chetak for months. It was only collecting dust in the alley.' },
    { speaker: 'ROHAN', text: '(I stood by the window without speaking. He sold his scooter to protect me from a lie I told him.)' },
  ],
  choices: {
    prompt: 'What do you tell your father right now?',
    options: [
      {
        choiceId: 'C5',
        side: 'A',
        label: 'Tell him the full truth',
        sublabel: 'Confess the ₹48,000 shortfall · +Papa’s Blessing',
        unchosenLabel: 'Keep quiet ("Everything is fine")',
        alternateHint: 'What if you had kept hiding the fee shortfall from him?',
        outcomeLine: 'You told your father everything. For the first time in weeks, the silence felt honest.',
        effects: {
          feeDelta: 6000,
          addItem: 'papas_blessing',
          setFlags: { toldPapaTruth: true },
        },
        followUp: [
          { speaker: 'ROHAN', text: 'Papa, there is no waiver. I still owe ₹48,000. I didn’t know how to tell you after the flood.' },
          { speaker: 'DAD', text: 'Why did you think you had to carry that alone? Listen to me — we will work this out together. Call me every night.' },
          { speaker: 'SYSTEM', text: 'Item received: Papa’s Blessing (restores full Resolve in a confrontation).' },
        ],
        afterAction: { type: 'ADVANCE_QUEST', to: 14 },
      },
      {
        choiceId: 'C5',
        side: 'B',
        label: 'Keep quiet ("Everything is fine")',
        sublabel: '+₹6,000 · Carry the secret alone',
        unchosenLabel: 'Tell him the full truth',
        alternateHint: 'What if you had trusted your father with the truth?',
        outcomeLine: 'You thanked him and let the lie stay standing.',
        effects: {
          feeDelta: 6000,
          setFlags: { toldPapaTruth: false },
        },
        followUp: [
          { speaker: 'ROHAN', text: 'Thank you, Papa. I’ll manage everything from here. Tell Maa not to stay up.' },
          { speaker: 'DAD', text: 'All right, beta. Just remember you sound exactly like your mother when you’re hiding something.' },
        ],
        afterAction: { type: 'ADVANCE_QUEST', to: 14 },
      },
    ],
  },
};

export function getNpcDialogue(
  npcId: string,
  quest: number,
  flags: StoryFlags,
  aiNote: string | null
): DialogueSequence | null {
  // === CH 1: QUAD & CANTEEN ===
  if ((npcId === 'golu_quad' || npcId === 'chotu_quad' || npcId === 'kabir_quad') && quest === 1) {
    return {
      id: 'quad_ragging',
      lines: [
        { speaker: 'GOLU', text: 'Three lab records by morning, fresher. Neat handwriting — no smudged diagrams.' },
        { speaker: 'CHOTU', text: 'I have my own drawing sheet left, Raghav bhaiya. Please, I only got back at midnight.' },
        { speaker: 'KABIR', text: 'Leave it, Rohan. You don’t need a fight in the quad on top of everything else.' },
        { speaker: 'ROHAN', text: 'Then tell your friend to hand back his notebook and walk away, Kabir.' },
      ],
      onComplete: { type: 'START_SHOWDOWN', id: 'GOLU_RAGGING' },
    };
  }

  if (npcId === 'priya_canteen' && quest === 2) {
    return {
      id: 'canteen_meetcute',
      lines: [
        { speaker: 'PRIYA', text: 'Watch your elbow —' },
        { speaker: 'SYSTEM', text: 'Half a steel tumbler of cutting chai spills cleanly over Rohan’s op-amp schematic.' },
        { speaker: 'PRIYA', text: 'Oh, I’m genuinely sorry. Though if it helps, your feedback resistor was on the wrong pin anyway.' },
        { speaker: 'MEERA', text: 'Smooth recovery, Priya. Since you ruined his drawing, maybe ask him why her Arduino smells like burnt toast.' },
      ],
      choices: {
        prompt: 'Priya’s microcontroller board has a shorted voltage regulator. Your call?',
        options: [
          {
            choiceId: 'C1',
            side: 'A',
            label: 'Solder it for free',
            sublabel: '+18% Priya · Builds real trust',
            unchosenLabel: 'Charge ₹500 for parts and labor',
            alternateHint: 'What if you had treated it strictly as a paid repair?',
            outcomeLine: 'You replaced the regulator under the canteen fan. Priya stayed to talk.',
            effects: { priyaDelta: 18, setFlags: { fixedPriyaFree: true } },
            followUp: [
              { speaker: 'PRIYA', text: 'Five minutes and you didn’t even charge me for the regulator. Why?' },
              { speaker: 'ROHAN', text: 'Call it fair trade for pointing out the resistor mistake. Buy me a tea next time.' },
            ],
            afterAction: { type: 'ADVANCE_QUEST', to: 3 },
          },
          {
            choiceId: 'C1',
            side: 'B',
            label: 'Charge ₹500 for parts and labor',
            sublabel: '+₹1,500 Fee Fund · Keeps it professional',
            unchosenLabel: 'Solder it for free',
            alternateHint: 'What if you had repaired her board without charging?',
            outcomeLine: 'You repaired it cleanly and quoted a fair rate. Priya respected the honesty.',
            effects: { feeDelta: 1500, priyaDelta: 5, setFlags: { fixedPriyaFree: false } },
            followUp: [
              { speaker: 'PRIYA', text: 'Blunt, Verma. Still cheaper than the electronics market — I’ll send it on UPI.' },
            ],
            afterAction: { type: 'ADVANCE_QUEST', to: 3 },
          },
        ],
      },
    };
  }

  // === CH 2: INSPECTION & CONCLAVE ===
  if (npcId === 'chotu_room' && quest === 4) {
    return {
      id: 'chotu_xerox',
      lines: [
        { speaker: 'CHOTU', text: 'Thirty-two students from first year asked for printed lab manuals tonight. That’s real money, Rohan bhaiya.' },
        { speaker: 'CHOTU', text: 'Kabir’s notes stall only sold nine copies this week. He wasn’t happy when he saw the list.' },
        { speaker: 'ROHAN', text: 'Fair competition is not a crime. Wait — someone slid a slip under our door.' },
        { speaker: 'SYSTEM', text: 'Slip: "Block B, Room 304 — Appliance inspection tonight. — R.K. Shukla, Chief Warden."' },
      ],
      onComplete: { type: 'ADVANCE_QUEST', to: 5 },
    };
  }

  if (npcId === 'shukla_room' && quest === 5) {
    return {
      id: 'shukla_confront',
      lines: [
        { speaker: 'SHUKLA', text: 'Open up, Verma. A signed complaint reached my desk about unauthorized cooking and a hostel printing racket.' },
        { speaker: 'ROHAN', text: '(Kabir put it in writing. No point scrambling now — I have to face the warden cleanly.)' },
      ],
      onComplete: { type: 'START_SHOWDOWN', id: 'SHUKLA_RAID' },
    };
  }

  if (npcId === 'priya_lab' && quest === 6) {
    return {
      id: 'lab_hackathon_invite',
      lines: [
        { speaker: 'PRIYA', text: 'I heard about the inspection. I’m sorry, Rohan — I know what that kettle meant to your budget.' },
        { speaker: 'PRIYA', text: 'The Founders’ Conclave prize pool is one lakh this year. My parents took a loan for my US applications, but I want to test this build here first. Will you partner with me?' },
        { speaker: 'SYSTEM', text: 'Message from Kabir: "Need a hardware guy for my deck. ₹10,000 upfront tonight. Forget Priya’s half-finished sensor."' },
      ],
      choices: {
        prompt: 'Who do you partner with for the Founders’ Conclave?',
        options: [
          {
            choiceId: 'C2',
            side: 'A',
            label: 'Partner with Priya',
            sublabel: '+22% Priya · Build the prototype together',
            unchosenLabel: 'Accept Kabir’s ₹10,000 offer',
            alternateHint: 'What if you had taken Kabir’s guaranteed cash instead?',
            outcomeLine: 'You turned down Kabir’s check and stayed at the bench with Priya.',
            effects: { priyaDelta: 22, setFlags: { teamedWithPriya: true } },
            followUp: [
              { speaker: 'PRIYA', text: 'Good. Then let’s stop talking about the prize and make the firmware stop rebooting.' },
            ],
            afterAction: { type: 'ADVANCE_QUEST', to: 7 },
          },
          {
            choiceId: 'C2',
            side: 'B',
            label: 'Accept Kabir’s ₹10,000 offer',
            sublabel: '+₹10,000 Fee Fund · -18% Priya',
            unchosenLabel: 'Partner with Priya',
            alternateHint: 'What if you had built the prototype with Priya?',
            outcomeLine: 'The transfer cleared immediately. Priya went back to her breadboard without looking up.',
            effects: { feeDelta: 10000, priyaDelta: -18, setFlags: { teamedWithPriya: false } },
            followUp: [
              { speaker: 'PRIYA', text: 'I understand you need the money, Rohan. Just don’t ask me to pretend it didn’t sting.' },
            ],
            afterAction: { type: 'ADVANCE_QUEST', to: 7 },
          },
        ],
      },
    };
  }

  if (npcId === 'ramesh_canteen' && quest === 7) {
    return {
      id: 'ramesh_deal',
      lines: [
        { speaker: 'RAMESH', text: 'I heard the warden took your kettle. Run hostel deliveries for my night counter — forty percent margin, settled every Sunday.' },
        { speaker: 'SYSTEM', text: 'Advance received: ₹4,000. Academic Alert: Attendance at 68% — departmental viva scheduled.' },
        { speaker: 'CHOTU', text: 'Call (2:40 AM): Rohan bhaiya, Harsh Gill is sitting on the terrace parapet by himself. He hasn’t answered anyone since the placement list came out.' },
        { speaker: 'PRIYA', text: 'Message (2:40 AM): "The demo crashed before submission and the lab is empty. Can you come down for twenty minutes?"' },
      ],
      choices: {
        prompt: '2:40 AM. Two people need you at the same time. Where do you go?',
        options: [
          {
            choiceId: 'C3',
            side: 'A',
            label: 'Go to the Terrace for Harsh',
            sublabel: 'Check on your senior · Hostel bond',
            unchosenLabel: 'Go to the ECE Lab for Priya',
            alternateHint: 'What if you had spent that night helping Priya in the lab?',
            outcomeLine: 'You stayed on the terrace until dawn. Some things matter more than a demo deadline.',
            effects: { feeDelta: 4000, setFlags: { savedBunty: true } },
            followUp: [
              { speaker: 'BUNTY', text: 'Eleven rejections, Rohan. Everyone at home thinks fourth year means a guarantee. I didn’t know who to call.' },
              { speaker: 'ROHAN', text: 'You call downstairs. Drink your tea — we’ll rework your resume after sunrise.' },
              { speaker: 'BUNTY', text: 'Stop trying to handle your own mess silently too, Verma. People remember who showed up.' },
            ],
            afterAction: { type: 'WARP', map: 'TERRACE', tx: 9, ty: 5, dir: 'up' },
          },
          {
            choiceId: 'C3',
            side: 'B',
            label: 'Go to the ECE Lab for Priya',
            sublabel: '+26% Priya · Late-night lab scene',
            unchosenLabel: 'Go to the Terrace for Harsh',
            alternateHint: 'What if you had gone upstairs to check on Harsh?',
            outcomeLine: 'The campus grid tripped halfway through debugging. Only your phone light stayed on.',
            effects: { feeDelta: 4000, priyaDelta: 26, setFlags: { lateNightLabRomance: true } },
            followUp: [
              { speaker: 'SYSTEM', text: 'The overhead tubes flicker out. Only the amber power LED hums across the workbench.' },
              { speaker: 'PRIYA', text: 'I keep telling myself I’m fine doing this alone. Then you show up and I realize I was just tired.' },
              { speaker: 'SYSTEM', text: 'Neither of you reached for the breaker when the lights returned.' },
            ],
            afterAction: { type: 'WARP', map: 'ECE_LAB', tx: 9, ty: 5, dir: 'up' },
          },
        ],
      },
    };
  }

  // === CH 3: VIVA & FALLOUT ===
  if ((npcId === 'chaturvedi_lab' || npcId === 'priya_lab') && (quest === 8 || quest === 9)) {
    if (quest === 8) return null;
    return {
      id: 'chaturvedi_viva',
      lines: [
        { speaker: 'CHATURVEDI', text: 'Sixty-eight percent attendance, Verma. One viva standing between you and a semester repeat. Sit down.' },
        { speaker: 'ROHAN', text: '(Don’t improvise what I don’t know. Answer straight.)' },
      ],
      onComplete: { type: 'START_SHOWDOWN', id: 'CHATURVEDI_VIVA' },
    };
  }

  if (npcId === 'meera_canteen' && quest === 10) {
    return {
      id: 'betrayal_news',
      lines: [
        { speaker: 'MEERA', text: 'Rohan, stop looking at the notice board and listen. The prelim list went out — Kabir’s team submitted Priya’s exact firmware.' },
        { speaker: 'MEERA', text: 'People are saying you traded her repository for cash. She locked herself inside the reading room.' },
        { speaker: 'ROHAN', text: 'My laptop never left the desk in 304. Someone else had access — I need to talk to Bahadur Singh, Sunita Ma’am, and Ramesh Uncle.' },
      ],
      onComplete: { type: 'ADVANCE_QUEST', to: 11 },
    };
  }

  // === CH 4: INVESTIGATION ===
  if (npcId === 'bahadur_gate' && quest === 11 && !flags.cluesFound.includes('bahadur')) {
    return {
      id: 'clue_bahadur',
      lines: [
        { speaker: 'BAHADUR', text: 'Around one last night, Aman stood outside Kabir’s room. He looked like he hadn’t slept in two days.' },
        { speaker: 'SYSTEM', text: `Lead ${flags.cluesFound.length + 1}/3 logged: Aman visited Kabir’s room at 1:00 AM.` },
      ],
      onComplete: { type: 'ADVANCE_QUEST', to: flags.cluesFound.length + 1 >= 3 ? 12 : 11 },
    };
  }

  if (npcId === 'didi_quad' && quest === 11 && !flags.cluesFound.includes('didi')) {
    return {
      id: 'clue_didi',
      lines: [
        { speaker: 'DIDI', text: 'Aman borrowed a spare blue flash drive from the circulation desk yesterday evening. His hands were shaking when he signed the register.' },
        { speaker: 'SYSTEM', text: `Lead ${flags.cluesFound.length + 1}/3 logged: Aman signed out a flash drive.` },
      ],
      onComplete: { type: 'ADVANCE_QUEST', to: flags.cluesFound.length + 1 >= 3 ? 12 : 11 },
    };
  }

  if (npcId === 'ramesh_canteen' && quest === 11 && !flags.cluesFound.includes('ramesh')) {
    return {
      id: 'clue_ramesh',
      lines: [
        { speaker: 'RAMESH', text: 'Something felt off this morning. Kabir walked up and cleared Aman’s ₹3,000 canteen tab without saying why.' },
        { speaker: 'SYSTEM', text: `Lead ${flags.cluesFound.length + 1}/3 logged: Kabir paid off Aman’s canteen debt.` },
      ],
      onComplete: { type: 'ADVANCE_QUEST', to: flags.cluesFound.length + 1 >= 3 ? 12 : 11 },
    };
  }

  if (npcId === 'chotu_room' && quest === 12) {
    return {
      id: 'chotu_confront',
      lines: [
        { speaker: 'CHOTU', text: 'My mother was admitted in Patna on Tuesday, bhaiya. The hospital asked for ₹30,000 by morning.' },
        { speaker: 'CHOTU', text: 'Kabir wired it in ten minutes and asked for Priya’s build folder. I know what I cost you. I had no one else to ask.' },
      ],
      choices: {
        prompt: 'Aman handed over Priya’s code to pay his mother’s hospital bill.',
        options: [
          {
            choiceId: 'C4',
            side: 'A',
            label: 'Forgive Aman and face the jury together',
            sublabel: 'Unlocks Aman’s testimony in the jury review',
            unchosenLabel: 'Tell him to move out of Room 304',
            alternateHint: 'What if you had cut ties with Aman immediately?',
            outcomeLine: 'You chose to remember who Aman is, not only the worst mistake he made.',
            effects: { chotuTrustDelta: 35, setFlags: { forgaveChotu: true } },
            followUp: [
              { speaker: 'ROHAN', text: 'Is your mother stable? Sit down. You shouldn’t have done it — and tomorrow you are going to fix it on the record.' },
              { speaker: 'CHOTU', text: 'She’s out of the ICU. I’ll stand beside you in front of the whole jury, bhaiya.' },
            ],
            afterAction: { type: 'ADVANCE_QUEST', to: 13 },
          },
          {
            choiceId: 'C4',
            side: 'B',
            label: 'Tell him to move out of Room 304',
            sublabel: 'Face the jury without him',
            unchosenLabel: 'Forgive Aman and face the jury together',
            alternateHint: 'What if you had stood by Aman and given him a chance to testify?',
            outcomeLine: 'Aman packed his bag in silence and left the key on the desk.',
            effects: { chotuTrustDelta: -40, setFlags: { forgaveChotu: false } },
            followUp: [
              { speaker: 'CHOTU', text: 'I understand. I won’t bother you again.' },
            ],
            afterAction: { type: 'ADVANCE_QUEST', to: 13 },
          },
        ],
      },
    };
  }

  if (npcId === 'kabir_aud' && quest === 14) {
    return {
      id: 'kabir_showdown_intro',
      lines: [
        { speaker: 'KABIR', text: 'The jury is seated, Verma. If you have proof instead of hostel rumors, put it on the projector.' },
      ],
      onComplete: { type: 'START_SHOWDOWN', id: 'KABIR_CODE' },
    };
  }

  if (npcId === 'priya_canteen' && quest === 15) {
    return {
      id: 'canteen_rain_confession',
      lines: [
        { speaker: 'SYSTEM', text: 'Heavy rain drums against the corrugated roof outside the night canteen. Two glasses sit untouched.' },
        { speaker: 'PRIYA', text: 'You could have told me about the ₹48,000, Rohan. You act like letting someone help makes you weak.' },
        { speaker: 'PRIYA', text: 'My admission deferral expires tomorrow morning. Tell me plainly what you want.' },
      ],
      choices: {
        prompt: 'Under the canteen awning, Priya waits for an honest answer.',
        options: [
          {
            choiceId: 'C6',
            side: 'A',
            label: 'Ask her to stay and co-found',
            sublabel: '+25% Priya · Build it together here',
            unchosenLabel: 'Encourage her to take the US seat',
            alternateHint: 'What if you had told her to take the flight?',
            outcomeLine: 'She looked at you for a long moment, then smiled. "Alright, co-founder."',
            effects: { priyaDelta: 25, setFlags: { priyaCofounder: true } },
            followUp: [
              { speaker: 'PRIYA', text: 'I’ll email the committee tonight. Tomorrow we pitch this properly — both our names on the deck.' },
            ],
            afterAction: { type: 'ADVANCE_QUEST', to: 17 },
          },
          {
            choiceId: 'C6',
            side: 'B',
            label: 'Encourage her to take the US seat',
            sublabel: 'Step back for her future',
            unchosenLabel: 'Ask her to stay and co-found',
            alternateHint: 'What if you had asked her to stay and build with you?',
            outcomeLine: 'Neither of you argued with the truth. "I’ll watch the livestream," she promised.',
            effects: { priyaDelta: 10, setFlags: { priyaCofounder: false } },
            followUp: [
              { speaker: 'PRIYA', text: 'You never ask for anything for yourself. Win tomorrow for both of us.' },
            ],
            afterAction: { type: 'ADVANCE_QUEST', to: 17 },
          },
        ],
      },
    };
  }

  // === CH 5: BATCH OF '96 ===
  if (npcId === 'shukla_room' && quest === 17) {
    return {
      id: 'shukla_1996_twist',
      lines: [
        { speaker: 'SHUKLA', text: 'No inspection tonight, Verma. Put your kettle back where it belongs.' },
        { speaker: 'SYSTEM', text: 'Warden Shukla sets the kettle down beside a creased Polaroid dated September 1996.' },
        { speaker: 'SHUKLA', text: 'Room 304, twenty-eight years ago. That’s me by the window — and my junior partner, Vikram Rao.' },
        { speaker: 'SHUKLA', text: 'I locked your kettle in my storeroom so Kabir’s formal complaint would have zero evidence when it reached the Dean.' },
        { speaker: 'ROHAN', text: 'Sir — you protected us the whole semester?' },
        { speaker: 'SHUKLA', text: 'Rules keep the building standing. Good people keep it worth living in. Show Vikram that photograph tomorrow.' },
      ],
      onComplete: { type: 'ADVANCE_QUEST', to: 18 },
    };
  }

  if (npcId === 'kabir_aud' && quest === 18) {
    return {
      id: 'kabir_father_scene',
      lines: [
        { speaker: 'SYSTEM', text: 'Outside the auditorium doors, a harsh voice crackles from Kabir’s phone: "Disqualified? Do not bother coming home this weekend."' },
        { speaker: 'KABIR', text: '…Yes, Dad. I understand.' },
        { speaker: 'ROHAN', text: '(For the first time, he didn’t look arrogant. He just looked scared.)' },
      ],
      choices: {
        prompt: 'Kabir stands alone outside the stage doors.',
        options: [
          {
            choiceId: 'C7',
            side: 'A',
            label: 'Offer Kabir a place on the team',
            sublabel: 'Unlocks Kabir’s support in the final pitch',
            unchosenLabel: 'Walk inside without speaking',
            alternateHint: 'What if you had left Kabir outside the doors?',
            outcomeLine: 'Kabir stared at you, caught off guard, and finally nodded.',
            effects: { setFlags: { redeemedKabir: true } },
            followUp: [
              { speaker: 'ROHAN', text: 'Can you run distribution and unit numbers without taking shortcuts? We could use the help.' },
              { speaker: 'KABIR', text: 'You’re more forgiving than I deserve, Verma. Give me the deck.' },
            ],
            afterAction: { type: 'ADVANCE_QUEST', to: 19 },
          },
          {
            choiceId: 'C7',
            side: 'B',
            label: 'Walk inside without speaking',
            sublabel: 'Proceed straight to the stage',
            unchosenLabel: 'Offer Kabir a place on the team',
            alternateHint: 'What if you had offered Kabir a second chance?',
            outcomeLine: 'You stepped past the glass doors into the auditorium lights.',
            effects: { setFlags: { redeemedKabir: false } },
            afterAction: { type: 'ADVANCE_QUEST', to: 19 },
          },
        ],
      },
    };
  }

  if ((npcId === 'vikram_aud' || npcId === 'stage_mic') && quest === 19) {
    return {
      id: 'vikram_final_intro',
      lines: [
        { speaker: 'INVESTOR', text: 'Welcome to the Founders’ Conclave finals. A ₹5,00,000 seed grant is on the table. Tell me why your team lasts past college.' },
      ],
      onComplete: { type: 'START_SHOWDOWN', id: 'VIKRAM_PITCH' },
    };
  }

  // === Ambient Side Conversations ===
  if (npcId === 'ramesh_canteen') {
    return {
      id: 'ramesh_shop',
      lines: [{ speaker: 'RAMESH', text: 'Long week, beta? Grab hot tea or a samosa before you head back in.' }],
      onComplete: { type: 'OPEN_SHOP' },
    };
  }
  if (npcId === 'meera_canteen') {
    return {
      id: 'meera_idle',
      lines: [
        { speaker: 'MEERA', text: 'Priya pretends she’s only looking at the hostel clock tower, Rohan. She checks if your window light is still on.' },
      ],
    };
  }
  if (npcId === 'bunty_corridor') {
    return {
      id: 'bunty_idle',
      lines: [
        { speaker: 'BUNTY', text: aiNote ? `Read your father’s note: "${aiNote}"` : 'Eleven rejections in, and somehow your floor still smells like decent coffee at 2 AM.' },
      ],
    };
  }
  if (npcId === 'bahadur_gate') {
    return {
      id: 'bahadur_idle',
      lines: [{ speaker: 'BAHADUR', text: 'The gate sees everyone leave and return, Rohan. Look after the friends who stick around.' }],
    };
  }
  if (npcId === 'didi_quad') {
    return {
      id: 'didi_idle',
      lines: [{ speaker: 'DIDI', text: 'More gets decided in this corridor than inside half the lecture halls.' }],
    };
  }
  if (npcId === 'shukla_office') {
    return {
      id: 'shukla_idle',
      lines: [{ speaker: 'SHUKLA', text: 'Keep your attendance above seventy-five and your noise below twelve decibels, Verma.' }],
    };
  }
  if (npcId === 'chaturvedi_lab') {
    return {
      id: 'chat_idle',
      lines: [{ speaker: 'CHATURVEDI', text: 'Tell the truth in a viva and people can teach you. Bluff, and you only waste everyone’s time.' }],
    };
  }
  if (npcId === 'chotu_room') {
    return {
      id: 'chotu_idle',
      lines: [{ speaker: 'CHOTU', text: 'Orders are lining up outside whenever you’re ready, bhaiya.' }],
    };
  }
  if (npcId === 'priya_aud') {
    return {
      id: 'priya_aud_idle',
      lines: [{ speaker: 'PRIYA', text: 'Slide deck is checked, prototype is booted. Ready when you are.' }],
    };
  }

  return null;
}

export function getObjectDialogue(objId: string, quest: number, flags: StoryFlags): DialogueSequence | null {
  if (objId === 'kettle') {
    if (flags.kettleConfiscated && !flags.kettleReturned) {
      return {
        id: 'kettle_missing',
        lines: [{ speaker: 'ROHAN', text: 'Warden Shukla confiscated the kettle. I should check with Ramesh Uncle at the canteen.' }],
      };
    }
    if (quest === 0) {
      return {
        id: 'kettle_tutorial',
        lines: [{ speaker: 'ROHAN', text: 'First shift of the night. Let’s clear the queue before the corridor wakes up.' }],
        onComplete: { type: 'OPEN_HUSTLE', rewardScale: 1, label: 'Night Shift · First Batch' },
      };
    }
    return {
      id: 'kettle_hustle',
      lines: [{ speaker: 'ROHAN', text: 'A few students are waiting outside for late-night noodles. Run a quick batch?' }],
      onComplete: { type: 'OPEN_HUSTLE', rewardScale: quest >= 3 ? 1.5 : 1, label: 'Room 304 · Night Shift' },
    };
  }

  if (objId === 'study_desk') {
    return {
      id: 'study_boost',
      lines: [
        { speaker: 'ROHAN', text: 'An hour of uninterrupted circuit problems. Attendance pressure feels a little lighter.' },
      ],
      onComplete: { type: 'STUDY_BOOST' },
    };
  }

  if (objId === 'polaroid') {
    return {
      id: 'polaroid_view',
      lines: [
        {
          speaker: 'SYSTEM',
          text: flags.kettleReturned
            ? 'September 1996: A younger R.K. Shukla and Vikram Rao leaning over this same steel desk.'
            : 'A faded tape mark behind the notice sheet — something old was once pinned here.',
        },
      ],
    };
  }

  if (objId === 'bed') {
    return {
      id: 'bed_rest',
      lines: [{ speaker: 'ROHAN', text: 'Ten minutes off my feet. Any longer and I’ll miss the morning lecture.' }],
    };
  }

  if (objId === 'board' || objId === 'corridor_board' || objId === 'quad_board') {
    return {
      id: 'board_read',
      lines: [{ speaker: 'SYSTEM', text: 'Notice Board: "Founders’ Conclave · ₹1,00,000 Prototype Grant · Minimum 75% attendance required for finals."' }],
    };
  }

  if (objId === 'canteen_counter') {
    return {
      id: 'counter_shop',
      lines: [{ speaker: 'RAMESH', text: 'Cutting chai ₹150, hot samosa ₹300. Good for keeping a clear head.' }],
      onComplete: { type: 'OPEN_SHOP' },
    };
  }

  return null;
}
