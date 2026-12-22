import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Backpack, RotateCcw, Swords } from 'lucide-react';
import { audio } from '../audio/AudioManager.ts';
import { CHARACTER_INFO } from '../rpg/portraits.ts';
import type { InventoryItem, ShowdownDef, ShowdownMove, StoryFlags } from '../rpg/types.ts';

interface ShowdownModalProps {
  def: ShowdownDef;
  flags: StoryFlags;
  items: Record<InventoryItem, number>;
  onConsumeItem: (item: InventoryItem) => void;
  onFinish: (won: boolean, triggeredFlag?: keyof StoryFlags) => void;
}

const ITEM_INFO: Record<InventoryItem, { label: string; heal: number; color: string }> = {
  cutting_chai: { label: 'Cutting Chai (+35)', heal: 35, color: '#D97706' },
  hot_samosa: { label: 'Hot Samosa (+55)', heal: 55, color: '#EA580C' },
  papas_blessing: { label: "Papa's Blessing (FULL)", heal: 100, color: '#059669' },
};

export function ShowdownModal({ def, flags, items, onConsumeItem, onFinish }: ShowdownModalProps) {
  const [playerHp, setPlayerHp] = useState(100);
  const [enemyHp, setEnemyHp] = useState(def.opponentHp);
  const [menu, setMenu] = useState<'FIGHT' | 'BAG'>('FIGHT');
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState(def.introLine);
  const [flagEarned, setFlagEarned] = useState<keyof StoryFlags | undefined>(undefined);
  const [outcome, setOutcome] = useState<'NONE' | 'WIN' | 'LOSE'>('NONE');

  const oppRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);

  const oppInfo = CHARACTER_INFO[def.opponent];
  const rohanInfo = CHARACTER_INFO.ROHAN;
  const moves = def.moves(flags);

  useEffect(() => {
    audio.blip(oppInfo.voice, 3);
  }, [oppInfo.voice]);

  const shake = (el: HTMLDivElement | null) => {
    if (!el) return;
    gsap.fromTo(el, { x: -8 }, { x: 8, duration: 0.06, repeat: 5, yoyo: true, clearProps: 'x' });
  };

  const enemyTurn = (curPlayerHp: number) => {
    window.setTimeout(() => {
      const em = def.enemyMoves[Math.floor(Math.random() * def.enemyMoves.length)];
      const nextHp = Math.max(0, curPlayerHp - em.damage);
      setPlayerHp(nextHp);
      setLog(`${em.line} (-${em.damage} Resolve!)`);
      audio.sfx?.raidFine();
      shake(playerRef.current);

      if (nextHp <= 0) {
        setOutcome('LOSE');
        setBusy(false);
      } else {
        setBusy(false);
      }
    }, 900);
  };

  const useMove = (m: ShowdownMove) => {
    if (busy || outcome !== 'NONE') return;
    setBusy(true);
    audio.sfx?.choicePick();

    if (m.flagBonus) setFlagEarned(m.flagBonus);

    if (m.effectiveness === 'BACKFIRE') {
      const nextPlayer = Math.max(0, playerHp - 18);
      setPlayerHp(nextPlayer);
      setLog(`${m.flavor} (-18 Resolve!)`);
      audio.sfx?.raidFine();
      shake(playerRef.current);
      if (nextPlayer <= 0) {
        setOutcome('LOSE');
        setBusy(false);
      } else {
        enemyTurn(nextPlayer);
      }
      return;
    }

    const dmg = Math.max(10, Math.round(m.power * (0.9 + Math.random() * 0.2)));
    const nextEnemy = Math.max(0, enemyHp - dmg);
    setEnemyHp(nextEnemy);
    const effTag =
      m.effectiveness === 'SUPER'
        ? ' SUPER EFFECTIVE!'
        : m.effectiveness === 'WEAK'
          ? ' (Not very effective…)'
          : '';
    setLog(`${m.name}! ${m.flavor}${effTag} (-${dmg})`);
    audio.sfx?.serve();
    shake(oppRef.current);

    if (nextEnemy <= 0) {
      window.setTimeout(() => {
        setOutcome('WIN');
        setBusy(false);
      }, 650);
    } else {
      enemyTurn(playerHp);
    }
  };

  const useItem = (item: InventoryItem) => {
    if (busy || outcome !== 'NONE' || (items[item] ?? 0) <= 0) return;
    setBusy(true);
    const info = ITEM_INFO[item];
    const nextHp = Math.min(100, playerHp + info.heal);
    setPlayerHp(nextHp);
    onConsumeItem(item);
    audio.sfx?.attendanceUp();
    setLog(`Used ${info.label}! Resolve restored to ${nextHp}!`);
    enemyTurn(nextHp);
  };

  const hpBarColor = (pct: number) => (pct > 50 ? '#10B981' : pct > 25 ? '#F59E0B' : '#EF4444');
  const enemyPct = Math.round((enemyHp / def.opponentHp) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 md:p-6">
      <div className="w-full max-w-4xl rounded-3xl overflow-hidden border-[4px] border-[#241711] shadow-2xl bg-[#FFFBF2]">
        {/* Battle Arena Top */}
        <div
          className="relative h-64 md:h-72 p-4 md:p-6 flex flex-col justify-between overflow-hidden"
          style={{ background: def.bgGradient }}
        >
          <div className="flex items-start justify-between gap-4">
            {/* Opponent Status Box */}
            <div className="w-60 md:w-72 rounded-2xl bg-[#FFFBF2] border-[3px] border-[#241711] shadow-toy-sm p-3">
              <div className="flex items-center justify-between">
                <span className="font-display text-sm md:text-base font-bold text-[#241711]">
                  {oppInfo.name}
                </span>
                <span className="text-[10px] font-extrabold font-mono-num text-slate-600">
                  {enemyHp}/{def.opponentHp}
                </span>
              </div>
              <div className="mt-1.5 h-3 rounded-full bg-slate-200 border border-[#241711] overflow-hidden">
                <div
                  className="h-full transition-all duration-300"
                  style={{ width: `${enemyPct}%`, backgroundColor: hpBarColor(enemyPct) }}
                />
              </div>
              <div className="mt-1 text-[10px] font-bold text-[#6F4E37]">{def.title}</div>
            </div>

            {/* Opponent Portrait Platform */}
            <div ref={oppRef} className="relative flex flex-col items-center">
              <div className="h-24 w-24 md:h-28 md:w-28 rounded-full border-[4px] border-[#241711] bg-[#FFF8EB] shadow-xl overflow-hidden">
                <img src={oppInfo.portrait} alt={oppInfo.name} className="w-full h-full object-cover" />
              </div>
              <div className="mt-1 h-4 w-28 rounded-full bg-black/25 blur-[2px]" />
            </div>
          </div>

          {/* Player Row */}
          <div className="flex items-end justify-between gap-4">
            <div ref={playerRef} className="relative flex flex-col items-center">
              <div className="h-20 w-20 md:h-24 md:w-24 rounded-full border-[4px] border-[#241711] bg-[#FFF8EB] shadow-xl overflow-hidden">
                <img src={rohanInfo.portrait} alt="Rohan" className="w-full h-full object-cover" />
              </div>
              <div className="mt-1 h-3.5 w-24 rounded-full bg-black/25 blur-[2px]" />
            </div>

            <div className="w-60 md:w-72 rounded-2xl bg-[#FFFBF2] border-[3px] border-[#241711] shadow-toy-sm p-3">
              <div className="flex items-center justify-between">
                <span className="font-display text-sm md:text-base font-bold text-[#241711]">
                  Rohan · Resolve
                </span>
                <span className="text-[11px] font-extrabold font-mono-num text-emerald-700">
                  {playerHp}/100
                </span>
              </div>
              <div className="mt-1.5 h-3 rounded-full bg-slate-200 border border-[#241711] overflow-hidden">
                <div
                  className="h-full transition-all duration-300"
                  style={{ width: `${playerHp}%`, backgroundColor: hpBarColor(playerHp) }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Classic Emerald Bottom Split Bar */}
        <div className="grid grid-cols-1 md:grid-cols-12 border-t-[4px] border-[#241711] bg-[#FFFBF2]">
          {/* Announcer */}
          <div className="md:col-span-5 p-4 flex flex-col justify-center border-b-[3px] md:border-b-0 md:border-r-[3px] border-[#241711]">
            <p className="font-display text-[15px] font-semibold text-[#1F2937] leading-snug">
              {outcome === 'WIN'
                ? `VICTORY! You stood your ground! (+₹${def.rewardFee.toLocaleString('en-IN')})`
                : outcome === 'LOSE'
                  ? def.loseLine
                  : log}
            </p>
          </div>

          {/* Commands */}
          <div className="md:col-span-7 p-3 bg-[#F5ECD7]">
            {outcome === 'WIN' ? (
              <button
                onClick={() => onFinish(true, flagEarned)}
                className="w-full h-full min-h-[72px] rounded-2xl bg-emerald-500 hover:bg-emerald-400 border-[3px] border-[#241711] font-display text-lg font-bold text-white shadow-toy-sm cursor-pointer"
              >
                CONTINUE STORY →
              </button>
            ) : outcome === 'LOSE' ? (
              <div className="grid grid-cols-2 gap-2.5 h-full">
                <button
                  onClick={() => {
                    setPlayerHp(100);
                    setEnemyHp(def.opponentHp);
                    setOutcome('NONE');
                    setLog(def.introLine);
                  }}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-300 border-[3px] border-[#241711] font-display text-sm font-bold text-[#241711] cursor-pointer py-3"
                >
                  <RotateCcw className="w-4 h-4" /> Retry Showdown
                </button>
                <button
                  onClick={() => onFinish(false, flagEarned)}
                  className="rounded-2xl bg-slate-200 hover:bg-slate-300 border-[3px] border-[#241711] font-display text-sm font-bold text-[#241711] cursor-pointer py-3"
                >
                  Accept Outcome
                </button>
              </div>
            ) : (
              <div>
                <div className="flex gap-2 mb-2">
                  <button
                    onClick={() => setMenu('FIGHT')}
                    className={`flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-extrabold border-2 border-[#241711] cursor-pointer ${
                      menu === 'FIGHT' ? 'bg-[#241711] text-white' : 'bg-white text-[#241711]'
                    }`}
                  >
                    <Swords className="w-3.5 h-3.5" /> MOVES
                  </button>
                  <button
                    onClick={() => setMenu('BAG')}
                    className={`flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-extrabold border-2 border-[#241711] cursor-pointer ${
                      menu === 'BAG' ? 'bg-[#241711] text-white' : 'bg-white text-[#241711]'
                    }`}
                  >
                    <Backpack className="w-3.5 h-3.5" /> BAG
                  </button>
                </div>

                {menu === 'FIGHT' ? (
                  <div className="grid grid-cols-2 gap-2">
                    {moves.map((m) => (
                      <button
                        key={m.id}
                        disabled={busy}
                        onClick={() => useMove(m)}
                        className="rounded-xl bg-white hover:bg-amber-50 disabled:opacity-50 border-[2.5px] border-[#241711] p-2.5 text-left transition active:translate-y-0.5 cursor-pointer"
                      >
                        <div className="font-display text-xs md:text-sm font-bold text-[#241711] leading-tight">
                          {m.name}
                        </div>
                        <div className="text-[9.5px] font-extrabold text-[#6F4E37] mt-0.5">
                          {m.kind} · PWR {m.power}
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(['cutting_chai', 'hot_samosa', 'papas_blessing'] as InventoryItem[]).map((key) => {
                      const count = items[key] ?? 0;
                      const info = ITEM_INFO[key];
                      return (
                        <button
                          key={key}
                          disabled={busy || count <= 0}
                          onClick={() => useItem(key)}
                          className="rounded-xl bg-white hover:bg-emerald-50 disabled:opacity-40 border-[2.5px] border-[#241711] p-2.5 text-left cursor-pointer"
                        >
                          <div className="font-display text-xs font-bold" style={{ color: info.color }}>
                            {info.label}
                          </div>
                          <div className="text-[10px] font-mono-num font-bold text-slate-600">
                            Qty: {count}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
