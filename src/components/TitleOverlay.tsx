import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { GitBranch, Play, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { CHAPTER_PRESETS } from '../rpg/storyScript.ts';

interface TitleOverlayProps {
  unlockedCount: number;
  bestFeeFund: number;
  muted: boolean;
  onStartChapter: (presetId: string) => void;
  onOpenFlowchart: () => void;
  onToggleMute: () => void;
}

export function TitleOverlay({
  unlockedCount,
  bestFeeFund,
  muted,
  onStartChapter,
  onOpenFlowchart,
  onToggleMute,
}: TitleOverlayProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { y: 20, opacity: 0, scale: 0.96 },
        { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.4)' }
      );
    }
  }, []);

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-4">
      <img
        src="/assets/hero/title-banner.jpg"
        alt="Jugaad Inc. Room 304"
        className="absolute inset-0 w-full h-full object-cover opacity-95"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#140F17]/92 via-[#261A12]/48 to-[#140F17]/35" />

      <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
        <button
          onClick={onOpenFlowchart}
          className="flex items-center gap-1.5 rounded-full bg-[#FFFBF2]/95 px-3.5 py-2 text-xs font-extrabold text-[#241711] border-2 border-[#241711] shadow-toy-sm cursor-pointer"
        >
          <GitBranch className="w-3.5 h-3.5 text-emerald-600" />
          <span>{unlockedCount > 0 ? `${unlockedCount}/6 Secret Endings` : '6 Secret Endings'}</span>
        </button>
        <button
          onClick={onToggleMute}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFBF2]/95 text-[#241711] border-2 border-[#241711] shadow-toy-sm cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
        </button>
      </div>

      <div
        ref={cardRef}
        className="relative z-10 w-full max-w-2xl rounded-3xl bg-[#FFFBF2]/94 backdrop-blur-md border-[4px] border-[#241711] shadow-toy p-6 md:p-8 text-center"
      >
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 border-2 border-amber-500 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-800 mb-2.5">
          <Sparkles className="w-3.5 h-3.5" />
          2D Campus Story RPG · 5 Chapters · 6 Secret Endings
        </div>

        <h1 className="font-display text-4xl md:text-6xl font-bold tracking-tight text-[#241711] leading-none">
          JUGAAD <span className="text-emerald-600">INC.</span>
        </h1>
        <p className="mt-1.5 font-display text-base md:text-xl font-semibold text-[#6F4E37]">
          The ₹48,000 Semester
        </p>

        <p className="mt-2.5 text-xs md:text-sm text-[#4B3A2E] max-w-lg mx-auto leading-snug font-medium">
          30 days to pay your college fee, 75% attendance on the line, a betrayal, a secret from <b>1996</b>, and the one girl whose dream you might save. <i>“Sab akele mat utha.”</i>
        </p>

        <div className="mt-4 flex items-center justify-center -space-x-2">
          {['rohan', 'chotu', 'priya', 'shukla', 'chaturvedi', 'investor', 'dad'].map((p) => (
            <img
              key={p}
              src={`/assets/portraits/${p}.jpg`}
              alt={p}
              className="w-10 h-10 rounded-full object-cover border-[2.5px] border-[#241711] bg-[#FFF8EB] shadow-sm"
            />
          ))}
        </div>

        <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => onStartChapter('PRO')}
            className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 px-8 py-3.5 text-lg font-display font-bold text-white border-[3px] border-[#241711] shadow-toy transition cursor-pointer w-full sm:w-auto"
          >
            <Play className="w-5 h-5 fill-current" />
            PLAY STORY (PROLOGUE)
          </button>
          <button
            onClick={onOpenFlowchart}
            className="flex items-center justify-center gap-2 rounded-2xl bg-[#F5ECD7] hover:bg-amber-100 px-5 py-3.5 text-sm font-extrabold text-[#241711] border-[3px] border-[#241711] shadow-toy-sm cursor-pointer w-full sm:w-auto"
          >
            <GitBranch className="w-4 h-4 text-emerald-700" />
            Story Map
          </button>
        </div>

        {/* Instant Chapter Jump pills (great for judges & replaying branches!) */}
        <div className="mt-4 pt-3 border-t border-[#241711]/15">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#6F4E37] mb-2">
            Chapter Select (Jump Anywhere)
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {CHAPTER_PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => onStartChapter(p.id)}
                className="rounded-full bg-white hover:bg-amber-100 border-2 border-[#241711]/70 px-3 py-1 text-[11px] font-extrabold text-[#241711] transition cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {bestFeeFund > 0 && (
          <div className="mt-2.5 text-[11px] font-bold text-emerald-700 font-mono-num">
            Best Fee Fund: ₹{bestFeeFund.toLocaleString('en-IN')} · {unlockedCount}/6 Secret Endings
          </div>
        )}
      </div>
    </div>
  );
}
