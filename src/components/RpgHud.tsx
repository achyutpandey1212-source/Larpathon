import { useState } from 'react';
import { Compass, GitBranch, Heart, Layers, MapPin, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { CHAPTER_PRESETS } from '../rpg/storyScript.ts';
import type { Direction, RpgHudSnapshot } from '../rpg/types.ts';

interface RpgHudProps {
  snap: RpgHudSnapshot;
  onOpenFlowchart: () => void;
  onToggleMute: () => void;
  onToggleVoice: () => void;
  onJumpChapter: (presetId: string) => void;
  onDpad: (dir: Direction | null) => void;
  onInteract: () => void;
}

export function RpgHud({
  snap,
  onOpenFlowchart,
  onToggleMute,
  onToggleVoice,
  onJumpChapter,
  onDpad,
  onInteract,
}: RpgHudProps) {
  const [jumpOpen, setJumpOpen] = useState(false);
  const feePct = Math.min(100, Math.round((snap.feeFund / snap.feeGoal) * 100));
  const attLow = snap.attendance < 75;

  return (
    <>
      {/* Top Bar */}
      <div className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex flex-wrap items-center justify-between gap-2 px-3 py-2">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          {/* Fee Fund */}
          <div className="flex items-center gap-2 rounded-2xl bg-[#FFFBF2]/95 border-[2.5px] border-[#241711] shadow-toy-sm px-3 py-1.5">
            <div>
              <div className="flex items-baseline gap-1.5 leading-none">
                <span className="font-mono-num text-sm font-extrabold text-emerald-700">
                  ₹{snap.feeFund.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] font-bold text-[#6F4E37]">/ ₹48k Fee</span>
              </div>
              <div className="mt-1 h-1.5 w-24 rounded-full bg-slate-200 overflow-hidden">
                <div className="h-full bg-emerald-500 transition-all" style={{ width: `${feePct}%` }} />
              </div>
            </div>
          </div>

          {/* Day & Location */}
          <div className="hidden sm:flex items-center gap-1.5 rounded-2xl bg-[#FFFBF2]/95 border-[2.5px] border-[#241711] shadow-toy-sm px-3 py-1.5 text-xs font-extrabold text-[#241711]">
            <MapPin className="w-3.5 h-3.5 text-amber-600" />
            <span>{snap.mapName}</span>
            <span className="text-[#6F4E37]">· Day {snap.day}/30</span>
          </div>

          {/* Attendance */}
          <div className={`rounded-2xl border-[2.5px] shadow-toy-sm px-2.5 py-1.5 text-xs font-extrabold font-mono-num ${attLow ? 'bg-red-50 border-red-600 text-red-600 animate-pulse' : 'bg-[#FFFBF2]/95 border-[#241711] text-blue-700'}`}>
            {snap.attendance}% ATT
          </div>

          {/* Priya Bond */}
          <div className="flex items-center gap-1 rounded-2xl bg-[#FFFBF2]/95 border-[2.5px] border-[#241711] shadow-toy-sm px-2.5 py-1.5 text-xs font-extrabold font-mono-num text-rose-600">
            <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
            {snap.priyaBond}%
          </div>
        </div>

        {/* Right Controls */}
        <div className="pointer-events-auto relative flex items-center gap-1.5">
          <button
            onClick={() => setJumpOpen((v) => !v)}
            className="flex items-center gap-1 rounded-full bg-[#FFFBF2]/95 px-3 py-1.5 text-xs font-extrabold text-[#241711] border-[2.5px] border-[#241711] shadow-toy-sm cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-amber-600" />
            <span className="hidden sm:inline">Chapters</span>
          </button>
          <button
            onClick={onOpenFlowchart}
            className="flex items-center gap-1 rounded-full bg-[#FFFBF2]/95 px-3 py-1.5 text-xs font-extrabold text-[#241711] border-[2.5px] border-[#241711] shadow-toy-sm cursor-pointer"
          >
            <GitBranch className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Timeline</span>
          </button>
          <button
            onClick={onToggleVoice}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFFBF2]/95 border-[2.5px] border-[#241711] shadow-toy-sm cursor-pointer"
          >
            {snap.voiceEnabled ? <Mic className="w-3.5 h-3.5 text-emerald-600" /> : <MicOff className="w-3.5 h-3.5 text-slate-400" />}
          </button>
          <button
            onClick={onToggleMute}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFFBF2]/95 border-[2.5px] border-[#241711] shadow-toy-sm cursor-pointer"
          >
            {snap.muted ? <VolumeX className="w-3.5 h-3.5 text-red-500" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-600" />}
          </button>

          {jumpOpen && (
            <div className="absolute right-0 top-11 w-44 rounded-2xl bg-[#FFFBF2] border-[3px] border-[#241711] shadow-toy p-2 flex flex-col gap-1">
              {CHAPTER_PRESETS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setJumpOpen(false);
                    onJumpChapter(p.id);
                  }}
                  className="rounded-xl px-2.5 py-1.5 text-left text-xs font-extrabold text-[#241711] hover:bg-amber-100 cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Quest Compass + Interact Prompt */}
      <div className="pointer-events-none fixed bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5">
        {snap.toast && (
          <div
            key={snap.toast.id}
            className="rounded-full bg-[#FFFBF2]/95 border-2 border-[#241711] px-3.5 py-1 text-[11px] font-extrabold text-[#241711] shadow-sm text-center max-w-[90vw]"
            style={{ borderBottomColor: snap.toast.color, borderBottomWidth: '3px' }}
          >
            {snap.toast.text}
          </div>
        )}
        {snap.interactPrompt && (
          <button
            onClick={onInteract}
            className="pointer-events-auto rounded-full bg-amber-400 border-[2.5px] border-[#241711] px-4 py-1 text-xs font-extrabold text-[#241711] shadow-toy-sm cursor-pointer animate-bounce"
          >
            SPACE / TAP · {snap.interactPrompt}
          </button>
        )}
        <div className="flex items-center gap-2 rounded-full bg-[#FFFBF2]/95 border-[2.5px] border-[#241711] shadow-toy-sm px-4 py-1.5 text-xs font-extrabold text-[#241711] max-w-[92vw]">
          <Compass className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="truncate">{snap.questText}</span>
        </div>
      </div>

      {/* Subtle touch D-Pad on narrow/mobile screens */}
      <div className="md:hidden fixed bottom-16 left-3 z-20 grid grid-cols-3 gap-1 w-28">
        <div />
        <button onPointerDown={() => onDpad('up')} onPointerUp={() => onDpad(null)} onPointerCancel={() => onDpad(null)} className="h-9 rounded-lg bg-[#FFFBF2]/80 border-2 border-[#241711] text-xs font-black">▲</button>
        <div />
        <button onPointerDown={() => onDpad('left')} onPointerUp={() => onDpad(null)} onPointerCancel={() => onDpad(null)} className="h-9 rounded-lg bg-[#FFFBF2]/80 border-2 border-[#241711] text-xs font-black">◀</button>
        <button onClick={onInteract} className="h-9 rounded-lg bg-amber-400 border-2 border-[#241711] text-[10px] font-black">A</button>
        <button onPointerDown={() => onDpad('right')} onPointerUp={() => onDpad(null)} onPointerCancel={() => onDpad(null)} className="h-9 rounded-lg bg-[#FFFBF2]/80 border-2 border-[#241711] text-xs font-black">▶</button>
        <div />
        <button onPointerDown={() => onDpad('down')} onPointerUp={() => onDpad(null)} onPointerCancel={() => onDpad(null)} className="h-9 rounded-lg bg-[#FFFBF2]/80 border-2 border-[#241711] text-xs font-black">▼</button>
        <div />
      </div>
    </>
  );
}
