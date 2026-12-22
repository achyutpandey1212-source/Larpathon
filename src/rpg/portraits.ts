import type { VoiceSpeaker } from '../audio/AudioManager.ts';
import type { CharacterId } from './types.ts';

function svgAvatar(bg: string, shirt: string, skin: string, hair: string, extra = ''): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <rect width="120" height="120" fill="${bg}"/>
    <path d="M16 122 C20 82 40 76 60 76 C80 76 100 82 104 122 Z" fill="${shirt}" stroke="#3D2B1F" stroke-width="5"/>
    <rect x="49" y="64" width="22" height="18" rx="6" fill="${skin}" stroke="#3D2B1F" stroke-width="4"/>
    <circle cx="60" cy="48" r="28" fill="${skin}" stroke="#3D2B1F" stroke-width="5"/>
    <path d="M31 44 C30 20 48 12 64 14 C82 16 91 27 89 44 C82 32 70 28 58 29 C46 30 37 35 31 44 Z" fill="${hair}" stroke="#3D2B1F" stroke-width="4"/>
    <circle cx="49" cy="49" r="3.6" fill="#1F2937"/>
    <circle cx="71" cy="49" r="3.6" fill="#1F2937"/>
    <path d="M51 61 Q60 68 69 61" fill="none" stroke="#3D2B1F" stroke-width="3.6" stroke-linecap="round"/>
    ${extra}
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const CHARACTER_INFO: Record<
  CharacterId,
  { name: string; role: string; portrait: string; voice: VoiceSpeaker; accent: string }
> = {
  ROHAN: {
    name: 'Rohan Verma',
    role: 'ECE 2nd Yr · Room 304',
    portrait: '/assets/portraits/rohan.jpg',
    voice: 'ROHAN',
    accent: '#F97316',
  },
  PRIYA: {
    name: 'Priya Nair',
    role: 'CSE Prodigy · Kochi',
    portrait: '/assets/portraits/priya.jpg',
    voice: 'PRIYA',
    accent: '#F43F5E',
  },
  CHOTU: {
    name: 'Chotu (Aman)',
    role: '1st Yr · Patna',
    portrait: '/assets/portraits/chotu.jpg',
    voice: 'CHOTU',
    accent: '#EAB308',
  },
  SHUKLA: {
    name: 'Warden Shukla Ji',
    role: 'Hostel Boss · Class of ’96',
    portrait: '/assets/portraits/shukla.jpg',
    voice: 'SHUKLA',
    accent: '#DC2626',
  },
  CHATURVEDI: {
    name: 'Prof. D.K. Chaturvedi',
    role: 'ECE HOD · "75% ya Detained!"',
    portrait: '/assets/portraits/chaturvedi.jpg',
    voice: 'CHATURVEDI',
    accent: '#2563EB',
  },
  DAD: {
    name: 'Papa Ji',
    role: 'Verma Electronics · Kanpur',
    portrait: '/assets/portraits/dad.jpg',
    voice: 'DAD',
    accent: '#075E54',
  },
  INVESTOR: {
    name: 'Vikram Rao',
    role: 'Alumni Angel · Shark Tank Judge',
    portrait: '/assets/portraits/investor.jpg',
    voice: 'INVESTOR',
    accent: '#0F172A',
  },
  KABIR: {
    name: 'Kabir Malhotra',
    role: '3rd Yr CSE · Malhotra Notes',
    portrait: svgAvatar(
      '#EEF2FF',
      '#1E293B',
      '#E2A97A',
      '#18181B',
      `<path d="M36 38 L84 36" stroke="#3D2B1F" stroke-width="2"/><path d="M41 42 L54 45 M79 42 L66 45" stroke="#3D2B1F" stroke-width="3.2" stroke-linecap="round"/><polygon points="55,78 65,78 60,104" fill="#F43F5E"/>`
    ),
    voice: 'INVESTOR',
    accent: '#4F46E5',
  },
  BUNTY: {
    name: 'Bunty Bhaiya',
    role: '4th Yr Senior · Hostel Legend',
    portrait: svgAvatar(
      '#FEF3C7',
      '#D97706',
      '#D99B6B',
      '#2B1D14',
      `<path d="M43 57 Q60 76 77 57" fill="none" stroke="#2B1D14" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`
    ),
    voice: 'SENIOR',
    accent: '#D97706',
  },
  RAMESH: {
    name: 'Ramesh Kaka',
    role: 'Campus Canteen Legend',
    portrait: svgAvatar(
      '#ECFDF5',
      '#10B981',
      '#C98A5B',
      '#475569',
      `<path d="M46 56 Q60 52 74 56" fill="none" stroke="#334155" stroke-width="5" stroke-linecap="round"/><rect x="82" y="76" width="16" height="22" rx="3" fill="#D97706" stroke="#3D2B1F" stroke-width="3"/>`
    ),
    voice: 'DAD',
    accent: '#059669',
  },
  MEERA: {
    name: 'Meera',
    role: "Priya's Roommate · Wingwoman",
    portrait: svgAvatar(
      '#F0FDFA',
      '#0D9488',
      '#E2A97A',
      '#1F1510',
      `<circle cx="49" cy="49" r="9" fill="none" stroke="#3D2B1F" stroke-width="3"/><circle cx="71" cy="49" r="9" fill="none" stroke="#3D2B1F" stroke-width="3"/><line x1="58" y1="49" x2="62" y2="49" stroke="#3D2B1F" stroke-width="3"/>`
    ),
    voice: 'PRIYA',
    accent: '#0D9488',
  },
  BAHADUR: {
    name: 'Bahadur Ji',
    role: 'Hostel Gate Guard',
    portrait: svgAvatar(
      '#EFF6FF',
      '#1E3A8A',
      '#C98A5B',
      '#1F2937',
      `<rect x="28" y="18" width="64" height="16" rx="5" fill="#1E40AF" stroke="#3D2B1F" stroke-width="4"/><rect x="26" y="30" width="68" height="7" rx="3" fill="#0F172A"/><path d="M45 56 Q60 51 75 56" fill="none" stroke="#1F2937" stroke-width="5" stroke-linecap="round"/>`
    ),
    voice: 'SHUKLA',
    accent: '#1E40AF',
  },
  GOLU: {
    name: 'Golu',
    role: "Kabir's Crony · Ragging Gang",
    portrait: svgAvatar(
      '#FEF2F2',
      '#B91C1C',
      '#D49263',
      '#18181B',
      `<path d="M41 42 L55 46 M79 42 L65 46" stroke="#3D2B1F" stroke-width="4" stroke-linecap="round"/>`
    ),
    voice: 'SHUKLA',
    accent: '#B91C1C',
  },
  DIDI: {
    name: 'Library Didi',
    role: 'Keeper of All Hostel Gossip',
    portrait: svgAvatar(
      '#FAF5FF',
      '#7C3AED',
      '#DDA172',
      '#1F1510',
      `<circle cx="60" cy="14" r="10" fill="#1F1510" stroke="#3D2B1F" stroke-width="3"/><circle cx="49" cy="49" r="8" fill="none" stroke="#3D2B1F" stroke-width="2.6"/><circle cx="71" cy="49" r="8" fill="none" stroke="#3D2B1F" stroke-width="2.6"/>`
    ),
    voice: 'PRIYA',
    accent: '#7C3AED',
  },
  SYSTEM: {
    name: 'Room 304 · Notice',
    role: 'Campus Alert',
    portrait: '/assets/portraits/rohan.jpg',
    voice: 'UPI',
    accent: '#F59E0B',
  },
};
