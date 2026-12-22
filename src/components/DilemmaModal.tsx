import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Sparkles } from 'lucide-react';
import { PERK_META, SPEAKER_META } from '../ai/schema.ts';
import type { PendingCrossroad } from '../engine/types.ts';

interface DilemmaModalProps {
  pending: PendingCrossroad;
  onChoose: (side: 'A' | 'B') => void;
}

export function DilemmaModal({ pending, onChoose }: DilemmaModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const meta = SPEAKER_META[pending.card.speaker];

  useEffect(() => {
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { scale: 0.86, y: 28, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: 0.36, ease: 'back.out(1.6)' }
      );
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === '1') onChoose('A');
      if (e.key === '2') onChoose('B');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pending, onChoose]);

  const num = Number(pending.milestoneId.replace('X', '')) || 1;
  const badgeLabel =
    pending.source === 'gemini'
      ? pending.modelUsed
        ? `Live · ${pending.modelUsed.replace('gemini-', 'G-')}`
        : 'Live Gemini AI'
      : 'Story Event';

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#1F150E]/70 backdrop-blur-sm p-4">
      <div
        ref={cardRef}
        className="w-full max-w-xl rounded-3xl bg-[#FFFBF2] border-[4px] border-[#3D2B1F] shadow-toy overflow-hidden"
      >
        <div
          className="flex items-center gap-3.5 px-5 py-4 border-b-[3px] border-[#3D2B1F]"
          style={{ backgroundColor: `${meta.accent}18` }}
        >
          <img
            src={meta.avatar}
            alt={meta.name}
            className="h-16 w-16 rounded-2xl object-cover border-[3px] border-[#3D2B1F] bg-[#FFF8EB] shadow-sm shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-[#3D2B1F] text-[#FFFBF2] px-2.5 py-0.5 text-[10px] font-extrabold uppercase">
                Crossroad {num} / 4
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                  pending.source === 'gemini'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-400'
                    : 'bg-amber-100 text-amber-800 border border-amber-400'
                }`}
              >
                <Sparkles className="w-2.5 h-2.5" />
                {badgeLabel}
              </span>
            </div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-[#3D2B1F] leading-tight mt-1">
              {pending.card.title}
            </h2>
            <p className="text-[11px] font-bold text-[#6F4E37]">
              {meta.name} · {meta.role}
            </p>
          </div>
        </div>

        <div className="px-5 pt-4 pb-5">
          <p className="text-sm md:text-[15px] font-semibold text-[#2E2219] leading-relaxed">
            “{pending.card.setup}”
          </p>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(['A', 'B'] as const).map((side, idx) => {
              const choice = pending.card.choices[idx];
              const perk = choice.perkId !== 'NONE' ? PERK_META[choice.perkId] : null;
              return (
                <button
                  key={side}
                  onClick={() => onChoose(side)}
                  className="group relative flex flex-col items-start rounded-2xl bg-[#F5ECD7] hover:bg-emerald-50 border-[3px] border-[#3D2B1F] hover:border-emerald-600 shadow-toy-sm p-4 text-left transition active:translate-y-0.5 cursor-pointer"
                >
                  <span className="absolute top-2.5 right-2.5 flex h-6 w-6 items-center justify-center rounded-lg bg-[#FFFBF2] border-2 border-[#3D2B1F] font-mono-num text-[11px] font-extrabold text-[#3D2B1F] group-hover:bg-emerald-500 group-hover:text-white transition">
                    {idx + 1}
                  </span>
                  <span className="font-display text-base font-bold text-[#3D2B1F] pr-7 leading-snug">
                    {choice.label}
                  </span>
                  <span className="mt-1.5 text-[11px] font-extrabold font-mono-num text-[#6F4E37]">
                    {choice.shortEffect}
                  </span>
                  {perk && (
                    <span
                      className="mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold border border-[#3D2B1F]/30"
                      style={{ backgroundColor: perk.bg, color: perk.color }}
                    >
                      <Sparkles className="w-2.5 h-2.5" />
                      {perk.short}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-center text-[11px] font-bold text-[#6F4E37]/80">
            Press <kbd className="rounded bg-[#E9DBC0] px-1.5 py-0.5 font-mono-num">1</kbd> or{' '}
            <kbd className="rounded bg-[#E9DBC0] px-1.5 py-0.5 font-mono-num">2</kbd> · Timer is safely paused
          </p>
        </div>
      </div>
    </div>
  );
}
