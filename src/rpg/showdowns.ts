import type { ShowdownDef, ShowdownId, StoryFlags } from './types.ts';

export const SHOWDOWNS: Record<ShowdownId, ShowdownDef> = {
  GOLU_RAGGING: {
    id: 'GOLU_RAGGING',
    title: 'QUAD CONFRONTATION',
    subtitle: 'Raghav is cornering Aman for free lab records',
    opponent: 'GOLU',
    opponentHp: 90,
    opponentColor: '#DC2626',
    bgGradient: 'linear-gradient(180deg, #DCFCE7 0%, #86EFAC 55%, #166534 100%)',
    introLine: 'Raghav blocks the path: "Write the three records, fresher, and nobody gets a hard time."',
    winLines: [
      { speaker: 'GOLU', text: 'Alright, calm down. Keep the notebook — no need to turn this into a committee case.' },
      { speaker: 'KABIR', text: 'Bold move, Verma. We’ll see how long you stay popular this semester.' },
      { speaker: 'CHOTU', text: 'Thank you, bhaiya. I only got to campus last month — nobody else stopped.' },
    ],
    loseLine: 'Raghav held his ground. Catch your breath and step back in.',
    rewardFee: 1500,
    rewardPriya: 6,
    moves: () => [
      { id: 'stand_up', name: 'Cite Anti-Ragging Policy', kind: 'HEART', power: 34, accuracy: 96, flavor: 'Raghav hesitates the moment the Dean’s circular is mentioned.', effectiveness: 'SUPER' },
      { id: 'crowd', name: 'Bring Block B Witnesses', kind: 'JUGAAD', power: 26, accuracy: 95, flavor: 'Four seniors from the stairwell stop walking and watch.' },
      { id: 'sarcasm', name: 'Calm Counter-Question', kind: 'JUGAAD', power: 22, accuracy: 100, flavor: 'Even Kabir stops smirking when nobody laughs.' },
      { id: 'bluff', name: 'Claim the Warden Is Coming', kind: 'BLUFF', power: 18, accuracy: 82, flavor: 'Half the quad checks the gate — it barely buys a second.', effectiveness: 'WEAK' },
    ],
    enemyMoves: [
      { name: 'Senior Intimidation', damage: 16, line: 'Raghav steps closer: "Mind your own year, second-year."' },
      { name: 'Notebook Grab', damage: 20, line: 'Raghav reaches straight for Aman’s lab record.' },
    ],
  },

  SHUKLA_RAID: {
    id: 'SHUKLA_RAID',
    title: 'WARDEN INSPECTION',
    subtitle: 'Chief Warden R.K. Shukla · Block B, Room 304',
    opponent: 'SHUKLA',
    opponentHp: 110,
    opponentColor: '#B91C1C',
    bgGradient: 'linear-gradient(180deg, #FEE2E2 0%, #FCA5A5 50%, #450A0A 100%)',
    introLine: 'Warden Shukla clicks his torch on: "A written complaint named Room 304. Start explaining, Verma."',
    winLines: [
      { speaker: 'SHUKLA', text: 'Rules are rules. The kettle goes into my storeroom tonight.' },
      { speaker: 'SHUKLA', text: 'Keep your head down this week, Verma. Some rooms in this block have longer memories than people think.' },
      { speaker: 'ROHAN', text: '(He glanced at the plaster above the desk as if he used to live right here.)' },
    ],
    loseLine: 'The inspection rattled you. Take a breath — honesty carries more weight than excuses.',
    rewardFee: 2000,
    rewardAttendance: 2,
    moves: () => [
      { id: 'confess', name: 'Own Up Plainly', kind: 'HEART', power: 40, accuracy: 98, flavor: 'Shukla pauses. Something quiet shifts in his expression.', effectiveness: 'SUPER', flagBonus: 'shuklaRespect', flagText: 'Warden Shukla respects your honesty.' },
      { id: 'chai_offer', name: 'Offer Fresh Ginger Tea', kind: 'JUGAAD', power: 30, accuracy: 95, flavor: 'His posture softens slightly at the smell of ginger and cardamom.', effectiveness: 'SUPER' },
      { id: 'hide', name: 'Stuff Kettle in Backpack', kind: 'BLUFF', power: 16, accuracy: 75, flavor: 'Steam escapes straight through the zipper seam.', effectiveness: 'WEAK' },
      { id: 'excuse', name: 'Claim It’s for Steam', kind: 'BLUFF', power: 12, accuracy: 80, flavor: 'Shukla doesn’t bother hiding his skepticism.', effectiveness: 'WEAK' },
    ],
    enemyMoves: [
      { name: 'Torch Sweep', damage: 18, line: 'Warden Shukla checks beneath the lower bunk.' },
      { name: 'Rulebook Citation', damage: 22, line: '"Clause 14 forbids heating coils inside hostel rooms."' },
    ],
  },

  CHATURVEDI_VIVA: {
    id: 'CHATURVEDI_VIVA',
    title: 'DEPARTMENTAL VIVA',
    subtitle: 'Prof. D.K. Chaturvedi · 75% Attendance Review',
    opponent: 'CHATURVEDI',
    opponentHp: 120,
    opponentColor: '#1D4ED8',
    bgGradient: 'linear-gradient(180deg, #DBEAFE 0%, #93C5FD 55%, #1E3A8A 100%)',
    introLine: 'Prof. Chaturvedi opens the red register: "Derive the transfer function, Verma — or repeat the term."',
    winLines: [
      { speaker: 'CHATURVEDI', text: 'I was detained in second year too, Rohan. Lost a full year to pride.' },
      { speaker: 'CHATURVEDI', text: 'That is why I push this hard. You didn’t bluff today. Take this Merit-cum-Means form.' },
      { speaker: 'CHATURVEDI', text: 'Place well in the Conclave and I will sign the departmental waiver myself.' },
    ],
    loseLine: 'The viva broke your focus. Honesty lands far harder than guesswork.',
    rewardFee: 3500,
    rewardAttendance: 12,
    moves: () => [
      { id: 'honest', name: 'Admit What You Missed', kind: 'HEART', power: 46, accuracy: 100, flavor: 'Prof. Chaturvedi sets his glasses down in quiet surprise.', effectiveness: 'SUPER', flagBonus: 'honestViva', flagText: 'Your honesty earned Prof. Chaturvedi’s trust.' },
      { id: 'ohms', name: 'Derive From First Principles', kind: 'TECH', power: 34, accuracy: 92, flavor: 'Clean nodal analysis learned fixing boards back in Kanpur.', effectiveness: 'SUPER' },
      { id: 'record', name: 'Walk Through Lab Readings', kind: 'JUGAAD', power: 24, accuracy: 95, flavor: 'Stained at the corner, but the plots check out.' },
      { id: 'bluff_viva', name: 'Improvise a Formula', kind: 'BLUFF', power: 10, accuracy: 70, flavor: 'Chaturvedi spots the bluff instantly. That backfired.', effectiveness: 'BACKFIRE' },
    ],
    enemyMoves: [
      { name: 'Attendance Warning', damage: 20, line: '"Sixty-eight percent leaves no margin for excuses."' },
      { name: 'Rapid Follow-Up', damage: 22, line: '"Don’t read the diagram — explain the phase shift."' },
    ],
  },

  KABIR_CODE: {
    id: 'KABIR_CODE',
    title: 'CONCLAVE JURY REVIEW',
    subtitle: 'Prove Authorship of Priya’s Firmware',
    opponent: 'KABIR',
    opponentHp: 140,
    opponentColor: '#4F46E5',
    bgGradient: 'linear-gradient(180deg, #E0E7FF 0%, #A5B4FC 55%, #312E81 100%)',
    introLine: 'Kabir turns to the panel: "If Verma wants to challenge our submission, let him show actual evidence."',
    winLines: [
      { speaker: 'SYSTEM', text: 'Jury Chair: "Commit timestamp 2:13 AM matches Priya Nair’s private repository. Malhotra team disqualified."' },
      { speaker: 'KABIR', text: '…You really think you’re better than everyone in this hall, don’t you?' },
      { speaker: 'PRIYA', text: 'Rohan… I’m sorry I doubted you for even an hour.' },
    ],
    loseLine: 'Kabir’s presentation put the panel on edge. Bring the timestamped evidence and try again.',
    rewardFee: 12000,
    rewardPriya: 20,
    moves: (f: StoryFlags) => [
      { id: 'git_blame', name: 'Show 2:13 AM Commit Log', kind: 'TECH', power: 48, accuracy: 100, flavor: 'The panel leans forward as the signed commit hashes line up.', effectiveness: 'SUPER' },
      {
        id: 'witness',
        name: f.forgaveChotu ? 'Call Aman to Testify' : 'Present Canteen Receipt',
        kind: 'HEART',
        power: f.forgaveChotu ? 54 : 26,
        accuracy: 100,
        flavor: f.forgaveChotu
          ? 'Aman walks to the mic shaking, and tells the jury exactly what happened.'
          : 'You lay Ramesh Uncle’s cleared tab slip in front of the panel.',
        effectiveness: f.forgaveChotu ? 'SUPER' : 'NORMAL',
      },
      { id: 'live_demo', name: 'Run Live Hardware Build', kind: 'TECH', power: 36, accuracy: 92, flavor: 'The breadboard prototype boots cleanly on the first toggle.' },
      { id: 'roast', name: 'Ask One Technical Question', kind: 'JUGAAD', power: 24, accuracy: 90, flavor: 'Kabir can’t explain the interrupt handler in his own deck.' },
    ],
    enemyMoves: [
      { name: 'Polished Slide Deck', damage: 22, line: 'Kabir switches to crisp hired visuals that impress the back row.' },
      { name: 'Sponsor Name-Drop', damage: 26, line: '"My family funded half this auditorium’s AV rack."' },
    ],
  },

  VIKRAM_PITCH: {
    id: 'VIKRAM_PITCH',
    title: 'FOUNDERS’ CONCLAVE FINALS',
    subtitle: 'Final Pitch to Vikram Rao · Rao Ventures',
    opponent: 'INVESTOR',
    opponentHp: 160,
    opponentColor: '#0F172A',
    bgGradient: 'linear-gradient(180deg, #FEF3C7 0%, #F59E0B 52%, #1E1B4B 100%)',
    introLine: 'Vikram Rao closes his folder: "Skip the buzzwords, Rohan. Tell me why this team deserves five lakhs."',
    winLines: [
      { speaker: 'INVESTOR', text: 'I listen to pitches every week. Very few founders remember who kept the lights on before the stage.' },
      { speaker: 'INVESTOR', text: '₹5,00,000 seed grant approved. Send the incorporation paperwork to my office on Monday.' },
    ],
    loseLine: 'Vikram capped his pen: "Good effort, Rohan. You’re not quite ready for this check."',
    rewardFee: 48000,
    moves: (f: StoryFlags) => [
      {
        id: 'priya_demo',
        name: f.priyaCofounder || f.teamedWithPriya ? "Priya's Live Demo" : 'Solo Hardware Demo',
        kind: 'TECH',
        power: f.priyaCofounder ? 56 : f.teamedWithPriya ? 44 : 30,
        accuracy: 100,
        flavor: f.priyaCofounder
          ? 'Priya steps beside you and walks Vikram through the telemetry live.'
          : 'You complete the solo demo under quiet spotlight glare.',
        effectiveness: f.priyaCofounder ? 'SUPER' : 'NORMAL',
      },
      {
        id: 'shukla_1996',
        name: f.shuklaRespect ? "Show the 1996 Polaroid" : 'Hostel Traction Numbers',
        kind: 'HEART',
        power: f.shuklaRespect ? 52 : 34,
        accuracy: 100,
        flavor: f.shuklaRespect
          ? 'Vikram goes completely still looking at his younger self beside R.K. Shukla.'
          : 'You walk through thirty days of real revenue, line by line.',
        effectiveness: f.shuklaRespect ? 'SUPER' : 'NORMAL',
      },
      {
        id: 'crowd_cheer',
        name: f.savedBunty ? "Block B Stands Up" : "Aman's Ops Breakdown",
        kind: 'JUGAAD',
        power: f.savedBunty || f.forgaveChotu ? 48 : 28,
        accuracy: 98,
        flavor: f.savedBunty
          ? 'Harsh leads half of Block B to their feet along the back aisle.'
          : 'Clean per-order fulfillment margins across every floor.',
        effectiveness: f.savedBunty ? 'SUPER' : 'NORMAL',
      },
      {
        id: 'kabir_net',
        name: f.redeemedKabir ? "Kabir's Distribution Plan" : 'The ₹48,000 Truth',
        kind: 'HEART',
        power: f.redeemedKabir ? 54 : 38,
        accuracy: 96,
        flavor: f.redeemedKabir
          ? 'Kabir steps forward quietly: "I’m backing them too."'
          : 'No inflated projections — just what it took to stay enrolled.',
        effectiveness: f.redeemedKabir ? 'SUPER' : 'NORMAL',
      },
    ],
    enemyMoves: [
      { name: 'Unit Economics Audit', damage: 24, line: '"Walk me through gross margin after wastage, Rohan."' },
      { name: 'Scalability Challenge', damage: 28, line: '"One hostel works on trust. How does this leave campus?"' },
    ],
  },
};
