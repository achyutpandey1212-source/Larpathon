import type { CrossroadCard, CrossroadId, EndingId, EndingVerdict } from './schema.ts';

// Curated Indian B.Tech comedy deck — used as 0ms instant fallback whenever
// GEMINI_API_KEY is unset or a background prefetch has not resolved yet.

export const FALLBACK_CROSSROADS: Record<CrossroadId, CrossroadCard[]> = {
  X1: [
    {
      title: 'Mess Paneer Cancelled!',
      speaker: 'PRIYA',
      setup: 'Mess served watery lauki again. Priya texts: "Everyone is starving outside Room 304. What’s the move?"',
      choices: [
        {
          label: 'Surge-Price Maggi',
          shortEffect: '+₹260 · +40% Surge · -8% Priya',
          cashDelta: 260,
          attendanceDelta: -2,
          priyaDelta: -8,
          perkId: 'SURGE_PRICING',
          outcomeLine: 'Sold ₹90 butter Maggi like Coldplay tickets. Hostelers cried, UPI smiled.',
        },
        {
          label: 'Free Chai Combo w/ Priya',
          shortEffect: '+24% Priya · Turbo Chotu',
          cashDelta: 60,
          attendanceDelta: 2,
          priyaDelta: 24,
          perkId: 'CHOTU_TURBO',
          outcomeLine: 'Priya shared your story on campus group! Chotu unlocked god-speed delivery.',
        },
      ],
      alternateHint: 'What if you had teamed up with Priya instead of charging surge prices?',
    },
    {
      title: '2 AM Photocopy Emergency',
      speaker: 'SENIOR',
      setup: '4th-year seniors forgot their lab files before morning viva. "Bhai jugad kar de, treat pakki!"',
      choices: [
        {
          label: 'Express Lab-File Tax',
          shortEffect: '+₹240 · +40% Surge',
          cashDelta: 240,
          attendanceDelta: -3,
          priyaDelta: 4,
          perkId: 'SURGE_PRICING',
          outcomeLine: 'Printed 18 files in an hour with glowing printer fumes.',
        },
        {
          label: 'Gift Priya Cold Coffee',
          shortEffect: '+26% Priya · Chai Shield',
          cashDelta: -40,
          attendanceDelta: 4,
          priyaDelta: 26,
          perkId: 'WARDEN_CHAI_PASS',
          outcomeLine: 'Split the coffee, got Shukla Ji’s secret tea recipe too!',
        },
      ],
      alternateHint: 'What if you charged seniors triple for overnight lab files?',
    },
  ],
  X2: [
    {
      title: 'Priya’s Hackathon Crash!',
      speaker: 'PRIYA',
      setup: 'Priya’s demo crashes right before tomorrow’s finals: "Rohan, can you stay up and co-build with me?"',
      choices: [
        {
          label: 'Co-Found With Priya',
          shortEffect: '2× Tips · +30% Priya · -6% Att',
          cashDelta: 120,
          attendanceDelta: -6,
          priyaDelta: 30,
          perkId: 'PRIYA_COFOUNDER_2X',
          outcomeLine: 'Fixed the bug at 3 AM! Priya officially joined Jugaad Inc. as Co-Founder.',
        },
        {
          label: 'Grind Client Deadline',
          shortEffect: '+₹480 · -12% Priya',
          cashDelta: 480,
          attendanceDelta: -2,
          priyaDelta: -12,
          perkId: 'CHOTU_TURBO',
          outcomeLine: 'Bagged the MERN payout cleanly, but got "Seen" on WhatsApp.',
        },
      ],
      alternateHint: 'What if you had made Priya your co-founder right there?',
    },
    {
      title: '75% Ya Detained Warning',
      speaker: 'CHATURVEDI',
      setup: 'Prof. Chaturvedi holds up his red register: "Your proxy friend coughed in a female voice, Rohan!"',
      choices: [
        {
          label: 'Samosa Diplomacy',
          shortEffect: '-₹120 · +16% Att · Shield',
          cashDelta: -120,
          attendanceDelta: 16,
          priyaDelta: 6,
          perkId: 'ATTENDANCE_SHIELD',
          outcomeLine: 'Fresh samosas softened Chaturvedi’s heart. Attendance crisis paused!',
        },
        {
          label: 'Smooth Fake Slip',
          shortEffect: '+₹200 · +Chai Pass · -5% Att',
          cashDelta: 200,
          attendanceDelta: -5,
          priyaDelta: 10,
          perkId: 'WARDEN_CHAI_PASS',
          outcomeLine: 'Dodged the lecture AND charmed Shukla Ji into taking chai.',
        },
      ],
      alternateHint: 'What if you bribed Prof. Chaturvedi with hot samosas?',
    },
  ],
  X3: [
    {
      title: 'Shark Tank Campus Walk-In!',
      speaker: 'INVESTOR',
      setup: 'Alumni angel Vikram just walked down the hostel corridor! "30 seconds, kid — show me your hustle!"',
      choices: [
        {
          label: 'Pitch Full Campus Empire',
          shortEffect: 'VIP Rush 2.5× · +₹400 · +15% Priya',
          cashDelta: 400,
          attendanceDelta: 0,
          priyaDelta: 15,
          perkId: 'GOLDEN_VIP_RUSH',
          outcomeLine: 'Vikram dropped his golden pen! Alumni VIPs are flooding Room 304!',
        },
        {
          label: 'Make Priya Lead The Pitch',
          shortEffect: '2× Tips · +25% Priya · +10% Att',
          cashDelta: 220,
          attendanceDelta: 10,
          priyaDelta: 25,
          perkId: 'PRIYA_COFOUNDER_2X',
          outcomeLine: 'Priya nailed the deck. Chaturvedi stopped scowling for 4 seconds!',
        },
      ],
      alternateHint: 'What if you handed Priya the mic for the angel pitch?',
    },
    {
      title: 'Surprise Shukla Ji Boss Raid',
      speaker: 'SHUKLA',
      setup: 'Shukla Ji slams the door right as the angel judge arrives: "What is this Maggi-MERN factory?"',
      choices: [
        {
          label: 'Adrak Chai + Equity Pitch',
          shortEffect: 'Chai Pass · +₹350 · +VIP Rush',
          cashDelta: 350,
          attendanceDelta: 4,
          priyaDelta: 12,
          perkId: 'GOLDEN_VIP_RUSH',
          outcomeLine: 'Shukla Ji took one sip of chai and became your first brand ambassador!',
        },
        {
          label: 'Flash Attendance Shield',
          shortEffect: '+16% Att · Att. Shield · +10% Priya',
          cashDelta: 140,
          attendanceDelta: 16,
          priyaDelta: 10,
          perkId: 'ATTENDANCE_SHIELD',
          outcomeLine: 'Called Prof. Chaturvedi on speaker — total cinematic recovery!',
        },
      ],
      alternateHint: 'What if you turned Shukla Ji into a Chai equity partner?',
    },
  ],
};

