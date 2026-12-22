import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { CheckCheck, GitBranch, RotateCcw, Sparkles } from 'lucide-react';
import { ENDING_META, type EndingVerdict } from '../ai/schema.ts';
import type { RunSummary } from '../engine/types.ts';
import { loadProgress } from '../storage/progress.ts';

interface EndingModalProps {
  summary: RunSummary;
  verdict: EndingVerdict;
  source: 'gemini' | 'fallback';
  onOpenFlowchart: () => void;
  onPlayAgain: () => void;
}

export function EndingModal({
  summary,
  verdict,
  source,
  onOpenFlowchart,
  onPlayAgain,
}: EndingModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const meta = ENDING_META[summary.endingId];
  const progress = loadProgress();

  useEffect(() => {
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { scale: 0.88, y: 24, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: 0.45, ease: 'back.out(1.5)' }
      );
    }
  }, []);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#1F150E]/80 backdrop-blur-sm p-3 md:p-6">
      <div
        ref={cardRef}
        className="w-full max-w-2xl rounded-3xl bg-[#FFFBF2] border-[4px] border-[#3D2B1F] shadow-toy overflow-hidden"
      >
        {/* Top Ending Banner */}
        <div
          className="flex items-center justify-between px-5 py-4 border-b-[3px] border-[#3D2B1F]"
          style={{ backgroundColor: meta.bg }}
        >
          <div className="flex items-center gap-3">
            <div className="text-4xl leading-none">{meta.emoji}</div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#3D2B1F] text-[#FFFBF2]">
                  Ending {progress.unlockedEndings.length} / 4 Unlocked
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/90 border border-[#3D2B1F]/30 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">
                  <Sparkles className="w-2.5 h-2.5" />
                  {source === 'gemini' ? 'Live Gemini' : 'Story Verdict'}
                </span>
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-[#3D2B1F] leading-tight mt-0.5">
                {meta.title}
              </h2>
              <p className="text-xs font-bold text-[#6F4E37]">{verdict.headline}</p>
            </div>
          </div>
        </div>

        {/* Authentic Papa Ji WhatsApp Card */}
        <div className="px-5 pt-4 pb-2">
          <div className="rounded-2xl overflow-hidden border-[2.5px] border-[#3D2B1F] shadow-toy-sm">
            <div className="flex items-center gap-2.5 bg-[#075E54] px-3.5 py-2.5 text-white">
              <img
                src="/assets/portraits/dad.jpg"
                alt="Papa Ji"
                className="w-9 h-9 rounded-full object-cover border-2 border-white/80 bg-[#FFF8EB]"
              />
              <div className="leading-tight">
                <div className="text-sm font-bold">Papa Ji</div>
                <div className="text-[10px] text-emerald-200">Online · Just now</div>
              </div>
            </div>
            <div className="whatsapp-bg p-3.5">
              <div className="max-w-[92%] rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 shadow-sm border border-black/5">
                <p className="text-[13.5px] font-medium text-[#111B21] leading-snug">
                  {verdict.dadMessage}
                </p>
                <div className="mt-1.5 flex items-center justify-end gap-1 text-[10px] text-slate-400">
                  <span>9:42 PM</span>
                  <CheckCheck className="w-3.5 h-3.5 text-sky-500" />
                </div>
              </div>
              <div className="mt-2 rounded-xl bg-[#D9FDD3]/90 px-3 py-1.5 text-[11px] font-semibold text-[#0F5132] border border-emerald-600/20">
                <b>Sharma Ji Update:</b> {verdict.sharmaJiUpdate}
              </div>
            </div>
          </div>

          <p className="mt-2.5 text-center text-xs font-bold text-[#6F4E37] italic">
            “{verdict.campusLegendLine}”
          </p>

          {/* Compact Run Stats */}
          <div className="mt-3 grid grid-cols-5 gap-2 text-center">
            {[
              { label: 'Net Worth', val: `₹${summary.netWorth.toLocaleString('en-IN')}`, c: 'text-emerald-700' },
              { label: 'Attendance', val: `${summary.attendance}%`, c: summary.attendance >= 75 ? 'text-blue-700' : 'text-red-600' },
              { label: 'Priya Bond', val: `${summary.priyaBond}%`, c: 'text-rose-600' },
              { label: 'Orders', val: `${summary.ordersServed}`, c: 'text-amber-700' },
              { label: 'Raids Dodged', val: `${summary.raidsDodged}`, c: 'text-teal-700' },
            ].map((s) => (
              <div key={s.label} className="rounded-xl bg-[#F5ECD7] border-2 border-[#3D2B1F]/25 px-1.5 py-2">
                <div className={`font-mono-num text-sm md:text-base font-extrabold ${s.c}`}>{s.val}</div>
                <div className="text-[9.5px] font-bold text-[#6F4E37]">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 px-5 py-4">
          <button
            onClick={onOpenFlowchart}
            className="flex items-center justify-center gap-2 rounded-2xl bg-[#F5ECD7] hover:bg-amber-100 px-5 py-3 text-sm font-extrabold text-[#3D2B1F] border-[3px] border-[#3D2B1F] shadow-toy-sm transition cursor-pointer w-full sm:w-auto"
          >
            <GitBranch className="w-4 h-4 text-emerald-700" />
            View Story Flowchart
          </button>
          <button
            onClick={onPlayAgain}
            className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 px-6 py-3 text-sm font-display font-bold text-white border-[3px] border-[#3D2B1F] shadow-toy transition cursor-pointer w-full sm:w-auto"
          >
            <RotateCcw className="w-4 h-4" />
            Play Again · Unlock Next Ending
          </button>
        </div>
      </div>
    </div>
  );
}
