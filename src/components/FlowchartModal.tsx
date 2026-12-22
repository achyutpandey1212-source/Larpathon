import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { CheckCircle2, Lock, Sparkles, X } from 'lucide-react';
import {
  ENDING_META,
  PERK_META,
  SPEAKER_META,
  type ChoiceRecord,
  type CrossroadId,
  type EndingId,
} from '../ai/schema.ts';
import { loadProgress } from '../storage/progress.ts';

interface FlowchartModalProps {
  currentHistory: ChoiceRecord[];
  currentEnding: EndingId | null;
  onClose: () => void;
}

const ALL_ENDINGS: EndingId[] = [
  'POWER_COUPLE_UNICORN',
  'SOLO_HOSTEL_KINGPIN',
  'SHARMA_JI_TOPPER',
  'DETAINED_BY_SHUKLA',
];

export function FlowchartModal({ currentHistory, currentEnding, onClose }: FlowchartModalProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hoveredHint, setHoveredHint] = useState<string | null>(null);
  const progress = loadProgress();
  const displayHistory = currentHistory.length > 0 ? currentHistory : progress.lastTimeline;
  const activeEnding = currentEnding ?? progress.lastEnding;

  const byId = new Map<CrossroadId, ChoiceRecord>();
  for (const c of displayHistory) byId.set(c.milestoneId, c);

  useEffect(() => {
    if (wrapRef.current) {
      gsap.fromTo(
        wrapRef.current,
        { scale: 0.93, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.28, ease: 'power3.out' }
      );
      const paths = wrapRef.current.querySelectorAll('.dag-edge-active');
      paths.forEach((p) => {
        const el = p as SVGPathElement;
        const len = el.getTotalLength?.() ?? 120;
        gsap.fromTo(
          el,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 0.65, ease: 'power2.out' }
        );
      });
    }
  }, []);

  const renderCrossroadCol = (id: CrossroadId, idx: number) => {
    const rec = byId.get(id);
    if (!rec) {
      return (
        <div key={id} className="flex flex-col gap-3 items-center justify-center">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            Crossroad {idx + 1}
          </div>
          {['A', 'B'].map((side) => (
            <div
              key={side}
              className="w-full rounded-2xl border-2 border-dashed border-slate-300 bg-slate-100/80 px-3 py-4 text-center text-slate-400"
            >
              <Lock className="w-4 h-4 mx-auto mb-1 opacity-70" />
              <div className="font-display text-xs font-bold">???</div>
              <div className="text-[10px] font-semibold">Reach Act {idx + 2}</div>
            </div>
          ))}
        </div>
      );
    }

    const sp = SPEAKER_META[rec.speaker];
    const perk = rec.perkId !== 'NONE' ? PERK_META[rec.perkId] : null;

    const renderCard = (side: 'A' | 'B') => {
      const chosen = side === rec.chosenSide;
      if (chosen) {
        return (
          <div className="w-full rounded-2xl border-[3px] border-emerald-600 bg-emerald-50 shadow-toy-sm p-2.5 text-left">
            <div className="flex items-center gap-1.5 mb-1">
              <img src={sp.avatar} alt={sp.name} className="w-6 h-6 rounded-full object-cover border border-[#3D2B1F]" />
              <span className="text-[10px] font-extrabold text-emerald-700 flex items-center gap-0.5">
                <CheckCircle2 className="w-3 h-3" /> CHOSEN
              </span>
            </div>
            <div className="font-display text-xs font-bold text-[#3D2B1F] leading-tight">
              {rec.chosenLabel}
            </div>
            {perk && (
              <span
                className="mt-1 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-extrabold"
                style={{ backgroundColor: perk.bg, color: perk.color }}
              >
                <Sparkles className="w-2.5 h-2.5" />
                {perk.short}
              </span>
            )}
            <p className="mt-1 text-[10px] text-slate-600 leading-snug line-clamp-2">
              {rec.outcomeLine}
            </p>
          </div>
        );
      }

      return (
        <button
          onMouseEnter={() => setHoveredHint(rec.alternateHint)}
          onMouseLeave={() => setHoveredHint(null)}
          onClick={() => setHoveredHint(rec.alternateHint)}
          className="w-full rounded-2xl border-2 border-dashed border-slate-400/70 bg-white/60 hover:bg-amber-50 p-2.5 text-left transition cursor-pointer"
        >
          <div className="flex items-center gap-1 text-[10px] font-extrabold text-slate-500">
            <Lock className="w-3 h-3" /> UNEXPLORED
          </div>
          <div className="font-display text-xs font-bold text-slate-600 mt-0.5 leading-tight">
            {rec.unchosenLabel}
          </div>
          <div className="text-[9.5px] font-semibold text-amber-700 mt-1 line-clamp-2">
            Tap to peek alternate path
          </div>
        </button>
      );
    };

    return (
      <div key={id} className="flex flex-col gap-2.5 items-stretch justify-center relative z-10">
        <div className="text-center text-[10px] font-extrabold uppercase tracking-wider text-[#6F4E37]">
          {id} · {rec.title}
        </div>
        {renderCard('A')}
        {renderCard('B')}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F150E]/75 backdrop-blur-sm p-3 md:p-6">
      <div
        ref={wrapRef}
        className="w-full max-w-6xl rounded-3xl bg-[#FFFBF2] border-[4px] border-[#3D2B1F] shadow-toy overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#F5ECD7] border-b-[3px] border-[#3D2B1F]">
          <div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-[#3D2B1F] leading-none">
              YOUR TIMELINE · Story Flowchart
            </h2>
            <p className="text-[11px] font-bold text-[#6F4E37] mt-1">
              {progress.unlockedEndings.length} / 4 Endings Unlocked · Best: ₹{progress.bestNetWorth.toLocaleString('en-IN')}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close flowchart"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFBF2] border-2 border-[#3D2B1F] hover:bg-red-50 transition cursor-pointer"
          >
            <X className="w-5 h-5 text-[#3D2B1F]" />
          </button>
        </div>

        {/* 5-Column Responsive DAG */}
        <div className="relative p-4 md:p-6">
          {/* Decorative SVG connector layer */}
          <svg
            className="hidden md:block pointer-events-none absolute inset-0 w-full h-full z-0"
            viewBox="0 0 1000 360"
            preserveAspectRatio="none"
          >
            <path d="M135,180 C180,180 190,145 235,145" fill="none" stroke="#10B981" strokeWidth="4" className={byId.has('X1') ? 'dag-edge-active' : 'opacity-20'} />
            <path d="M385,145 C425,145 435,165 470,165" fill="none" stroke="#10B981" strokeWidth="4" className={byId.has('X2') ? 'dag-edge-active' : 'opacity-20'} />
            <path d="M620,165 C655,165 665,175 700,175" fill="none" stroke="#10B981" strokeWidth="4" className={byId.has('X3') ? 'dag-edge-active' : 'opacity-20'} />
            <path d="M820,175 C855,175 865,130 895,130" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="6 5" />
            <path d="M820,175 C855,175 865,245 895,245" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="6 5" />
          </svg>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-5 gap-3 md:gap-4 items-center">
            {/* Col 1: Start Node */}
            <div className="flex flex-col items-center text-center">
              <div className="rounded-2xl border-[3px] border-[#3D2B1F] bg-amber-100 shadow-toy-sm p-3 w-full">
                <img
                  src="/assets/portraits/rohan.jpg"
                  alt="Rohan"
                  className="w-12 h-12 rounded-full object-cover border-2 border-[#3D2B1F] mx-auto mb-1.5"
                />
                <div className="font-display text-sm font-bold text-[#3D2B1F]">Start · ₹100</div>
                <div className="text-[10px] font-bold text-[#6F4E37]">Room 304 · 82% Att</div>
              </div>
            </div>

            {/* Col 2-4: Crossroads */}
            {renderCrossroadCol('X1', 0)}
            {renderCrossroadCol('X2', 1)}
            {renderCrossroadCol('X3', 2)}

            {/* Col 5: 4 Unlockable Endings */}
            <div className="flex flex-col gap-2 items-stretch">
              <div className="text-center text-[10px] font-extrabold uppercase tracking-wider text-[#6F4E37]">
                4 Possible Endings
              </div>
              {ALL_ENDINGS.map((eid) => {
                const meta = ENDING_META[eid];
                const unlocked = progress.unlockedEndings.includes(eid);
                const isCurrent = activeEnding === eid;
                return (
                  <div
                    key={eid}
                    className={`rounded-xl border-2 px-2.5 py-2 transition ${
                      isCurrent
                        ? 'border-[#3D2B1F] shadow-toy-sm scale-[1.03]'
                        : unlocked
                          ? 'border-emerald-400 bg-white'
                          : 'border-dashed border-slate-300 bg-slate-100/80 opacity-75'
                    }`}
                    style={isCurrent ? { backgroundColor: meta.bg } : undefined}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="text-base leading-none">{unlocked ? meta.emoji : '🔒'}</span>
                      <div className="min-w-0">
                        <div className="font-display text-[11px] font-bold text-[#3D2B1F] truncate">
                          {unlocked ? meta.title : 'Locked Ending'}
                        </div>
                        <div className="text-[9px] font-semibold text-slate-500 truncate">
                          {meta.subtitle}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Alternate Hint Drawer */}
          <div className="mt-4 rounded-2xl bg-[#F5ECD7] border-2 border-[#3D2B1F]/25 px-4 py-2.5 text-xs font-bold text-[#4B3A2E] text-center min-h-[38px] flex items-center justify-center">
            {hoveredHint
              ? `Alternate Timeline: ${hoveredHint}`
              : 'Hover or tap any unexplored dashed branch to see what might have happened — replay to unlock all 4 endings!'}
          </div>
        </div>
      </div>
    </div>
  );
}
