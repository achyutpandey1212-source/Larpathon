import { useEffect, useRef, useState } from 'react';
import { Flame } from 'lucide-react';
import { audio } from '../audio/AudioManager.ts';

interface HustleMiniModalProps {
  label: string;
  rewardScale: number;
  onComplete: (earned: number) => void;
}

export function HustleMiniModal({ label, rewardScale, onComplete }: HustleMiniModalProps) {
  const [round, setRound] = useState(0);
  const [pos, setPos] = useState(10);
  const [total, setTotal] = useState(0);
  const [feedback, setFeedback] = useState('Press Space or Tap inside the green zone.');
  const dirRef = useRef(1);
  const posRef = useRef(10);
  const targetStart = 38;
  const targetEnd = 66;

  useEffect(() => {
    const id = window.setInterval(() => {
      const spd = 2.1 + round * 0.45;
      let next = posRef.current + dirRef.current * spd;
      if (next >= 96) {
        next = 96;
        dirRef.current = -1;
      } else if (next <= 4) {
        next = 4;
        dirRef.current = 1;
      }
      posRef.current = next;
      setPos(next);
    }, 16);
    return () => clearInterval(id);
  }, [round]);

  const strike = () => {
    const p = posRef.current;
    const hit = p >= targetStart && p <= targetEnd;
    const gain = Math.round((hit ? 1100 : 450) * rewardScale);
    const nextTotal = total + gain;
    setTotal(nextTotal);
    setFeedback(hit ? `Clean timing · +₹${gain.toLocaleString('en-IN')}` : `Slightly off · +₹${gain.toLocaleString('en-IN')}`);
    if (hit) audio.sfx?.cash(round + 4);
    else audio.sfx?.pickup(1);

    if (round >= 3) {
      window.setTimeout(() => onComplete(nextTotal), 500);
    } else {
      setRound((r) => r + 1);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        strike();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-3xl bg-[#FFFBF2] border-[4px] border-[#241711] shadow-toy p-6 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 border-2 border-amber-500 px-3 py-1 text-xs font-extrabold text-amber-800">
          <Flame className="w-3.5 h-3.5" /> {label}
        </div>
        <h2 className="font-display text-2xl font-bold text-[#241711] mt-2">
          Order {Math.min(4, round + 1)} / 4 · Earned ₹{total.toLocaleString('en-IN')}
        </h2>
        <p className="text-xs font-bold text-[#6F4E37] mt-1">{feedback}</p>

        <div className="relative mt-5 h-10 rounded-full bg-slate-200 border-[3px] border-[#241711] overflow-hidden">
          <div
            className="absolute top-0 bottom-0 bg-emerald-400/90 border-x-2 border-emerald-700"
            style={{ left: `${targetStart}%`, width: `${targetEnd - targetStart}%` }}
          />
          <div
            className="absolute top-0 bottom-0 w-3.5 rounded-full bg-[#F97316] border-2 border-[#241711] -translate-x-1/2"
            style={{ left: `${pos}%` }}
          />
        </div>

        <button
          onClick={strike}
          className="mt-5 w-full rounded-2xl bg-emerald-500 hover:bg-emerald-400 border-[3px] border-[#241711] py-3 font-display text-lg font-bold text-white shadow-toy-sm cursor-pointer"
        >
          SERVE ORDER (SPACE / TAP)
        </button>
      </div>
    </div>
  );
}
