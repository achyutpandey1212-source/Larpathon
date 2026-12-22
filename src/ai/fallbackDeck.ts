import type { EndingId, EndingVerdict } from './schema.ts';

export const FALLBACK_ENDINGS: Record<EndingId, EndingVerdict> = {
  POWER_COUPLE_UNICORN: {
    headline: 'Seed Term Sheet Signed · Semester Cleared',
    dadMessage:
      'Rohan, just spoke with your mother after checking the receipt. Both your fees are cleared and you built something of your own with Priya. We are proud of you. Start eating proper meals now.',
    sharmaJiUpdate: 'Mr. Sharma asked your father twice whether your company works on "that cloud software".',
    campusLegendLine: 'On the terrace after the auditorium cleared, Priya laughed: "We actually didn’t drop the prototype."',
  },
  BITTERSWEET_FOUNDER: {
    headline: 'Tuition Cleared · One Boarding Pass',
    dadMessage:
      'I received the fee receipt and read the college circular. I know it hurts that Priya is leaving for her master’s, but good people carry distance well. Focus on the work, and keep calling her.',
    sharmaJiUpdate: 'Mr. Sharma casually mentioned his nephew is looking for a summer internship.',
    campusLegendLine: 'Terminal 3 glass caught the sunrise. Neither of you said goodbye out loud.',
  },
  SOLO_HOSTEL_KINGPIN: {
    headline: 'Balance Settled · Empty Room',
    dadMessage:
      'You paid every rupee on your own, beta. I respect that. Aman called me yesterday though — he sounded quiet. Money helps you survive a semester, not feel at home in it.',
    sharmaJiUpdate: 'Mr. Sharma had nothing to add after hearing you cleared ₹48,000 without a loan.',
    campusLegendLine: 'Two steel tumblers on the table, both cold before midnight.',
  },
  CHATURVEDI_SCHOLAR: {
    headline: 'Departmental Waiver Approved',
    dadMessage:
      'Prof. Chaturvedi called the shop this evening. He said you did not try to bluff your way out when it mattered. Your semester is safe. Next term, build whatever you still have in that notebook.',
    sharmaJiUpdate: 'Mr. Sharma left a brief "Well done" under the family group announcement.',
    campusLegendLine: 'Attendance at eighty percent, tuition settled, and a prototype folded neatly inside your drawer.',
  },
  NAME_STRUCK_OFF: {
    headline: 'Semester Deferred · Homeward Bound',
    dadMessage:
      'Come home on the morning train, Rohan. I will be at Platform 2 by six. A missed semester costs six months, nothing more. We will sit down with tea and figure out the next attempt together.',
    sharmaJiUpdate: 'Your father muted the extended family group before the evening news.',
    campusLegendLine: 'The key stayed with Ramesh Uncle until the next admission cycle.',
  },
  HOSTEL_FAMILY_SECRET: {
    headline: 'Block B, 1996 · True Ending',
    dadMessage:
      'I do not know what to say, Rohan. Aman, Harsh, Kabir, Priya, even your warden stepped in to make sure your name stayed on the rolls. Whatever you earn in life, remember the night nobody let you stand alone.',
    sharmaJiUpdate: 'Mr. Sharma actually asked when the hostel reunion is happening.',
    campusLegendLine: 'Warden Shukla pinned a second Polaroid beside the faded 1996 frame before locking up.',
  },
};

export function pickFallbackEnding(endingId: EndingId): EndingVerdict {
  return FALLBACK_ENDINGS[endingId];
}
