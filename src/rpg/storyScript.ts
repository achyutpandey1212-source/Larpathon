import type { DialogueSequence, MapId, StoryFlags } from './types.ts';

// Complete 5-Chapter Story Script (questStep 0 → 20) from docs/08-STORY-BIBLE.md

export const QUEST_OBJECTIVES: Record<number, { chapter: 0 | 1 | 2 | 3 | 4 | 5; day: number; title: string; text: string }> = {
  0: { chapter: 0, day: 1, title: 'Prologue · ₹100 Ki Raat', text: 'Interact with Electric Kettle in Room 304 (Space / Click)' },
  1: { chapter: 1, day: 2, title: 'Ch 1 · The Kettle Cartel', text: 'Walk south to Campus Quad — help Chotu!' },
  2: { chapter: 1, day: 4, title: 'Ch 1 · The Kettle Cartel', text: 'Go east to Canteen — meet Priya & Meera!' },
  3: { chapter: 1, day: 6, title: 'Ch 1 · The Kettle Cartel', text: 'Return to Room 304 — run the Kettle night hustle!' },
  4: { chapter: 2, day: 8, title: 'Ch 2 · Lab Files & Lies', text: 'Talk to Chotu in Room 304 about Xerox orders.' },
  5: { chapter: 2, day: 10, title: 'Ch 2 · Lab Files & Lies', text: 'SHUKLA JI IS AT YOUR DOOR! Talk to him!' },
  6: { chapter: 2, day: 12, title: 'Ch 2 · Lab Files & Lies', text: 'Go west from Quad to ECE Lab — find Priya!' },
  7: { chapter: 2, day: 13, title: 'Ch 2 · Lab Files & Lies', text: 'Visit Ramesh Kaka at the Canteen for a delivery deal.' },
  8: { chapter: 3, day: 15, title: 'Ch 3 · 75% or Bust', text: '2:40 AM EMERGENCY! Choose Terrace (Bunty) OR ECE Lab (Priya)!' },
  9: { chapter: 3, day: 17, title: 'Ch 3 · 75% or Bust', text: 'Check the ECE Lab for Prof. Chaturvedi’s Viva!' },
  10: { chapter: 3, day: 19, title: 'Ch 3 · 75% or Bust', text: 'Talk to Meera in the Canteen — Priya is upset!' },
  11: { chapter: 4, day: 21, title: 'Ch 4 · The Betrayal', text: 'Find 3 clues: Bahadur (Quad), Didi (Quad), Ramesh (Canteen).' },
  12: { chapter: 4, day: 23, title: 'Ch 4 · The Betrayal', text: 'Confront Chotu in Room 304.' },
  13: { chapter: 4, day: 24, title: 'Ch 4 · The Betrayal', text: 'Incoming call from Papa Ji — check your phone!' },
  14: { chapter: 4, day: 25, title: 'Ch 4 · The Betrayal', text: 'Go north from Quad to Auditorium — Code Clash Finals!' },
  15: { chapter: 4, day: 26, title: 'Ch 4 · The Betrayal', text: 'Meet Priya in the rain outside the Canteen.' },
  16: { chapter: 4, day: 26, title: 'Ch 4 · The Betrayal', text: 'Step outside to Room 304 — 48 hours left!' },
  17: { chapter: 5, day: 28, title: 'Ch 5 · Shark Tank Campus', text: 'Talk to Shukla Ji inside Room 304!' },
  18: { chapter: 5, day: 29, title: 'Ch 5 · Shark Tank Campus', text: 'Go to Auditorium — Kabir & his father are at the gate!' },
  19: { chapter: 5, day: 30, title: 'Ch 5 · Shark Tank Campus', text: 'Step up to Vikram Rao on stage — Final Pitch!' },
};

export interface ChapterPreset {
  id: string;
  label: string;
  questStep: number;
  map: MapId;
  tx: number;
  ty: number;
  feeFund: number;
  attendance: number;
  priyaBond: number;
  chotuTrust: number;
  flags?: Partial<StoryFlags>;
}

