import type { ShowdownDef, ShowdownId, StoryFlags } from './types.ts';

export const SHOWDOWNS: Record<ShowdownId, ShowdownDef> = {
  GOLU_RAGGING: {
    id: 'GOLU_RAGGING',
    title: 'RAGGING SHOWDOWN',
    subtitle: "Golu (Kabir's Crony) blocks the Quad!",
    opponent: 'GOLU',
    opponentHp: 90,
    opponentColor: '#DC2626',
    bgGradient: 'linear-gradient(180deg, #DCFCE7 0%, #86EFAC 55%, #166534 100%)',
    introLine: 'GOLU blocks Chotu! "50 pushups aur gaana gaa, fresher!"',
    winLines: [
      { speaker: 'GOLU', text: 'Arey bhai… theek hai yaar, chhod diya! Kabir bhai ko mat bolna!', emotion: '💧' },
      { speaker: 'KABIR', text: 'Room 304, huh? Big hero ban raha hai. Yaad rakhunga, Verma.', emotion: '!' },
      { speaker: 'CHOTU', text: 'Bhaiya… thank you! Patna se aaya hoon, koi nahi tha mere saath. Aaj se aapke team mein hoon!', emotion: '★' },
    ],
    loseLine: 'Golu pushed you back! Drink some Cutting Chai and stand up again.',
    rewardFee: 1500,
    rewardPriya: 6,
    moves: () => [
      { id: 'stand_up', name: 'Call Out Anti-Ragging', kind: 'HEART', power: 34, accuracy: 96, flavor: 'Golu freezes remembering the Dean notice!', effectiveness: 'SUPER' },
      { id: 'crowd', name: 'Rally Hostel Freshers', kind: 'JUGAAD', power: 26, accuracy: 95, flavor: 'Ten freshers step behind Rohan!' },
      { id: 'sarcasm', name: 'Kanpur One-Liner', kind: 'JUGAAD', power: 22, accuracy: 100, flavor: 'Even Kabir smirked for half a second!' },
      { id: 'bluff', name: 'Fake Warden Whistle', kind: 'BLUFF', power: 18, accuracy: 82, flavor: 'Half the Quad ducked behind the Banyan tree.', effectiveness: 'WEAK' },
    ],
    enemyMoves: [
      { name: 'Senior Ego Flex', damage: 16, line: 'Golu yelled: "Humse tameez se baat kar!"' },
      { name: 'Pushup Threat', damage: 20, line: 'Golu snapped his fingers at Chotu!' },
    ],
  },

  SHUKLA_RAID: {
    id: 'SHUKLA_RAID',
    title: 'HOSTEL RAID SHOWDOWN',
    subtitle: 'Warden Shukla Ji storms Room 304!',
    opponent: 'SHUKLA',
    opponentHp: 110,
    opponentColor: '#B91C1C',
    bgGradient: 'linear-gradient(180deg, #FEE2E2 0%, #FCA5A5 50%, #450A0A 100%)',
    introLine: 'SHUKLA JI swings his red torch! "Complaint aayi hai Room 304 ki!"',
    winLines: [
      { speaker: 'SHUKLA', text: 'Hmm… kettle toh main le ja raha hoon, rule rule hai.', emotion: '?' },
      { speaker: 'SHUKLA', text: 'Par sun beta… iss kamre ki deewarein bahut kuch jaanti hain. Sambhal ke rehna.', emotion: '★' },
      { speaker: 'ROHAN', text: '(Wait… he looked at the wall behind the bunk bed like he knew this room…)', emotion: '?' },
    ],
    loseLine: 'Shukla Ji’s whistle blasted your confidence! Try again — honesty hits different!',
    rewardFee: 2000,
    rewardAttendance: 2,
    moves: () => [
      { id: 'confess', name: 'Confess Honestly', kind: 'HEART', power: 40, accuracy: 98, flavor: 'Shukla Ji pauses. Something softens in his eyes…', effectiveness: 'SUPER', flagBonus: 'shuklaRespect', flagText: 'Shukla respects you!' },
      { id: 'chai_offer', name: 'Offer Adrak Chai', kind: 'JUGAAD', power: 30, accuracy: 95, flavor: 'Shukla’s mustache twitched… he loves adrak chai!', effectiveness: 'SUPER' },
      { id: 'hide', name: 'Hide Kettle in Bag', kind: 'BLUFF', power: 16, accuracy: 75, flavor: 'The kettle hissed steam straight out of your zip!', effectiveness: 'WEAK' },
      { id: 'excuse', name: '"Steam Therapy Sir"', kind: 'BLUFF', power: 12, accuracy: 80, flavor: '"Doctor ne kaha hai!" Shukla raises one eyebrow.', effectiveness: 'WEAK' },
    ],
    enemyMoves: [
      { name: 'Red Torch Beam', damage: 18, line: 'Shukla Ji swept his torch under the bed!' },
      { name: 'Hostel Rulebook Slam', damage: 22, line: '"Kettle rakhna manaa hai! Sign this!"' },
    ],
  },

  CHATURVEDI_VIVA: {
    id: 'CHATURVEDI_VIVA',
    title: 'VIVA SHOWDOWN',
    subtitle: 'Prof. D.K. Chaturvedi · 75% Detention Review',
    opponent: 'CHATURVEDI',
    opponentHp: 120,
    opponentColor: '#1D4ED8',
    bgGradient: 'linear-gradient(180deg, #DBEAFE 0%, #93C5FD 55%, #1E3A8A 100%)',
    introLine: 'PROF. CHATURVEDI slams the red register! "Formula batao, ya year back!"',
    winLines: [
      { speaker: 'CHATURVEDI', text: '…Main bhi 2nd year mein detain hua tha, Rohan. Ek saal khoya tha.', emotion: '💧' },
      { speaker: 'CHATURVEDI', text: 'Isliye sabko daraata hoon. Par aaj tumne bluff nahi kiya. Yeh lo — Merit-cum-Means form.', emotion: '★' },
      { speaker: 'CHATURVEDI', text: 'Project jeet jao, scholarship main sign karunga!', emotion: '★' },
    ],
    loseLine: 'The red register drained your nerve! Remember: Honesty is SUPER EFFECTIVE.',
    rewardFee: 3500,
    rewardAttendance: 12,
    moves: () => [
      { id: 'honest', name: '"Sir, Nahi Aata Honestly"', kind: 'HEART', power: 46, accuracy: 100, flavor: 'Chaturvedi removes his spectacles in stunned silence!', effectiveness: 'SUPER', flagBonus: 'honestViva', flagText: 'Honesty won Sir’s respect!' },
      { id: 'ohms', name: 'Kirchhoff + Ohm Flex', kind: 'TECH', power: 34, accuracy: 92, flavor: 'Clean circuit derivation straight from Kanpur repairs!', effectiveness: 'SUPER' },
      { id: 'record', name: 'Show Lab Record', kind: 'JUGAAD', power: 24, accuracy: 95, flavor: 'A bit chai-stained, mostly accurate!' },
      { id: 'bluff_viva', name: 'Bluff Random Formula', kind: 'BLUFF', power: 10, accuracy: 70, flavor: 'Chaturvedi laughed darkly. Bluffing BACKFIRED!', effectiveness: 'BACKFIRE' },
    ],
    enemyMoves: [
      { name: 'Attendance Threat', damage: 20, line: '"68 percent! Parent call lagaun?"' },
      { name: 'Chalk Piece Throw', damage: 22, line: 'Prof. Chaturvedi aimed straight at your brow!' },
    ],
  },

  KABIR_CODE: {
    id: 'KABIR_CODE',
    title: 'CODE CLASH FINALS',
    subtitle: 'Prove Who Built Priya’s Project!',
    opponent: 'KABIR',
    opponentHp: 140,
    opponentColor: '#4F46E5',
    bgGradient: 'linear-gradient(180deg, #E0E7FF 0%, #A5B4FC 55%, #312E81 100%)',
    introLine: 'KABIR smirks on stage! "Prove this code isn’t mine, Room 304 loser."',
    winLines: [
      { speaker: 'SYSTEM', text: 'JUDGES: "Commit timestamp 2:13 AM matches Priya’s GitHub. Malhotra team DISQUALIFIED!"', emotion: '★' },
      { speaker: 'KABIR', text: '…You always think you’re better than everyone, don’t you?', emotion: '💧' },
      { speaker: 'PRIYA', text: 'Rohan… I’m so sorry I doubted you.', emotion: '❤' },
    ],
    loseLine: 'Kabir’s flash slides shook the room — fire up git blame and try again!',
    rewardFee: 12000,
    rewardPriya: 20,
    moves: (f: StoryFlags) => [
      { id: 'git_blame', name: 'git blame · 2:13 AM', kind: 'TECH', power: 48, accuracy: 100, flavor: 'Every judge gasped at the real commit history!', effectiveness: 'SUPER' },
      {
        id: 'witness',
        name: f.forgaveChotu ? 'Call Chotu as Witness!' : 'Show Canteen Receipt',
        kind: 'HEART',
        power: f.forgaveChotu ? 54 : 26,
        accuracy: 100,
        flavor: f.forgaveChotu
          ? 'Chotu stepped on stage shaking — and told the WHOLE truth!'
          : 'You flashed Ramesh Kaka’s paid tab slip!',
        effectiveness: f.forgaveChotu ? 'SUPER' : 'NORMAL',
      },
      { id: 'live_demo', name: 'Live Hardware Demo', kind: 'TECH', power: 36, accuracy: 92, flavor: 'Rohan’s soldered prototype lit up flawlessly!' },
      { id: 'roast', name: 'Roast His Slides', kind: 'JUGAAD', power: 24, accuracy: 90, flavor: 'The auditorium exploded laughing!' },
    ],
    enemyMoves: [
      { name: 'Fancy Paid Slides', damage: 22, line: 'Kabir flashed 4K animations hired off Fiverr!' },
      { name: 'Daddy’s Influence Flex', damage: 26, line: '"My father donated that stage, judge!"' },
    ],
  },

  VIKRAM_PITCH: {
    id: 'VIKRAM_PITCH',
    title: 'SHARK TANK FINALE',
    subtitle: 'Pitch Room 304 to Alumni Angel Vikram Rao',
    opponent: 'INVESTOR',
    opponentHp: 160,
    opponentColor: '#0F172A',
    bgGradient: 'linear-gradient(180deg, #FEF3C7 0%, #F59E0B 52%, #1E1B4B 100%)',
    introLine: 'VIKRAM RAO leans forward: "Make me believe Room 304 can beat the world."',
    winLines: [
      { speaker: 'INVESTOR', text: 'I’ve heard a hundred pitches this year. You’re the only one who didn’t forget his people.', emotion: '★' },
      { speaker: 'INVESTOR', text: 'Here’s your term sheet — ₹5,00,000 seed capital. Welcome to the family, CEO!', emotion: '★' },
    ],
    loseLine: 'Vikram closed his golden pen… "Not ready yet, kid."',
    rewardFee: 48000,
    moves: (f: StoryFlags) => [
      {
        id: 'priya_demo',
        name: f.priyaCofounder || f.teamedWithPriya ? "Priya's Live Demo" : 'Solo Tech Demo',
        kind: 'TECH',
        power: f.priyaCofounder ? 56 : f.teamedWithPriya ? 44 : 30,
        accuracy: 100,
        flavor: f.priyaCofounder
          ? 'Priya walked up beside you — the crowd roared!'
          : 'You pulled off a tense solo demo!',
        effectiveness: f.priyaCofounder ? 'SUPER' : 'NORMAL',
      },
      {
        id: 'shukla_1996',
        name: f.shuklaRespect ? "Shukla's 1996 Photo" : 'Campus Traction Stats',
        kind: 'HEART',
        power: f.shuklaRespect ? 52 : 34,
        accuracy: 100,
        flavor: f.shuklaRespect
          ? 'Vikram froze staring at his own 1996 smile with Shukla Ji…'
          : 'You read out every late-night order from Room 304!',
        effectiveness: f.shuklaRespect ? 'SUPER' : 'NORMAL',
      },
      {
        id: 'crowd_cheer',
        name: f.savedBunty ? "Bunty's Hostel Cheer!" : "Chotu's Ops Plan",
        kind: 'JUGAAD',
        power: f.savedBunty || f.forgaveChotu ? 48 : 28,
        accuracy: 98,
        flavor: f.savedBunty
          ? 'The entire Block B roared from the back row!'
          : 'Clean delivery margins on every hostel floor!',
        effectiveness: f.savedBunty ? 'SUPER' : 'NORMAL',
      },
      {
        id: 'kabir_net',
        name: f.redeemedKabir ? "Kabir's Network Pitch" : 'Honest ₹48K Story',
        kind: 'HEART',
        power: f.redeemedKabir ? 54 : 38,
        accuracy: 96,
        flavor: f.redeemedKabir
          ? 'Kabir stepped forward quietly: "I believe in them too."'
          : 'No buzzwords — just raw truth from a broke student.',
        effectiveness: f.redeemedKabir ? 'SUPER' : 'NORMAL',
      },
    ],
    enemyMoves: [
      { name: 'Unit Economics Grill', damage: 24, line: '"Gross margin kya hai, beta? Show numbers!"' },
      { name: 'Scale Skepticism', damage: 28, line: '"Yeh sirf ek hostel hai — India kaise jeetoge?"' },
    ],
  },
};
