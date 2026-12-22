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

const CROSSROADS: CrossroadId[] = ['X1', 'X2', 'X3', 'X4'];

export function FlowchartModal({ currentHistory, currentEnding, onClose }: FlowchartModalProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const nodeRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const [hoveredHint, setHoveredHint] = useState<string | null>(null);
  const [edges, setEdges] = useState<{ d: string; active: boolean }[]>([]);

  const progress = loadProgress();
  const displayHistory = currentHistory.length > 0 ? currentHistory : progress.lastTimeline;
  const activeEnding = currentEnding ?? progress.lastEnding;

  const byId = new Map<CrossroadId, ChoiceRecord>();
  for (const c of displayHistory) byId.set(c.milestoneId, c);

  const setNodeRef = (key: string) => (el: HTMLDivElement | null) => {
    if (el) nodeRefs.current.set(key, el);
    else nodeRefs.current.delete(key);
  };

  useEffect(() => {
    const computeEdges = () => {
      const svgEl = svgRef.current;
      if (!svgEl) return;
      const box = svgEl.getBoundingClientRect();
      if (box.width < 10) return;

      const anchorRight = (key: string) => {
        const el = nodeRefs.current.get(key);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: r.right - box.left, y: r.top + r.height / 2 - box.top };
      };
      const anchorLeft = (key: string) => {
        const el = nodeRefs.current.get(key);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: r.left - box.left, y: r.top + r.height / 2 - box.top };
      };
      const bezier = (a: { x: number; y: number }, b: { x: number; y: number }) => {
        const mid = (a.x + b.x) / 2;
        return `M${a.x},${a.y} C${mid},${a.y} ${mid},${b.y} ${b.x},${b.y}`;
      };

      const next: { d: string; active: boolean }[] = [];
      let prevChosenKey = 'START';

      CROSSROADS.forEach((id) => {
        const rec = byId.get(id);
        const from = anchorRight(prevChosenKey);
        if (!from) return;

        const targetA = anchorLeft(`${id}_A`);
        const targetB = anchorLeft(`${id}_B`);

        if (rec) {
          const chosenKey = `${id}_${rec.chosenSide}`;
          const otherKey = `${id}_${rec.chosenSide === 'A' ? 'B' : 'A'}`;
          const cPt = anchorLeft(chosenKey);
          const oPt = anchorLeft(otherKey);
          if (cPt) next.push({ d: bezier(from, cPt), active: true });
          if (oPt) next.push({ d: bezier(from, oPt), active: false });
          prevChosenKey = chosenKey;
        } else {
          if (targetA) next.push({ d: bezier(from, targetA), active: false });
          if (targetB) next.push({ d: bezier(from, targetB), active: false });
          prevChosenKey = `${id}_A`;
        }
      });

      const lastFrom = anchorRight(prevChosenKey);
      const fateTo = anchorLeft('FATE');
      if (lastFrom && fateTo) {
        next.push({ d: bezier(lastFrom, fateTo), active: Boolean(activeEnding) });
      }
      setEdges(next);
    };

    const raf = requestAnimationFrame(computeEdges);
    window.addEventListener('resize', computeEdges);

    if (wrapRef.current) {
      gsap.fromTo(
        wrapRef.current,
        { scale: 0.94, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.28, ease: 'power3.out' }
      );
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', computeEdges);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentHistory.length, activeEnding]);

  useEffect(() => {
    if (!svgRef.current) return;
    const paths = svgRef.current.querySelectorAll('.dag-edge-active');
    paths.forEach((p) => {
      const el = p as SVGPathElement;
      const len = el.getTotalLength?.() ?? 100;
      gsap.fromTo(
        el,
        { strokeDasharray: len, strokeDashoffset: len },
        { strokeDashoffset: 0, duration: 0.55, ease: 'power2.out' }
      );
    });
  }, [edges]);

  const renderCrossroadCol = (id: CrossroadId, idx: number) => {
    const rec = byId.get(id);
    if (!rec) {
      return (
        <div key={id} className="flex flex-col gap-3 items-stretch justify-center relative z-10">
          <div className="text-center text-[9.5px] font-extrabold uppercase tracking-wider text-slate-400">
            {id} · Ch {idx + 2}
          </div>
          {(['A', 'B'] as const).map((side) => (
            <div
              key={side}
              ref={setNodeRef(`${id}_${side}`)}
              className="w-full rounded-2xl border-2 border-dashed border-slate-300 bg-slate-100/75 px-2.5 py-4 text-center text-slate-400"
            >
              <Lock className="w-3.5 h-3.5 mx-auto mb-1 opacity-70" />
              <div className="font-display text-xs font-bold">???</div>
              <div className="text-[9.5px] font-semibold">Reach {id}</div>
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
          <div
            ref={setNodeRef(`${id}_${side}`)}
            className="w-full rounded-2xl border-[3px] border-emerald-600 bg-emerald-50 shadow-toy-sm p-2.5 text-left"
          >
            <div className="flex items-center gap-1.5 mb-1">
              <img src={sp.avatar} alt={sp.name} className="w-5 h-5 rounded-full object-cover border border-[#3D2B1F]" />
              <span className="text-[9.5px] font-extrabold text-emerald-700 flex items-center gap-0.5">
                <CheckCircle2 className="w-3 h-3" /> CHOSEN
              </span>
            </div>
            <div className="font-display text-[11.5px] font-bold text-[#3D2B1F] leading-tight">
              {rec.chosenLabel}
            </div>
            {perk && (
              <span
                className="mt-1 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[8.5px] font-extrabold"
                style={{ backgroundColor: perk.bg, color: perk.color }}
              >
                <Sparkles className="w-2.5 h-2.5" />
                {perk.short}
              </span>
            )}
          </div>
        );
      }

      return (
        <div
          ref={setNodeRef(`${id}_${side}`)}
          onMouseEnter={() => setHoveredHint(rec.alternateHint)}
          onMouseLeave={() => setHoveredHint(null)}
          onClick={() => setHoveredHint(rec.alternateHint)}
          className="w-full rounded-2xl border-2 border-dashed border-slate-400/70 bg-white/70 hover:bg-amber-50 p-2.5 text-left transition cursor-pointer"
        >
          <div className="flex items-center gap-1 text-[9.5px] font-extrabold text-slate-500">
            <Lock className="w-2.5 h-2.5" /> OTHER PATH
          </div>
          <div className="font-display text-[11px] font-bold text-slate-600 mt-0.5 leading-tight">
            {rec.unchosenLabel}
          </div>
          <div className="text-[9px] font-semibold text-amber-700 mt-1">
            Hover to peek
          </div>
        </div>
      );
    };

    return (
      <div key={id} className="flex flex-col gap-3 items-stretch justify-center relative z-10">
        <div className="text-center text-[9.5px] font-extrabold uppercase tracking-wider text-[#6F4E37] truncate">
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
              {progress.unlockedEndings.length} / 4 Secret Endings Discovered · Best: ₹{progress.bestNetWorth.toLocaleString('en-IN')}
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

        {/* Dynamic SVG Connected 6-Column Story DAG */}
        <div className="relative p-4 md:p-6">
          <svg
            ref={svgRef}
            className="hidden md:block pointer-events-none absolute inset-0 w-full h-full z-0"
          >
            {edges.map((e, i) => (
              <path
                key={i}
                d={e.d}
                fill="none"
                stroke={e.active ? '#10B981' : '#94A3B8'}
                strokeWidth={e.active ? 3.5 : 2}
                strokeDasharray={e.active ? undefined : '6 5'}
                className={e.active ? 'dag-edge-active' : 'opacity-55'}
              />
            ))}
          </svg>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-6 gap-3 md:gap-4 items-center">
            {/* Start Node */}
            <div className="flex flex-col items-center text-center">
              <div
                ref={setNodeRef('START')}
                className="rounded-2xl border-[3px] border-[#3D2B1F] bg-amber-100 shadow-toy-sm p-3 w-full"
              >
                <img
                  src="/assets/portraits/rohan.jpg"
                  alt="Rohan"
                  className="w-11 h-11 rounded-full object-cover border-2 border-[#3D2B1F] mx-auto mb-1"
                />
                <div className="font-display text-xs font-bold text-[#3D2B1F]">Start · ₹100</div>
                <div className="text-[9.5px] font-bold text-[#6F4E37]">Room 304</div>
              </div>
            </div>

            {CROSSROADS.map((id, idx) => renderCrossroadCol(id, idx))}

            {/* Final Fate Node — ZERO spoilers on locked endings! */}
            <div className="flex flex-col items-stretch justify-center">
              <div className="text-center text-[9.5px] font-extrabold uppercase tracking-wider text-[#6F4E37] mb-2">
                Your Fate
              </div>
              {activeEnding ? (
                <div
                  ref={setNodeRef('FATE')}
                  className="rounded-2xl border-[3px] border-[#3D2B1F] shadow-toy-sm p-3 text-center"
                  style={{ backgroundColor: ENDING_META[activeEnding].bg }}
                >
                  <div className="text-3xl leading-none">{ENDING_META[activeEnding].emoji}</div>
                  <div className="font-display text-xs font-bold text-[#3D2B1F] mt-1 leading-tight">
                    {ENDING_META[activeEnding].title}
                  </div>
                  <div className="text-[9px] font-semibold text-slate-600 mt-0.5">
                    {ENDING_META[activeEnding].tagline}
                  </div>
                </div>
              ) : (
                <div
                  ref={setNodeRef('FATE')}
                  className="rounded-2xl border-2 border-dashed border-amber-400 bg-amber-50/70 p-4 text-center"
                >
                  <Lock className="w-5 h-5 mx-auto text-amber-500 mb-1" />
                  <div className="font-display text-xs font-bold text-amber-800">Secret Fate</div>
                  <div className="text-[9.5px] font-semibold text-amber-700 mt-0.5">
                    Finish Chapter 5 to reveal
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Mystery Secret Endings Tracker (No spoilers!) */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F5ECD7] border-2 border-[#3D2B1F]/25 px-4 py-2.5">
            <div className="text-xs font-bold text-[#4B3A2E]">
              {hoveredHint
                ? `Alternate Timeline: ${hoveredHint}`
                : 'Hover any unexplored dashed choice to peek what else could have happened.'}
            </div>
            <div className="flex items-center gap-1.5">
              {[0, 1, 2, 3].map((slot) => {
                const unlockedId = progress.unlockedEndings[slot];
                if (unlockedId) {
                  return (
                    <span
                      key={slot}
                      title={ENDING_META[unlockedId].title}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white border-2 border-emerald-500 text-sm shadow-sm"
                    >
                      {ENDING_META[unlockedId].emoji}
                    </span>
                  );
                }
                return (
                  <span
                    key={slot}
                    title="Secret Ending (Locked)"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-200 border-2 border-dashed border-slate-400 text-[10px] font-bold text-slate-500"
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