export const CHAPTER_PRESETS: ChapterPreset[] = [
  { id: 'PRO', label: 'Prologue', questStep: 0, map: 'ROOM_304', tx: 9, ty: 5, feeFund: 100, attendance: 82, priyaBond: 20, chotuTrust: 40 },
  { id: 'CH1', label: 'Ch 1 · Quad', questStep: 1, map: 'CAMPUS_QUAD', tx: 9, ty: 9, feeFund: 2600, attendance: 80, priyaBond: 25, chotuTrust: 45 },
  { id: 'CH2', label: 'Ch 2 · Raid', questStep: 5, map: 'ROOM_304', tx: 9, ty: 5, feeFund: 8500, attendance: 78, priyaBond: 42, chotuTrust: 65, flags: { fixedPriyaFree: true } },
  { id: 'CH3', label: 'Ch 3 · 2:40 AM', questStep: 8, map: 'HOSTEL_CORRIDOR', tx: 10, ty: 5, feeFund: 16500, attendance: 68, priyaBond: 56, chotuTrust: 75, flags: { fixedPriyaFree: true, teamedWithPriya: true, kettleConfiscated: true, shuklaRespect: true } },
  { id: 'CH4', label: 'Ch 4 · Betrayal', questStep: 12, map: 'ROOM_304', tx: 9, ty: 6, feeFund: 26000, attendance: 80, priyaBond: 62, chotuTrust: 60, flags: { fixedPriyaFree: true, teamedWithPriya: true, savedBunty: true, shuklaRespect: true, honestViva: true, cluesFound: ['bahadur', 'didi', 'ramesh'] } },
  { id: 'CH5', label: 'Ch 5 · Finale', questStep: 17, map: 'ROOM_304', tx: 9, ty: 5, feeFund: 38000, attendance: 84, priyaBond: 86, chotuTrust: 90, flags: { fixedPriyaFree: true, teamedWithPriya: true, savedBunty: true, shuklaRespect: true, honestViva: true, forgaveChotu: true, toldPapaTruth: true, priyaCofounder: true, cluesFound: ['bahadur', 'didi', 'ramesh'] } },
];

export const PROLOGUE_INTRO: DialogueSequence = {
  id: 'prologue_intro',
  lines: [
    { speaker: 'SYSTEM', text: '1:47 AM · ROOM 304. Your phone vibrates sharply against the steel desk.', emotion: '!' },
    { speaker: 'SYSTEM', text: 'ERP NOTICE: Semester fee ₹48,000 due in 30 days — or your name will be struck off.' },
    { speaker: 'DAD', text: 'Beta… Kanpur mein baarish ne dukaan dubo di. Fees mein thoda time lagega, maaf kar dena.', emotion: '💧' },
    { speaker: 'ROHAN', text: 'Papa, aap bilkul tension mat lo! Mujhe college se scholarship mil gayi hai. Sab theek hai!' },
    { speaker: 'SYSTEM', text: 'Call ended. UPI Balance: ₹100. Electric kettle hidden under the bed. Knock-knock!' },
    { speaker: 'CHOTU', text: 'Bhaiya… Maggi hai kya? Mess mein aaj phir paani wali lauki thi!', emotion: '?' },
    { speaker: 'ROHAN', text: '30 din… ₹48,000. Chal, Jugaad Inc. kholte hain. Walk to the Kettle & press Space!', emotion: '★' },
  ],
};

