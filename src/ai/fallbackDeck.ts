import type { EndingId, EndingVerdict } from './schema.ts';

export const FALLBACK_ENDINGS: Record<EndingId, EndingVerdict> = {
  POWER_COUPLE_UNICORN: {
    headline: 'Term Sheet & Heart Secured!',
    dadMessage:
      'Beta!! Just came back from morning walk — told Sharma Ji my son AND Priya raised funding right from Room 304! Fees paid, Bajaj Chetak coming home too. Ab roz Maggi mat khana, bas!',
    sharmaJiUpdate: 'Sharma Ji quietly removed "Excel Expert" from his son’s bio.',
    campusLegendLine: 'Under the terrace stars, Priya smiled: "We didn’t carry it alone."',
  },
  BITTERSWEET_FOUNDER: {
    headline: 'Airport Goodbye · Dream Won',
    dadMessage:
      'Beta, fee receipt mil gayi aur startup ki news bhi! Thoda bura laga ki Priya bahar chali gayi, par sapne bade hote hain. Video call karte rehna — hum sab saath hain.',
    sharmaJiUpdate: 'Sharma Ji asked if your company is hiring for a summer intern.',
    campusLegendLine: 'One boarding pass, two glowing screens — "See you on the other side."',
  },
  SOLO_HOSTEL_KINGPIN: {
    headline: 'Royal Enfield · Quiet Room',
    dadMessage:
      'Paisa bahut kama liya beta, fee bhi bhar di. Par Chotu ne phone kiya tha, uski awaaz bhaari thi. Kabhi-kabhi akele jeetne se behtar sabko saath leke chalna hota hai.',
    sharmaJiUpdate: 'Sharma Ji stared silently at your hostel revenue screenshot.',
    campusLegendLine: 'Two steaming mugs on the desk — only one chair pulled in.',
  },
  CHATURVEDI_SCHOLAR: {
    headline: 'Safe Semester · Honest Heart',
    dadMessage:
      'Shabash beta! Prof. Chaturvedi ne khud phone karke kaha — imandaar ladka hai tera. Scholarship se fees bhar gayi. Next sem sapne bhi poore karna, hum saath hain.',
    sharmaJiUpdate: 'Sharma Ji sent a polite "Congratulations ji" sticker in the group.',
    campusLegendLine: 'Attendance 80%+, heart intact, wondering what the next pitch might hold.',
  },
  NAME_STRUCK_OFF: {
    headline: 'Bus Back to Kanpur',
    dadMessage:
      'Beta koi baat nahi... haath pakad ke ghar chalte hain. College aur fees phir se ban jayenge, par mera beta sahi salamat hai — yeh sabse bada hai. Phir se karenge.',
    sharmaJiUpdate: 'Dad muted the family WhatsApp group so you could breathe.',
    campusLegendLine: 'Failure isn’t the end of Room 304 — try again and lean on your people.',
  },
  HOSTEL_FAMILY_SECRET: {
    headline: '1996 Reborn · TRUE ENDING!',
    dadMessage:
      'Rohan beta... meri aankhon mein aansu aa gaye. Chotu, Bunty, Kabir, Shukla Ji, Priya — sabne milke fees bhar di?! Yeh degree se badi kamai hai. Kanpur aao, poora mohalla party karega!',
    sharmaJiUpdate: 'Sharma Ji literally asked if he can attend your hostel reunion!',
    campusLegendLine: 'Shukla Ji wiped his mustache and framed the new Room 304 photo next to 1996.',
  },
};

export function pickFallbackEnding(endingId: EndingId): EndingVerdict {
  return FALLBACK_ENDINGS[endingId];
}