export const FALLBACK_ENDINGS: Record<EndingId, EndingVerdict> = {
  POWER_COUPLE_UNICORN: {
    headline: 'Term Sheet & Heart Secured!',
    dadMessage:
      'Beta!! Just got back from morning walk — told Sharma Ji my son AND his brilliant co-founder Priya raised real funding from a hostel room! Proud of you beta. (Maggi mat khana roz!)',
    sharmaJiUpdate: 'Sharma Ji quietly deleted his LinkedIn post about his son’s spreadsheet.',
    campusLegendLine: 'Room 304 is now officially the Jugaad Inc. Startup HQ — even Shukla Ji wants ESOPs!',
  },
  SOLO_HOSTEL_KINGPIN: {
    headline: 'Room 304 Crorepati Energy',
    dadMessage:
      'Arey wah! UPI statement dekh ke Mummy behosh hote bachi! Accha kama liya beta, par Priya ka kya hua? Sharma Ji ke bete ki shaadi fix ho rahi hai, tu laptop se shaadi karega kya?',
    sharmaJiUpdate: 'Sharma Ji asked for your hostel kettle supplier’s contact number.',
    campusLegendLine: 'Bought a Royal Enfield with Maggi margins — rich, famous, and slightly ghosted on WhatsApp.',
  },
  SHARMA_JI_TOPPER: {
    headline: 'Safe Attendance, Sweet Dreams',
    dadMessage:
      'Shabash beta! Prof. Chaturvedi called and praised your attendance register. Decent job offer bhi aa gaya — Sharma Ji ke barabar aa gaye! Next sem thoda startup bhi try karna.',
    sharmaJiUpdate: 'Sharma Ji nodded in mild respect across the colony WhatsApp group.',
    campusLegendLine: 'A textbook safe semester — kettle hidden cleanly, grades glowing, wondering "what if?"',
  },
  DETAINED_BY_SHUKLA: {
    headline: 'Kettle Seized · Back Home!',
    dadMessage:
      'Shukla Ji ka phone aaya tha. Electric kettle aur Xerox machine dono principal office mein jama hain! Beta ghar aa ja, chai main bana dunga — pehle attendance 75% karke dikha!',
    sharmaJiUpdate: 'Sharma Ji forwarded a motivational "Time Management" PDF in the family group.',
    campusLegendLine: 'Legends never stay detained — hit Retry and bribe Shukla Ji with Adrak Chai next time!',
  },
};

export function pickFallbackCrossroad(milestoneId: CrossroadId, seed = 0): CrossroadCard {
  const pool = FALLBACK_CROSSROADS[milestoneId];
  return pool[Math.abs(seed) % pool.length];
}

export function pickFallbackEnding(endingId: EndingId): EndingVerdict {
  return FALLBACK_ENDINGS[endingId];
}