export const PAPA_CHETAK_CALL: DialogueSequence = {
  id: 'papa_chetak',
  title: 'Incoming Call · Papa Ji',
  lines: [
    { speaker: 'DAD', text: 'Beta! ₹6,000 bheje hain UPI pe. Time pe kharcha nikaal lena.', emotion: '★' },
    { speaker: 'ROHAN', text: 'Papa… itne paise kahan se aaye? Dukaan toh baarish mein…' },
    { speaker: 'DAD', text: 'Woh purani Bajaj Chetak thi na? Padh liya maine — padosi Sharma ne le li. Tu bas khush reh, beta.', emotion: '💧' },
    { speaker: 'ROHAN', text: '(My throat went completely tight. He sold his scooter for a lie I never told him…)' },
  ],
  choices: {
    prompt: 'What do you tell Papa Ji right now?',
    options: [
      {
        choiceId: 'C5',
        side: 'A',
        label: 'Tell Papa the WHOLE truth',
        sublabel: 'Confess ₹48,000 fee + Gain Papa’s Blessing',
        unchosenLabel: 'Keep lying ("Sab theek hai")',
        alternateHint: 'What if you kept hiding the ₹48,000 struggle from Papa Ji?',
        outcomeLine: 'You finally told Papa the truth. He didn’t scold you — he gave you his blessing.',
        effects: {
          feeDelta: 6000,
          addItem: 'papas_blessing',
          setFlags: { toldPapaTruth: true },
        },
        followUp: [
          { speaker: 'ROHAN', text: 'Papa… mujhe koi scholarship nahi mili. ₹48,000 bache hain… main darr gaya tha.' },
          { speaker: 'DAD', text: 'Pagal ladke… itna bada bojh akele kyun uthaya? Papa zinda hai na! Milke ladenge.', emotion: '❤' },
          { speaker: 'SYSTEM', text: 'Received special item: PAPA’S BLESSING (Full Resolve heal in battle)!' },
        ],
        afterAction: { type: 'ADVANCE_QUEST', to: 14 },
      },
      {
        choiceId: 'C5',
        side: 'B',
        label: 'Keep hiding it ("Sab theek hai")',
        sublabel: '+₹6,000 · Keep carrying it solo',
        unchosenLabel: 'Tell Papa the WHOLE truth',
        alternateHint: 'What if you had finally trusted Papa Ji with the truth?',
        outcomeLine: 'You kept the lie alive. The weight in Room 304 grew heavier.',
        effects: {
          feeDelta: 6000,
          setFlags: { toldPapaTruth: false },
        },
        followUp: [
          { speaker: 'ROHAN', text: 'Thank you Papa… main sab sambhaal lunga. Tension mat lo.' },
          { speaker: 'DAD', text: 'Haan beta… par tu apni Maa pe gaya hai, kuch batata nahi. Dhyaan rakhna.' },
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
  // === PROLOGUE / CH 1 ===
  if ((npcId === 'golu_quad' || npcId === 'chotu_quad' || npcId === 'kabir_quad') && quest === 1) {
    return {
      id: 'quad_ragging',
      lines: [
        { speaker: 'GOLU', text: 'Oye chashmish! 50 pushups maar aur "Kajra Re" gaake dikha!', emotion: '!' },
        { speaker: 'CHOTU', text: 'Bhaiya… please… mere pair kaamp rahe hain…', emotion: '💧' },
        { speaker: 'KABIR', text: 'Chill kar, Room 304. Tere jaise gareeb logon ka yahan koi kaam nahi.' },
        { speaker: 'ROHAN', text: 'Chhod de use, Kabir. Apne size ke bande se lad!' },
      ],
      onComplete: { type: 'START_SHOWDOWN', id: 'GOLU_RAGGING' },
    };
  }

  if (npcId === 'priya_canteen' && quest === 2) {
    return {
      id: 'canteen_meetcute',
      lines: [
        { speaker: 'PRIYA', text: 'Oh! Watch out—!', emotion: '!' },
        { speaker: 'SYSTEM', text: '*SPLASH!* Hot cutting chai pours right across Rohan’s hand-drawn circuit diagram.' },
        { speaker: 'PRIYA', text: 'Oops… sorry! Waise your op-amp feedback loop was backwards anyway.', emotion: '?' },
        { speaker: 'MEERA', text: 'Oho! Smooth entry, Priya. Also… her Arduino just died before tomorrow’s lab.', emotion: '❤' },
      ],
      choices: {
        prompt: 'Priya’s Arduino board is smoking slightly. Your move?',
        options: [
          {
            choiceId: 'C1',
            side: 'A',
            label: 'Fix Priya’s Arduino for FREE',
            sublabel: '+18% Priya ❤ · Builds real trust',
            unchosenLabel: 'Charge ₹500 ("Business is business")',
            alternateHint: 'What if you had charged Priya like a cold hustler?',
            outcomeLine: 'You soldered her board cleanly under the canteen fan. Priya couldn’t stop smiling.',
            effects: { priyaDelta: 18, setFlags: { fixedPriyaFree: true } },
            followUp: [
              { speaker: 'PRIYA', text: 'Whoa… 40 seconds! Free mein kyun kiya? Tum jaise log ab kam milte hain, Rohan.', emotion: '❤' },
              { speaker: 'ROHAN', text: 'Bas chai ki keemat samajh lo. Milte hain!' },
            ],
            afterAction: { type: 'ADVANCE_QUEST', to: 3 },
          },
          {
            choiceId: 'C1',
            side: 'B',
            label: 'Charge ₹500 ("Business first")',
            sublabel: '+₹1,500 Fee Fund · Priya intrigued',
            unchosenLabel: 'Fix Priya’s Arduino for FREE',
            alternateHint: 'What if you had fixed Priya’s Arduino out of kindness?',
            outcomeLine: 'You fixed it cleanly and pocketed cash. Priya raised an eyebrow and smiled.',
            effects: { feeDelta: 1500, priyaDelta: 5, setFlags: { fixedPriyaFree: false } },
            followUp: [
              { speaker: 'PRIYA', text: 'Cold, Verma! Par skill real hai. Fair deal — rakh lo paise.' },
            ],
            afterAction: { type: 'ADVANCE_QUEST', to: 3 },
          },
        ],
      },
    };
  }

  // === CH 2 ===
  if (npcId === 'chotu_room' && quest === 4) {
    return {
      id: 'chotu_xerox',
      lines: [
        { speaker: 'CHOTU', text: 'Bhaiya! 1st year group mein 30 log Xerox lab-file maang rahe hain!', emotion: '★' },
        { speaker: 'CHOTU', text: 'Kabir ke "Malhotra Notes" ka dhandha aadha reh gaya! Woh bahut gussa hai!' },
        { speaker: 'ROHAN', text: 'Easy paisa! Par wait… darwaaze ke neeche yeh slip kisne daali?' },
        { speaker: 'SYSTEM', text: 'NOTICE: "Room 304 — Surprise Inspection. — Warden Shukla Ji."' },
      ],
      onComplete: { type: 'ADVANCE_QUEST', to: 5 },
    };
  }

  if (npcId === 'shukla_room' && quest === 5) {
    return {
      id: 'shukla_confront',
      lines: [
        { speaker: 'SHUKLA', text: 'KHOLO DARWAAZA! Written complaint aayi hai ki Room 304 mein illegal canteen chal rahi hai!', emotion: '!' },
        { speaker: 'ROHAN', text: '(Kabir ne complaint daal di… ab bas Shukla Ji ko handle karna padega!)' },
      ],
      onComplete: { type: 'START_SHOWDOWN', id: 'SHUKLA_RAID' },
    };
  }

  if (npcId === 'priya_lab' && quest === 6) {
    return {
      id: 'lab_hackathon_invite',
      lines: [
        { speaker: 'PRIYA', text: 'Rohan! Heard about your kettle… sorry. Wait — Campus Code Clash aa raha hai. ₹1,00,000 prize!', emotion: '★' },
        { speaker: 'PRIYA', text: 'Mere parents ne US Master’s ka loan le liya hai. Par mujhe India mein apna product banana hai. Partner banoge?' },
        { speaker: 'SYSTEM', text: 'PHONE BUZZ — KABIR: "Join my team instead. ₹10,000 cash right now. Forget Priya."' },
      ],
      choices: {
        prompt: 'Whose team do you join for Campus Code Clash?',
        options: [
          {
            choiceId: 'C2',
            side: 'A',
            label: 'Team up with Priya',
            sublabel: '+22% Priya ❤ · Romance & Innovation Route',
            unchosenLabel: "Take Kabir's ₹10,000 buyout",
            alternateHint: 'What if you had taken Kabir’s easy ₹10,000 cash?',
            outcomeLine: 'You chose Priya’s dream over Kabir’s paycheck. Something clicked between you two.',
            effects: { priyaDelta: 22, setFlags: { teamedWithPriya: true } },
            followUp: [
              { speaker: 'PRIYA', text: 'I knew you’d say yes. Chalo — college hila dete hain!', emotion: '❤' },
            ],
            afterAction: { type: 'ADVANCE_QUEST', to: 7 },
          },
          {
            choiceId: 'C2',
            side: 'B',
            label: "Take Kabir's ₹10,000 buyout",
            sublabel: '+₹10,000 Fee Fund · -18% Priya',
            unchosenLabel: 'Team up with Priya',
            alternateHint: 'What if you had chosen Priya instead of Kabir’s money?',
            outcomeLine: 'The ₹10,000 hit your UPI instantly — and Priya’s smile vanished.',
            effects: { feeDelta: 10000, priyaDelta: -18, setFlags: { teamedWithPriya: false } },
            followUp: [
              { speaker: 'PRIYA', text: '…Oh. So it really is only about money for you. Good luck, Rohan.', emotion: '💧' },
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
        { speaker: 'RAMESH', text: 'Arey Rohan! Kettle chala gaya toh kya hua — raat ko meri chai deliver kar, 40% tera!', emotion: '★' },
        { speaker: 'SYSTEM', text: 'Earned ₹4,000 advance! SMS: "Attendance: 68%! Detention Review tomorrow!"' },
        { speaker: 'CHOTU', text: '2:40 AM PHONE CALL: Bhaiya… Bunty Bhaiya terrace pe akele baithe hain. Kuch theek nahi lag raha!', emotion: '!' },
        { speaker: 'PRIYA', text: 'TEXT: "Lab mein aa jao please… demo crash ho raha hai, darr lag raha hai 😭"', emotion: '❤' },
      ],
      choices: {
        prompt: '2:40 AM — Two people need you RIGHT NOW. Where do you go?',
        options: [
          {
            choiceId: 'C3',
            side: 'A',
            label: 'Run to Terrace for Bunty Bhaiya',
            sublabel: 'Save a friend · Hostel Karma',
            unchosenLabel: 'Go to ECE Lab for Priya',
            alternateHint: 'What if you had spent that late night alone in the ECE Lab with Priya?',
            outcomeLine: 'You sat beside Bunty under the stars. Some victories aren’t measured in rupees.',
            effects: { feeDelta: 4000, setFlags: { savedBunty: true } },
            followUp: [
              { speaker: 'BUNTY', text: '11 interviews rejected, Rohan. Ghar mein loan hai… laga sab khatam ho gaya.', emotion: '💧' },
              { speaker: 'ROHAN', text: 'Main hoon na, Bhaiya. Chai piyo — subah phir ladenge.' },
              { speaker: 'BUNTY', text: 'Tu bhi sab akele mat utha, Rohan. Ek din poora hostel tere peeche khada hoga.', emotion: '❤' },
            ],
            afterAction: { type: 'WARP', map: 'TERRACE', tx: 9, ty: 5, dir: 'up' },
          },
          {
            choiceId: 'C3',
            side: 'B',
            label: 'Run to ECE Lab for Priya',
            sublabel: '+26% Priya ❤ · Dramatic romance scene',
            unchosenLabel: 'Run to Terrace for Bunty Bhaiya',
            alternateHint: 'What if you had checked on Bunty Bhaiya on the terrace?',
            outcomeLine: 'Power cut in the lab, phone flashlights glowing, an unforgettable almost-kiss.',
            effects: { feeDelta: 4000, priyaDelta: 26, setFlags: { lateNightLabRomance: true } },
            followUp: [
              { speaker: 'SYSTEM', text: '*CLICK!* Power cut. Only stars and the amber LED on the breadboard remain.' },
              { speaker: 'PRIYA', text: 'Tumhare saath darr nahi lagta, Rohan…' },
              { speaker: 'SYSTEM', text: 'Your fingers brush on the oscilloscope — then the lights snap back on!', emotion: '❤' },
            ],
            afterAction: { type: 'WARP', map: 'ECE_LAB', tx: 9, ty: 5, dir: 'up' },
          },
        ],
      },
    };
  }

  // === CH 3 ===
  if ((npcId === 'chaturvedi_lab' || npcId === 'priya_lab') && (quest === 8 || quest === 9)) {
    if (quest === 8) return null; // wait until C3 picks destination
    return {
      id: 'chaturvedi_viva',
      lines: [
        { speaker: 'CHATURVEDI', text: 'Rohan Verma! 68% attendance! Ek chance deta hoon — SURPRISE VIVA!', emotion: '!' },
        { speaker: 'ROHAN', text: '(Bluff karne ki galti mat karna… sach bolo!)' },
      ],
      onComplete: { type: 'START_SHOWDOWN', id: 'CHATURVEDI_VIVA' },
    };
  }

  if (npcId === 'meera_canteen' && quest === 10) {
    return {
      id: 'betrayal_news',
      lines: [
        { speaker: 'MEERA', text: 'Rohan… bura news hai. Prelim results aa gaye. Kabir’s team submitted PRIYA’S EXACT CODE.', emotion: '!' },
        { speaker: 'MEERA', text: 'She cried in the washroom for an hour. Sab bol rahe hain tune code bech diya.' },
        { speaker: 'ROHAN', text: 'Kya?! Mera laptop toh Room 304 mein hi tha! I’ll find the truth — talk to Bahadur, Didi, and Ramesh Kaka!' },
      ],
      onComplete: { type: 'ADVANCE_QUEST', to: 11 },
    };
  }

  // === CH 4: 3-CLUE INVESTIGATION ===
  if (npcId === 'bahadur_gate' && quest === 11 && !flags.cluesFound.includes('bahadur')) {
    return {
      id: 'clue_bahadur',
      lines: [
        { speaker: 'BAHADUR', text: 'Rohan beta… raat 1 baje Chotu Kabir ke kamre ke bahar khada tha. Aankhein laal thi rone se.', emotion: '!' },
        { speaker: 'SYSTEM', text: `CLUE ${flags.cluesFound.length + 1}/3 FOUND: Chotu visited Kabir at 1 AM.` },
      ],
      onComplete: { type: 'ADVANCE_QUEST', to: flags.cluesFound.length + 1 >= 3 ? 12 : 11 },
    };
  }

  if (npcId === 'didi_quad' && quest === 11 && !flags.cluesFound.includes('didi')) {
    return {
      id: 'clue_didi',
      lines: [
        { speaker: 'DIDI', text: 'Haan, Chotu kal ek blue pendrive borrow karke gaya tha. Haath kaamp rahe the uske.', emotion: '?' },
        { speaker: 'SYSTEM', text: `CLUE ${flags.cluesFound.length + 1}/3 FOUND: Chotu borrowed a pendrive.` },
      ],
      onComplete: { type: 'ADVANCE_QUEST', to: flags.cluesFound.length + 1 >= 3 ? 12 : 11 },
    };
  }

  if (npcId === 'ramesh_canteen' && quest === 11 && !flags.cluesFound.includes('ramesh')) {
    return {
      id: 'clue_ramesh',
      lines: [
        { speaker: 'RAMESH', text: 'Ajeeb baat hai beta — Kabir ne subah aake Chotu ka ₹3,000 canteen tab bina pooche clear kar diya!', emotion: '!' },
        { speaker: 'SYSTEM', text: `CLUE ${flags.cluesFound.length + 1}/3 FOUND: Kabir bought off Chotu’s debt!` },
      ],
      onComplete: { type: 'ADVANCE_QUEST', to: flags.cluesFound.length + 1 >= 3 ? 12 : 11 },
    };
  }

  if (npcId === 'chotu_room' && quest === 12) {
    return {
      id: 'chotu_confront',
      lines: [
        { speaker: 'CHOTU', text: 'Bhaiya… please maar lo mujhe… Maa Patna ke hospital mein thi… ₹30,000 chahiye the…', emotion: '💧' },
        { speaker: 'CHOTU', text: 'Kabir ne bill bhar diya — badle mein Priya didi ka code maanga. Main majboor tha bhaiya…', emotion: '💧' },
      ],
      choices: {
        prompt: 'Chotu betrayed your trust to save his mother. What do you do?',
        options: [
          {
            choiceId: 'C4',
            side: 'A',
            label: 'Forgive Chotu & fight together',
            sublabel: 'Unlocks Chotu Witness move in Finals!',
            unchosenLabel: 'Throw Chotu out of Room 304',
            alternateHint: 'What if you had kicked Chotu out without forgiving him?',
            outcomeLine: 'You hugged your broken little brother. Tomorrow you both face Kabir.',
            effects: { chotuTrustDelta: 35, setFlags: { forgaveChotu: true } },
            followUp: [
              { speaker: 'ROHAN', text: 'Maa theek hai na? Tu chhota bhai hai mera. Galat hua — par kal stage pe sach bolke theek karenge.' },
              { speaker: 'CHOTU', text: 'Bhaiya… main sach bolunga. Chahe jo ho!', emotion: '★' },
            ],
            afterAction: { type: 'ADVANCE_QUEST', to: 13 },
          },
          {
            choiceId: 'C4',
            side: 'B',
            label: 'Throw Chotu out of Room 304',
            sublabel: 'Walk into Finals alone',
            unchosenLabel: 'Forgive Chotu & fight together',
            alternateHint: 'What if you had forgiven Chotu for his mother’s sake?',
            outcomeLine: 'Chotu grabbed his thin bag and walked into the dark corridor without a word.',
            effects: { chotuTrustDelta: -40, setFlags: { forgaveChotu: false } },
            followUp: [
              { speaker: 'CHOTU', text: '…Samajh gaya bhaiya. Sorry.' },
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
        { speaker: 'KABIR', text: 'Aaj Finals hai, Verma. Poora auditorium dekh raha hai — chal prove kar!', emotion: '!' },
      ],
      onComplete: { type: 'START_SHOWDOWN', id: 'KABIR_CODE' },
    };
  }

  if (npcId === 'priya_canteen' && quest === 15) {
    return {
      id: 'canteen_rain_confession',
      lines: [
        { speaker: 'SYSTEM', text: 'Monsoon rain pours over Ramesh Kaka’s awning. Two steaming cups rest on the wet bench.' },
        { speaker: 'PRIYA', text: 'You could have told me about the ₹48,000 fees, Rohan. You don’t have to carry everything alone.', emotion: '❤' },
        { speaker: 'PRIYA', text: 'My US offer letter expires tomorrow… tell me honestly. What do YOU want?' },
      ],
      choices: {
        prompt: 'Outside the rainy canteen, Priya waits for your answer.',
        options: [
          {
            choiceId: 'C6',
            side: 'A',
            label: 'Ask her to co-found Jugaad Inc.',
            sublabel: '+25% Priya ❤ · Build together in India!',
            unchosenLabel: 'Tell her to chase her US dream',
            alternateHint: 'What if you had let Priya take the US flight for her parents?',
            outcomeLine: 'Under the rain, Priya grabbed your hand: "Partners — in everything."',
            effects: { priyaDelta: 25, setFlags: { priyaCofounder: true } },
            followUp: [
              { speaker: 'PRIYA', text: 'I’m staying, Rohan. Let’s win Shark Tank tomorrow and prove it right here!', emotion: '❤' },
            ],
            afterAction: { type: 'ADVANCE_QUEST', to: 17 },
          },
          {
            choiceId: 'C6',
            side: 'B',
            label: 'Tell her to chase her US dream',
            sublabel: 'Selfless love · Bittersweet path',
            unchosenLabel: 'Ask her to co-found Jugaad Inc.',
            alternateHint: 'What if you had asked Priya to stay and co-found with you?',
            outcomeLine: 'She wiped a raindrop from your cheek. "I’ll always be rooting for Room 304."',
            effects: { priyaDelta: 10, setFlags: { priyaCofounder: false } },
            followUp: [
              { speaker: 'PRIYA', text: 'You always put everyone else first… win tomorrow for both of us, okay?', emotion: '💧' },
            ],
            afterAction: { type: 'ADVANCE_QUEST', to: 17 },
          },
        ],
      },
    };
  }

  // === CH 5: THE 1996 TWIST & FINALE ===
  if (npcId === 'shukla_room' && quest === 17) {
    return {
      id: 'shukla_1996_twist',
      lines: [
        { speaker: 'SHUKLA', text: 'Aaj koi raid nahi hai, beta. Apna saman wapas le lo.', emotion: '★' },
        { speaker: 'SYSTEM', text: 'Shukla Ji sets your electric kettle on the desk — next to a faded 1996 Polaroid.' },
        { speaker: 'SHUKLA', text: '1996. Room 304. Yeh main hoon — aur yeh mere junior chai partner: VIKRAM RAO.', emotion: '★' },
        { speaker: 'SHUKLA', text: 'Jugaad Inc. ka pehla CEO main tha! Kettle maine isliye chhupaya tha taaki Kabir ki Dean complaint ke paas koi proof na bache!' },
        { speaker: 'ROHAN', text: 'Sir… aapne poora semester humein bachaya?!', emotion: '❤' },
        { speaker: 'SHUKLA', text: 'Ab jao Auditorium. Vikram ko yeh photo dikhana — aur jeet ke aana!' },
      ],
      onComplete: { type: 'ADVANCE_QUEST', to: 18 },
    };
  }

  if (npcId === 'kabir_aud' && quest === 18) {
    return {
      id: 'kabir_father_scene',
      lines: [
        { speaker: 'SYSTEM', text: 'At the Auditorium gate, Kabir’s father shouts on speaker: "Disqualified?! You’re a disgrace to my name!"' },
        { speaker: 'KABIR', text: '…Sorry Dad. Yes Dad.', emotion: '💧' },
        { speaker: 'ROHAN', text: '(For the first time, I didn’t see a villain. I saw someone terrified of letting his father down.)' },
      ],
      choices: {
        prompt: 'Kabir stands alone outside the spotlight. Your move?',
        options: [
          {
            choiceId: 'C7',
            side: 'A',
            label: 'Offer Kabir a spot on the team',
            sublabel: 'True redemption · Unlocks Kabir pitch move!',
            unchosenLabel: 'Walk past him into the spotlight',
            alternateHint: 'What if you had walked past Kabir and left him behind?',
            outcomeLine: 'Kabir stared in disbelief — and nodded with tears in his eyes.',
            effects: { setFlags: { redeemedKabir: true } },
            followUp: [
              { speaker: 'ROHAN', text: 'Sales aur investor decks sambhaalega? Sab akele mat utha, Kabir.' },
              { speaker: 'KABIR', text: '…Tu pagal hai, Verma. Par thank you.', emotion: '★' },
            ],
            afterAction: { type: 'ADVANCE_QUEST', to: 19 },
          },
          {
            choiceId: 'C7',
            side: 'B',
            label: 'Walk past him into the spotlight',
            sublabel: 'Let karma handle Kabir',
            unchosenLabel: 'Offer Kabir a spot on the team',
            alternateHint: 'What if you had offered Kabir one last chance?',
            outcomeLine: 'You straightened your hoodie and stepped onto the Shark Tank stage.',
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
        { speaker: 'INVESTOR', text: 'Welcome to Shark Tank Campus! ₹5,00,000 seed capital is on the table. Show me Room 304!', emotion: '★' },
      ],
      onComplete: { type: 'START_SHOWDOWN', id: 'VIKRAM_PITCH' },
    };
  }

  // === Ambient side NPC chats ===
  if (npcId === 'ramesh_canteen') {
    return {
      id: 'ramesh_shop',
      lines: [{ speaker: 'RAMESH', text: 'Arre beta, thak gaya kya? Garam chai ya samose se Resolve wapas bhar lo!' }],
      onComplete: { type: 'OPEN_SHOP' },
    };
  }
  if (npcId === 'meera_canteen') {
    return {
      id: 'meera_idle',
      lines: [
        { speaker: 'MEERA', text: 'Priya keeps stealing glances at Room 304’s light every night. Just saying!', emotion: '❤' },
      ],
    };
  }
  if (npcId === 'bunty_corridor') {
    return {
      id: 'bunty_idle',
      lines: [
        { speaker: 'BUNTY', text: aiNote ? `Papa Ji ka WhatsApp dekha? "${aiNote}"` : '11 rejections ho gaye, par teri Maggi se umeed zinda hai, chhote!' },
      ],
    };
  }
  if (npcId === 'bahadur_gate') {
    return {
      id: 'bahadur_idle',
      lines: [{ speaker: 'BAHADUR', text: 'Gate pe sab dikhta hai, Rohan beta. Apne doston ko sambhaal ke rakhna.' }],
    };
  }
  if (npcId === 'didi_quad') {
    return {
      id: 'didi_idle',
      lines: [{ speaker: 'DIDI', text: 'Books se zyada kahaniyan hostel corridors mein chhupi hoti hain!' }],
    };
  }
  if (npcId === 'shukla_office') {
    return {
      id: 'shukla_idle',
      lines: [{ speaker: 'SHUKLA', text: '75% attendance aur zero kettle! …Waise adrak chai achhi banate ho tum.' }],
    };
  }
  if (npcId === 'chaturvedi_lab') {
    return {
      id: 'chat_idle',
      lines: [{ speaker: 'CHATURVEDI', text: 'Honesty in the viva, honesty in life. Form submit karna mat bhoolna!' }],
    };
  }
  if (npcId === 'chotu_room') {
    return {
      id: 'chotu_idle',
      lines: [{ speaker: 'CHOTU', text: 'Bhaiya, kettle garam hai! Jab bologe tab Maggi rush chalu!' }],
    };
  }
  if (npcId === 'priya_aud') {
    return {
      id: 'priya_aud_idle',
      lines: [{ speaker: 'PRIYA', text: 'Ready, partner? Let’s make 1996 proud!', emotion: '❤' }],
    };
  }

  return null;
}

export function getObjectDialogue(objId: string, quest: number, flags: StoryFlags): DialogueSequence | null {
  if (objId === 'kettle') {
    if (flags.kettleConfiscated && !flags.kettleReturned) {
      return {
        id: 'kettle_missing',
        lines: [{ speaker: 'ROHAN', text: 'Shukla Ji took the kettle… visit Ramesh Kaka at the Canteen to keep earning!', emotion: '💧' }],
      };
    }
    if (quest === 0) {
      return {
        id: 'kettle_tutorial',
        lines: [{ speaker: 'ROHAN', text: 'Let’s make our first batch of Midnight Masala Maggi! Time the sizzling bar!' }],
        onComplete: { type: 'OPEN_HUSTLE', rewardScale: 1, label: 'Night 0 · First Kettle Batch' },
      };
    }
    return {
      id: 'kettle_hustle',
      lines: [{ speaker: 'ROHAN', text: 'Hungry hostelers outside! Start a quick Maggi Rush for ₹ Fee Fund?' }],
      onComplete: { type: 'OPEN_HUSTLE', rewardScale: quest >= 3 ? 1.5 : 1, label: 'Room 304 · Maggi Rush!' },
    };
  }

  if (objId === 'study_desk') {
    return {
      id: 'study_boost',
      lines: [
        { speaker: 'ROHAN', text: 'Focused 1-hour revision! Solved 3 PYQs and locked down attendance.' },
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
            ? '1996 Polaroid: Young Shukla Ji & Vikram Rao grinning beside a steaming kettle in Room 304.'
            : 'Just a dusty pinned note on the wall… something faint is written behind it.',
          emotion: flags.kettleReturned ? '★' : '?',
        },
      ],
    };
  }

  if (objId === 'bed') {
    return {
      id: 'bed_rest',
      lines: [{ speaker: 'ROHAN', text: '5-minute power nap… okay maybe 6 minutes. Ready to hustle!' }],
    };
  }

  if (objId === 'board' || objId === 'corridor_board' || objId === 'quad_board') {
    return {
      id: 'board_read',
      lines: [{ speaker: 'SYSTEM', text: 'BOARD: "Campus Code Clash ₹1,00,000 Prize · Shark Tank Campus Day 30 · Keep Attendance ≥ 75%!"' }],
    };
  }

  if (objId === 'canteen_counter') {
    return {
      id: 'counter_shop',
      lines: [{ speaker: 'RAMESH', text: 'Cutting Chai ₹150 · Hot Samosa ₹300. Boosts your Resolve in Showdowns!' }],
      onComplete: { type: 'OPEN_SHOP' },
    };
  }

  return null;
}
