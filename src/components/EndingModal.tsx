import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { CheckCheck, GitBranch, RotateCcw, Sparkles } from 'lucide-react';
import { ALL_ENDING_IDS, ENDING_META, type EndingId, type EndingVerdict } from '../ai/schema.ts';
import { loadProgress } from '../storage/progress.ts';

interface EndingModalProps {
  endingId: EndingId;
  verdict: EndingVerdict;
  source: 'gemini' | 'fallback';
  feeFund: number;
  attendance: number;
  priyaBond: number;
  onOpenFlowchart: () => void;
  onPlayAgain: () => void;
}

export function EndingModal({
  endingId,
  verdict,
  source,
  feeFund,
  attendance,
  priyaBond,
  onOpenFlowchart,
  onPlayAgain,
}: EndingModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const meta = ENDING_META[endingId];
  const progress = loadProgress();

  useEffect(() => {
    if (cardRef.current) {
      gsap.fromTo(cardRef.current, { scale: 0.88, y: 20, opacity: 0 }, { scale: 1, y: 0, opacity: 1, duration: 0.45, ease: 'back.out(1.4)' });
    }
  }, []);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 md:p-6">
      <div ref={cardRef} className="w-full max-w-2xl rounded-3xl bg-[#FFFBF2] border-[4px] border-[#241711] shadow-toy overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-4 border-b-[3px] border-[#241711]" style={{ backgroundColor: meta.bg }}>
          <div className="text-4xl leading-none">{meta.emoji}</div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#241711] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#FFFBF2]">
                Secret Ending {progress.unlockedEndings.length} / {ALL_ENDING_IDS.length} Discovered
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white border border-[#241711]/30 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">
                <Sparkles className="w-2.5 h-2.5" />
                {source === 'gemini' ? 'Live Gemini 3.8' : 'Story Verdict'}
              </span>
            </div>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-[#241711] mt-0.5 leading-tight">
              {meta.title}
            </h2>
            <p className="text-xs font-bold text-[#6F4E37]">{verdict.headline}</p>
          </div>
        </div>

        <div className="px-5 pt-4 pb-2">
          <div className="rounded-2xl overflow-hidden border-[2.5px] border-[#241711] shadow-toy-sm">
            <div className="flex items-center gap-2.5 bg-[#075E54] px-3.5 py-2.5 text-white">
              <img src="/assets/portraits/dad.jpg" alt="Papa Ji" className="w-9 h-9 rounded-full object-cover border-2 border-white/80" />
              <div className="leading-tight">
                <div className="text-sm font-bold">Papa Ji · Kanpur</div>
                <div className="text-[10px] text-emerald-200">Online · Just now</div>
              </div>
            </div>
            <div className="whatsapp-bg p-3.5">
              <div className="max-w-[92%] rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 shadow-sm">
                <p className="text-[13.5px] font-medium text-[#111B21] leading-snug">{verdict.dadMessage}</p>
                <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-400">
                  <span>11:58 PM</span>
                  <CheckCheck className="w-3.5 h-3.5 text-sky-500" />
                </div>
              </div>
              <div className="mt-2 rounded-xl bg-[#D9FDD3] px-3 py-1.5 text-[11px] font-semibold text-[#0F5132]">
                <b>Sharma Ji Update:</b> {verdict.sharmaJiUpdate}
              </div>
            </div>
          </div>

          <p className="mt-2.5 text-center text-xs font-bold text-[#6F4E37] italic">“{verdict.campusLegendLine}”</p>

          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-[#F5ECD7] border-2 border-[#241711]/25 py-2">
              <div className="font-mono-num text-base font-extrabold text-emerald-700">₹{feeFund.toLocaleString('en-IN')}</div>
              <div className="text-[10px] font-bold text-[#6F4E37]">Fee Fund</div>
            </div>
            <div className="rounded-xl bg-[#F5ECD7] border-2 border-[#241711]/25 py-2">
              <div className={`font-mono-num text-base font-extrabold ${attendance >= 75 ? 'text-blue-700' : 'text-red-600'}`}>{attendance}%</div>
              <div className="text-[10px] font-bold text-[#6F4E37]">Attendance</div>
            </div>
            <div className="rounded-xl bg-[#F5ECD7] border-2 border-[#241711]/25 py-2">
              <div className="font-mono-num text-base font-extrabold text-rose-600">{priyaBond}%</div>
              <div className="text-[10px] font-bold text-[#6F4E37]">Priya Bond</div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 px-5 py-4">
          <button
            onClick={onOpenFlowchart}
            className="flex items-center justify-center gap-2 rounded-2xl bg-[#F5ECD7] hover:bg-amber-100 px-5 py-3 text-sm font-extrabold text-[#241711] border-[3px] border-[#241711] shadow-toy-sm cursor-pointer w-full sm:w-auto"
          >
            <GitBranch className="w-4 h-4 text-emerald-700" /> View Story Timeline
          </button>
          <button
            onClick={onPlayAgain}
            className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 px-6 py-3 text-sm font-display font-bold text-white border-[3px] border-[#241711] shadow-toy cursor-pointer w-full sm:w-auto"
          >
            <RotateCcw className="w-4 h-4" /> Replay · Find Secret Endings
          </button>
        </div>
      </div>
    </div>
  );
}
