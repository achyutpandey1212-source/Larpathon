import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { GitBranch, Play, Sparkles, Volume2, VolumeX } from 'lucide-react';

interface TitleOverlayProps {
  unlockedCount: number;
  bestNetWorth: number;
  muted: boolean;
  onStart: () => void;
  onOpenFlowchart: () => void;
  onToggleMute: () => void;
}

export function TitleOverlay({
  unlockedCount,
  bestNetWorth,
  muted,
  onStart,
  onOpenFlowchart,
  onToggleMute,
}: TitleOverlayProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (cardRef.current) {
        gsap.fromTo(
          cardRef.current,
          { y: 24, opacity: 0, scale: 0.96 },
          { y: 0, opacity: 1, scale: 1, duration: 0.55, ease: 'back.out(1.4)' }
        );
      }
      if (ctaRef.current) {
        gsap.to(ctaRef.current, {
          scale: 1.035,
          duration: 0.9,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    });
    return () => ctx.revert();
  }, []);

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-4">
      <img
        src="/assets/hero/title-banner.jpg"
        alt="Jugaad Inc. Room 304"
        className="absolute inset-0 w-full h-full object-cover opacity-95"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#261A12]/88 via-[#261A12]/42 to-[#261A12]/30" />

      <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
        <button
          onClick={onOpenFlowchart}
          className="flex items-center gap-1.5 rounded-full bg-[#FFFBF2]/95 px-3.5 py-2 text-xs font-extrabold text-[#3D2B1F] border-2 border-[#3D2B1F] shadow-toy-sm hover:scale-105 active:scale-95 transition cursor-pointer"
        >
          <GitBranch className="w-3.5 h-3.5 text-emerald-600" />
          <span>{unlockedCount > 0 ? `${unlockedCount}/4 Secret Endings` : '4 Secret Endings'}</span>
        </button>
        <button
          onClick={onToggleMute}
          aria-label="Toggle audio"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFBF2]/95 text-[#3D2B1F] border-2 border-[#3D2B1F] shadow-toy-sm hover:scale-105 active:scale-95 transition cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
        </button>
      </div>

      <div
        ref={cardRef}
        className="relative z-10 w-full max-w-xl rounded-3xl bg-[#FFFBF2]/94 backdrop-blur-md border-[4px] border-[#3D2B1F] shadow-toy p-6 md:p-8 text-center"
      >
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 border-2 border-amber-500 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-800 mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          5-Chapter AI Story · 4 Secret Endings
        </div>

        <h1 className="font-display text-5xl md:text-6xl font-bold tracking-tight text-[#3D2B1F] leading-none">
          JUGAAD <span className="text-emerald-600">INC.</span>
        </h1>
        <p className="mt-2 font-display text-lg md:text-xl font-semibold text-[#6F4E37]">
          From ₹100 UPI to Campus Empire
        </p>

        <p className="mt-3 text-sm text-[#4B3A2E] max-w-md mx-auto leading-snug font-medium">
          Build your Room 304 hustle <b>step-by-step</b>: start with a Maggi kettle, unlock Xerox &amp; MERN gigs, hire <b>Chotu</b>, outsmart <b>Shukla Ji</b>, and shape your fate across <b>4 AI-driven crossroads</b>.
        </p>

        <div className="mt-4 flex items-center justify-center -space-x-2">
          {[
            { src: '/assets/portraits/rohan.jpg', alt: 'Rohan' },
            { src: '/assets/portraits/chotu.jpg', alt: 'Chotu' },
            { src: '/assets/portraits/priya.jpg', alt: 'Priya' },
            { src: '/assets/portraits/shukla.jpg', alt: 'Shukla Ji' },
            { src: '/assets/portraits/chaturvedi.jpg', alt: 'Chaturvedi' },
            { src: '/assets/portraits/investor.jpg', alt: 'Investor' },
            { src: '/assets/portraits/dad.jpg', alt: 'Papa Ji' },
          ].map((p) => (
            <img
              key={p.alt}
              src={p.src}
              alt={p.alt}
              title={p.alt}
              className="w-10 h-10 rounded-full object-cover border-[2.5px] border-[#3D2B1F] bg-[#FFF8EB] shadow-sm"
            />
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold text-[#3D2B1F]">
          <span className="rounded-full bg-[#F5ECD7] border border-[#3D2B1F]/30 px-2.5 py-1">⌨️ WASD / Drag Move</span>
          <span className="rounded-full bg-[#F5ECD7] border border-[#3D2B1F]/30 px-2.5 py-1">🍜 Step-by-Step Upgrades</span>
          <span className="rounded-full bg-[#F5ECD7] border border-[#3D2B1F]/30 px-2.5 py-1">🤖 Gemini 3.8 Story AI</span>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            ref={ctaRef}
            onClick={onStart}
            className="flex items-center justify-center gap-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:translate-y-0.5 px-8 py-3.5 text-lg font-display font-bold text-white border-[3px] border-[#3D2B1F] shadow-toy transition cursor-pointer w-full sm:w-auto"
          >
            <Play className="w-5 h-5 fill-current" />
            START CHAPTER 1 (₹100)
          </button>
          <button
            onClick={onOpenFlowchart}
            className="flex items-center justify-center gap-2 rounded-2xl bg-[#F5ECD7] hover:bg-amber-100 px-5 py-3.5 text-sm font-extrabold text-[#3D2B1F] border-[3px] border-[#3D2B1F] shadow-toy-sm transition cursor-pointer w-full sm:w-auto"
          >
            <GitBranch className="w-4 h-4 text-emerald-700" />
            Story Map
          </button>
        </div>

        {bestNetWorth > 0 && (
          <div className="mt-3 text-[11px] font-bold text-emerald-700 font-mono-num">
            Best Campus Empire: ₹{bestNetWorth.toLocaleString('en-IN')} · {unlockedCount}/4 Secret Endings Discovered
          </div>
        )}
      </div>
    </div>
  );
}
