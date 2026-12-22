import { Compass, GitBranch, Heart, Mic, MicOff, Shield, Sparkles, Timer, Volume2, VolumeX } from 'lucide-react';
import { PERK_META } from '../ai/schema.ts';
import type { HudSnapshot } from '../engine/types.ts';

interface HudBarProps {
  snap: HudSnapshot;
  onOpenFlowchart: () => void;
  onToggleMute: () => void;
  onToggleVoice: () => void;
}

export function HudBar({ snap, onOpenFlowchart, onToggleMute, onToggleVoice }: HudBarProps) {
  const actPct = Math.min(100, Math.round((snap.totalEarned / Math.max(1, snap.actGoal)) * 100));
  const attLow = snap.attendanceActive && snap.attendance < 75;
  const priyaHigh = snap.priyaBond >= 70;

  return (
    <>
      {/* Top Minimal HUD */}
      <div className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex flex-wrap items-center justify-between gap-2 px-3 py-2 md:px-4">
        {/* Left: Core Meters */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-2xl bg-[#FFFBF2]/95 border-[2.5px] border-[#3D2B1F] shadow-toy-sm px-3 py-1.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-500 text-white font-display font-bold text-sm border border-[#3D2B1F]">
              ₹
            </div>
            <div>
              <div className="flex items-baseline gap-1.5 leading-none">
                <span className="font-mono-num text-base font-extrabold text-[#1F2937]">
                  ₹{snap.cash.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] font-extrabold uppercase text-emerald-700">
                  Ch {snap.act}/5
                </span>
              </div>
              <div className="mt-1 h-1.5 w-24 rounded-full bg-[#E9DBC0] overflow-hidden">
                <div className="h-full bg-emerald-500 transition-all duration-200" style={{ width: `${actPct}%` }} />
              </div>
            </div>
          </div>

          {/* Attendance Meter (highlights calmly once active in Chapter 3!) */}
          <div
            className={`flex items-center gap-2 rounded-2xl border-[2.5px] shadow-toy-sm px-2.5 py-1.5 transition-colors ${
              attLow
                ? 'bg-red-50 border-red-600 animate-pulse'
                : snap.attendanceActive
                  ? 'bg-[#FFFBF2]/95 border-[#3D2B1F]'
                  : 'bg-[#FFFBF2]/80 border-[#3D2B1F]/50 opacity-80'
            }`}
          >
            <img
              src="/assets/portraits/chaturvedi.jpg"
              alt="Prof. Chaturvedi"
              className="h-7 w-7 rounded-full object-cover border-2 border-[#3D2B1F]"
            />
            <div>
              <div className="flex items-center gap-1 leading-none">
                <span className={`font-mono-num text-sm font-extrabold ${attLow ? 'text-red-600' : 'text-blue-700'}`}>
                  {snap.attendance}%
                </span>
                <span className="text-[10px] font-bold text-slate-600">
                  {snap.attendanceActive ? 'ATT' : 'SAFE'}
                </span>
                {snap.attendanceShieldSec > 0 && <Shield className="w-3 h-3 text-blue-600" />}
              </div>
              <div className="mt-1 h-1.5 w-16 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className={`h-full transition-all duration-200 ${attLow ? 'bg-red-500' : 'bg-blue-500'}`}
                  style={{ width: `${snap.attendance}%` }}
                />
              </div>
            </div>
          </div>

          {/* Priya Bond / Rizz Meter */}
          <div
            className={`flex items-center gap-2 rounded-2xl border-[2.5px] shadow-toy-sm px-2.5 py-1.5 ${
              priyaHigh ? 'bg-rose-50 border-rose-500' : 'bg-[#FFFBF2]/95 border-[#3D2B1F]'
            }`}
          >
            <img
              src="/assets/portraits/priya.jpg"
              alt="Priya"
              className="h-7 w-7 rounded-full object-cover border-2 border-[#3D2B1F]"
            />
            <div>
              <div className="flex items-center gap-1 leading-none">
                <Heart className={`w-3.5 h-3.5 ${priyaHigh ? 'fill-rose-500 text-rose-500' : 'text-rose-400'}`} />
                <span className="font-mono-num text-sm font-extrabold text-rose-600">{snap.priyaBond}%</span>
              </div>
              <div className="mt-1 h-1.5 w-16 rounded-full bg-rose-100 overflow-hidden">
                <div className="h-full bg-rose-500 transition-all duration-200" style={{ width: `${snap.priyaBond}%` }} />
              </div>
            </div>
          </div>

          {snap.activePerks.slice(0, 2).map((pid) => {
            if (pid === 'NONE') return null;
            const meta = PERK_META[pid];
            return (
              <span
                key={pid}
                className="hidden lg:inline-flex items-center gap-1 rounded-full border-2 border-[#3D2B1F] px-2.5 py-1 text-[10px] font-extrabold shadow-toy-sm"
                style={{ backgroundColor: meta.bg, color: meta.color }}
              >
                <Sparkles className="w-3 h-3" />
                {meta.short}
              </span>
            );
          })}
        </div>

        {/* Right: Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            onClick={onOpenFlowchart}
            className="flex items-center gap-1.5 rounded-full bg-[#FFFBF2]/95 px-3 py-2 text-xs font-extrabold text-[#3D2B1F] border-[2.5px] border-[#3D2B1F] shadow-toy-sm hover:bg-amber-50 active:scale-95 transition cursor-pointer"
          >
            <GitBranch className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Timeline</span>
          </button>
          <button
            onClick={onToggleVoice}
            title={snap.voiceEnabled ? 'Character Voices ON' : 'Character Voices OFF'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFBF2]/95 text-[#3D2B1F] border-[2.5px] border-[#3D2B1F] shadow-toy-sm hover:bg-amber-50 active:scale-95 transition cursor-pointer"
          >
            {snap.voiceEnabled ? <Mic className="w-4 h-4 text-emerald-600" /> : <MicOff className="w-4 h-4 text-slate-400" />}
          </button>
          <button
            onClick={onToggleMute}
            title={snap.muted ? 'Unmute Audio' : 'Mute Audio'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFBF2]/95 text-[#3D2B1F] border-[2.5px] border-[#3D2B1F] shadow-toy-sm hover:bg-amber-50 active:scale-95 transition cursor-pointer"
          >
            {snap.muted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
          </button>
        </div>
      </div>

      {/* Crystal-Clear Step-by-Step Objective / Raid / Climax Pill */}
      {snap.wardenWarningSec > 0 ? (
        <>
          <div className="pointer-events-none fixed inset-0 z-10 raid-vignette" />
          <div className="pointer-events-none fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5 rounded-full bg-red-600 border-[3px] border-[#3D2B1F] shadow-toy px-4 py-1.5 text-white">
            <img
              src="/assets/portraits/shukla.jpg"
              alt="Shukla Ji"
              className="h-8 w-8 rounded-full object-cover border-2 border-white"
            />
            <span className="font-display text-sm font-bold tracking-wide">
              SHUKLA JI RAID! RUN TO CHAI NOOK · {snap.wardenWarningSec.toFixed(1)}s
            </span>
          </div>
        </>
      ) : (
        <div className="pointer-events-none fixed bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5">
          {snap.toast && (
            <div
              key={snap.toast.id}
              className="rounded-full bg-[#FFFBF2]/95 border-2 border-[#3D2B1F] shadow-sm px-3.5 py-1 text-[11px] font-extrabold text-[#3D2B1F] max-w-[90vw] text-center"
              style={{ borderBottomColor: snap.toast.color, borderBottomWidth: '3px' }}
            >
              {snap.toast.text}
            </div>
          )}
          <div
            className={`flex items-center gap-2 rounded-full border-[2.5px] border-[#3D2B1F] shadow-toy-sm px-4 py-1.5 text-xs font-extrabold ${
              snap.phase === 'CLIMAX'
                ? 'bg-amber-400 text-[#3D2B1F]'
                : 'bg-[#FFFBF2]/95 text-[#3D2B1F]'
            }`}
          >
            {snap.phase === 'CLIMAX' ? (
              <Timer className="w-4 h-4 shrink-0" />
            ) : (
              <Compass className="w-4 h-4 text-emerald-600 shrink-0" />
            )}
            <span className="hidden md:inline text-[#6F4E37]">{snap.actTitle} ·</span>
            <span>{snap.objectiveText}</span>
          </div>
        </div>
      )}
    </>
  );
}
