import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { CheckCircle2, Lock, X } from 'lucide-react';
import { ALL_ENDING_IDS, ENDING_META, type ChoiceId, type ChoiceRecord, type EndingId } from '../ai/schema.ts';
import { loadProgress } from '../storage/progress.ts';

interface FlowchartModalProps {
  currentHistory: ChoiceRecord[];
  currentEnding: EndingId | null;
  onClose: () => void;
}

const CHOICE_ORDER: ChoiceId[] = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7'];

export function FlowchartModal({ currentHistory, currentEnding, onClose }: FlowchartModalProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hoveredHint, setHoveredHint] = useState<string | null>(null);
  const progress = loadProgress();
  const displayHistory = currentHistory.length > 0 ? currentHistory : progress.lastTimeline;
  const activeEnding = currentEnding ?? progress.lastEnding;
  const byId = new Map<ChoiceId, ChoiceRecord>();
  for (const c of displayHistory) byId.set(c.choiceId, c);

  useEffect(() => {
    if (wrapRef.current) {
      gsap.fromTo(wrapRef.current, { scale: 0.94, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, ease: 'power3.out' });
    }
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 md:p-6">
      <div ref={wrapRef} className="w-full max-w-5xl rounded-3xl bg-[#FFFBF2] border-[4px] border-[#241711] shadow-toy overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#F5ECD7] border-b-[3px] border-[#241711]">
          <div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-[#241711] leading-none">
              YOUR TIMELINE · Story Branches
            </h2>
            <p className="text-[11px] font-bold text-[#6F4E37] mt-1">
              {progress.unlockedEndings.length} / {ALL_ENDING_IDS.length} Secret Endings Discovered · Best Fee Fund: ₹{progress.bestFeeFund.toLocaleString('en-IN')}
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white border-2 border-[#241711] hover:bg-red-50 cursor-pointer"
          >
            <X className="w-5 h-5 text-[#241711]" />
          </button>
        </div>

        <div className="p-4 md:p-5">
          {/* 7 Choice Nodes */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
            {CHOICE_ORDER.map((cid) => {
              const rec = byId.get(cid);
              if (!rec) {
                return (
                  <div key={cid} className="flex flex-col gap-2">
                    <div className="text-center text-[10px] font-extrabold text-slate-400">{cid}</div>
                    <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-100/75 p-3 text-center text-slate-400 min-h-[108px] flex flex-col items-center justify-center">
                      <Lock className="w-4 h-4 mb-1 opacity-70" />
                      <div className="text-[10px] font-bold">???</div>
                    </div>
                  </div>
                );
              }
              return (
                <div key={cid} className="flex flex-col gap-1.5">
                  <div className="text-center text-[10px] font-extrabold text-[#6F4E37]">{cid}</div>
                  <div className="rounded-xl border-[2.5px] border-emerald-600 bg-emerald-50 p-2 text-left">
                    <div className="flex items-center gap-0.5 text-[9px] font-extrabold text-emerald-700">
                      <CheckCircle2 className="w-2.5 h-2.5" /> CHOSEN
                    </div>
                    <div className="font-display text-[10.5px] font-bold text-[#241711] leading-tight mt-0.5">
                      {rec.chosenLabel}
                    </div>
                  </div>
                  <div
                    onMouseEnter={() => setHoveredHint(rec.alternateHint)}
                    onMouseLeave={() => setHoveredHint(null)}
                    onClick={() => setHoveredHint(rec.alternateHint)}
                    className="rounded-xl border-2 border-dashed border-slate-400/70 bg-white hover:bg-amber-50 p-2 text-left cursor-pointer"
                  >
                    <div className="text-[8.5px] font-extrabold text-slate-500">OTHER</div>
                    <div className="text-[10px] font-bold text-slate-600 leading-tight mt-0.5 line-clamp-2">
                      {rec.unchosenLabel}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mystery Secret Endings Trophy Strip (Zero Spoilers!) */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F5ECD7] border-2 border-[#241711]/25 px-4 py-3">
            <div className="text-xs font-bold text-[#4B3A2E] max-w-xl">
              {hoveredHint
                ? `Alternate Path: ${hoveredHint}`
                : activeEnding
                  ? `Last Fate: ${ENDING_META[activeEnding].emoji} ${ENDING_META[activeEnding].title} — ${ENDING_META[activeEnding].tagline}`
                  : 'Hover any unexplored dashed choice to peek what else could have happened.'}
            </div>
            <div className="flex items-center gap-1.5">
              {ALL_ENDING_IDS.map((eid, idx) => {
                const unlocked = progress.unlockedEndings.includes(eid);
                return unlocked ? (
                  <span
                    key={eid}
                    title={ENDING_META[eid].title}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white border-2 border-emerald-500 text-base shadow-sm"
                  >
                    {ENDING_META[eid].emoji}
                  </span>
                ) : (
                  <span
                    key={eid}
                    title={`Secret Ending #${idx + 1} (Locked)`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 border-2 border-dashed border-slate-400 text-[11px] font-extrabold text-slate-500"
                  >
                    ?
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
