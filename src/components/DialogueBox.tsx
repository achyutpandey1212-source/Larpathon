import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { audio } from '../audio/AudioManager.ts';
import { CHARACTER_INFO } from '../rpg/portraits.ts';
import type { DialogueChoice, DialogueSequence } from '../rpg/types.ts';

interface DialogueBoxProps {
  seq: DialogueSequence;
  onFinish: () => void;
  onChoose: (choice: DialogueChoice) => void;
}

export function DialogueBox({ seq, onFinish, onChoose }: DialogueBoxProps) {
  const [lineIdx, setLineIdx] = useState(0);
  const [shown, setShown] = useState('');
  const [showChoices, setShowChoices] = useState(false);

  const line = seq.lines[Math.min(lineIdx, seq.lines.length - 1)];
  const info = CHARACTER_INFO[line.speaker];
  const isNarrator = line.speaker === 'SYSTEM';
  const fullText = line.text;
  const doneTyping = shown.length >= fullText.length;

  useEffect(() => {
    setLineIdx(0);
    setShown('');
    setShowChoices(false);
  }, [seq]);

  useEffect(() => {
    setShown('');
    audio.blip(info.voice, isNarrator ? 1 : 2);
    let i = 0;
    const timer = window.setInterval(() => {
      i += 2;
      if (i >= fullText.length) {
        setShown(fullText);
        clearInterval(timer);
      } else {
        setShown(fullText.slice(0, i));
      }
    }, 22);
    return () => clearInterval(timer);
  }, [lineIdx, fullText, info.voice, isNarrator]);

  const advance = () => {
    if (showChoices) return;
    if (!doneTyping) {
      setShown(fullText);
      return;
    }
    if (lineIdx < seq.lines.length - 1) {
      setLineIdx((x) => x + 1);
    } else if (seq.choices) {
      setShowChoices(true);
    } else {
      onFinish();
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (showChoices && seq.choices) {
        if (k === '1') onChoose(seq.choices.options[0]);
        if (k === '2') onChoose(seq.choices.options[1]);
        return;
      }
      if (k === ' ' || k === 'enter' || k === 'e') {
        e.preventDefault();
        advance();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 p-3 md:p-5 flex flex-col items-center gap-2.5 pointer-events-none">
      {/* Branching Choice Menu (Pokémon Emerald style) */}
      {showChoices && seq.choices && (
        <div className="pointer-events-auto w-full max-w-2xl rounded-2xl bg-[#FFFBF2] border-[4px] border-[#241711] shadow-toy p-3.5">
          {seq.choices.prompt && (
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#6F4E37] mb-2">
              {seq.choices.prompt}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {seq.choices.options.map((opt, idx) => (
              <button
                key={opt.side}
                onClick={() => onChoose(opt)}
                className="group relative rounded-xl bg-[#F5ECD7] hover:bg-emerald-50 border-[3px] border-[#241711] hover:border-emerald-600 p-3 text-left transition active:translate-y-0.5 cursor-pointer"
              >
                <span className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded bg-white border-2 border-[#241711] text-[10px] font-extrabold font-mono-num group-hover:bg-emerald-500 group-hover:text-white">
                  {idx + 1}
                </span>
                <div className="font-display text-sm font-bold text-[#241711] pr-6">
                  {opt.label}
                </div>
                <div className="text-[11px] font-bold text-[#6F4E37] mt-0.5">
                  {opt.sublabel}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Classic Double-Bordered Dialogue Box */}
      <button
        type="button"
        onClick={advance}
        className={`pointer-events-auto w-full max-w-3xl flex items-center gap-3.5 rounded-2xl border-[4px] border-[#241711] shadow-toy p-3 md:p-4 text-left cursor-pointer ${
          isNarrator ? 'bg-[#1F1713] text-[#FEF3C7]' : 'bg-[#FFFBF2] text-[#1F2937]'
        }`}
        style={{
          boxShadow: isNarrator
            ? 'inset 0 0 0 2px #92400E, 0 8px 24px rgba(0,0,0,0.55)'
            : 'inset 0 0 0 3px #E2C799, 0 8px 24px rgba(0,0,0,0.45)',
        }}
      >
        {isNarrator ? (
          <div className="flex h-14 w-14 md:h-16 md:w-16 items-center justify-center rounded-xl border-[2.5px] border-amber-500/80 bg-amber-950/90 text-amber-300 shrink-0">
            <BookOpen className="w-7 h-7" />
          </div>
        ) : (
          <img
            src={info.portrait}
            alt={info.name}
            className="h-16 w-16 md:h-20 md:w-20 rounded-xl object-cover border-[3px] border-[#241711] bg-[#FFF8EB] shrink-0"
          />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span
              className="rounded-md px-2 py-0.5 text-[11px] font-extrabold text-white tracking-wide"
              style={{ backgroundColor: info.accent }}
            >
              {info.name}
            </span>
            <span className={`text-[10px] font-bold hidden sm:inline ${isNarrator ? 'text-amber-300/80' : 'text-[#6F4E37]'}`}>
              {info.role}
            </span>
            {line.emotion && <span className="text-sm">{line.emotion}</span>}
          </div>
          <p
            className={`font-display text-[15px] md:text-[17px] leading-snug min-h-[44px] ${
              isNarrator ? 'font-medium italic text-[#FDE68A]' : 'font-semibold text-[#1F2937]'
            }`}
          >
            {shown}
          </p>
        </div>
        {!showChoices && (
          <div className={`self-end text-xs font-extrabold animate-bounce px-1 ${isNarrator ? 'text-amber-400' : 'text-amber-600'}`}>
            ▼
          </div>
        )}
      </button>
    </div>
  );
}
