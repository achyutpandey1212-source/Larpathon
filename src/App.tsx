import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StoryPrefetcher } from './ai/prefetcher.ts';
import { DialogueBox } from './components/DialogueBox.tsx';
import { EndingModal } from './components/EndingModal.tsx';
import { FlowchartModal } from './components/FlowchartModal.tsx';
import { HustleMiniModal } from './components/HustleMiniModal.tsx';
import { RpgHud } from './components/RpgHud.tsx';
import { ShowdownModal } from './components/ShowdownModal.tsx';
import { TitleOverlay } from './components/TitleOverlay.tsx';
import { RpgEngine } from './rpg/RpgEngine.ts';
import type { DialogueChoice, Direction, InventoryItem, RpgHudSnapshot, StoryFlags } from './rpg/types.ts';
import { loadProgress } from './storage/progress.ts';

const INITIAL_HUD: RpgHudSnapshot = {
  mode: 'TITLE',
  chapter: 0,
  chapterTitle: 'Prologue · Thirty Days',
  day: 1,
  mapId: 'ROOM_304',
  mapName: 'Room 304',
  questStep: 0,
  questText: '',
  feeFund: 100,
  feeGoal: 48000,
  attendance: 82,
  priyaBond: 20,
  chotuTrust: 40,
  cluesCount: 0,
  items: { cutting_chai: 2, hot_samosa: 1, papas_blessing: 0 },
  flags: {
    fixedPriyaFree: false,
    teamedWithPriya: false,
    savedBunty: false,
    lateNightLabRomance: false,
    shuklaRespect: false,
    honestViva: false,
    cluesFound: [],
    forgaveChotu: false,
    toldPapaTruth: false,
    priyaCofounder: false,
    redeemedKabir: false,
    kettleConfiscated: false,
    kettleReturned: false,
  },
  choiceHistory: [],
  activeDialogue: null,
  activeShowdown: null,
  activeHustle: null,
  endingId: null,
  endingVerdict: null,
  endingSource: 'fallback',
  muted: false,
  voiceEnabled: true,
  toast: null,
  interactPrompt: null,
  aiNote: null,
};

export function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<RpgEngine | null>(null);
  const prefetcherRef = useRef<StoryPrefetcher>(new StoryPrefetcher());

  const [hud, setHud] = useState<RpgHudSnapshot>(INITIAL_HUD);
  const [flowchartOpen, setFlowchartOpen] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new RpgEngine(canvas, prefetcherRef.current, (snap) => setHud(snap));
    engineRef.current = engine;
    engine.start();

    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect) engine.resize(rect.width, rect.height);
    });
    ro.observe(canvas);
    return () => {
      ro.disconnect();
      engine.stop();
      engineRef.current = null;
    };
  }, []);

  const progress = useMemo(
    () => loadProgress(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hud.mode, flowchartOpen]
  );

  const handleStartChapter = useCallback((id: string) => {
    setFlowchartOpen(false);
    engineRef.current?.startChapter(id);
  }, []);

  const handleChoose = useCallback((c: DialogueChoice) => engineRef.current?.pickDialogueChoice(c), []);
  const handleFinishDialogue = useCallback(() => engineRef.current?.finishDialogue(), []);
  const handleShowdownDone = useCallback((won: boolean, flag?: keyof StoryFlags) => engineRef.current?.completeShowdown(won, flag), []);
  const handleConsumeItem = useCallback((item: InventoryItem) => engineRef.current?.consumeItem(item), []);
  const handleHustleDone = useCallback((earned: number) => engineRef.current?.completeHustle(earned), []);
  const handleDpad = useCallback((d: Direction | null) => engineRef.current?.setDpad(d), []);
  const handleInteract = useCallback(() => engineRef.current?.tryInteract(), []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#140F17]">
      <canvas ref={canvasRef} className="block h-full w-full" />

      {hud.mode === 'TITLE' && (
        <TitleOverlay
          unlockedCount={progress.unlockedEndings.length}
          bestFeeFund={progress.bestFeeFund}
          muted={hud.muted}
          onStartChapter={handleStartChapter}
          onOpenFlowchart={() => setFlowchartOpen(true)}
          onToggleMute={() => engineRef.current?.toggleMute()}
        />
      )}

      {hud.mode !== 'TITLE' && hud.mode !== 'ENDING' && (
        <RpgHud
          snap={hud}
          onOpenFlowchart={() => setFlowchartOpen(true)}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onToggleVoice={() => engineRef.current?.toggleVoice()}
          onJumpChapter={handleStartChapter}
          onDpad={handleDpad}
          onInteract={handleInteract}
        />
      )}

      {hud.mode === 'DIALOGUE' && hud.activeDialogue && (
        <DialogueBox seq={hud.activeDialogue} onFinish={handleFinishDialogue} onChoose={handleChoose} />
      )}

      {hud.mode === 'SHOWDOWN' && hud.activeShowdown && (
        <ShowdownModal
          def={hud.activeShowdown}
          flags={hud.flags}
          items={hud.items}
          onConsumeItem={handleConsumeItem}
          onFinish={handleShowdownDone}
        />
      )}

      {hud.mode === 'HUSTLE' && hud.activeHustle && (
        <HustleMiniModal
          label={hud.activeHustle.label}
          rewardScale={hud.activeHustle.rewardScale}
          onComplete={handleHustleDone}
        />
      )}

      {hud.mode === 'SHOP' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#FFFBF2] border-[4px] border-[#241711] shadow-toy p-5 text-center">
            <h2 className="font-display text-xl font-bold text-[#241711]">Ramesh Uncle’s Night Canteen</h2>
            <p className="text-xs font-bold text-[#6F4E37] mb-4">Restores Resolve during confrontations. (Fee Fund: ₹{hud.feeFund.toLocaleString('en-IN')})</p>
            <div className="flex flex-col gap-2.5">
              <button
                onClick={() => engineRef.current?.buyItem('cutting_chai')}
                className="rounded-xl bg-amber-100 hover:bg-amber-200 border-[2.5px] border-[#241711] py-2.5 px-4 font-display font-bold text-sm text-[#241711] cursor-pointer"
              >
                ☕ Cutting Chai (+35 Resolve) — ₹150 (Owned: {hud.items.cutting_chai})
              </button>
              <button
                onClick={() => engineRef.current?.buyItem('hot_samosa')}
                className="rounded-xl bg-orange-100 hover:bg-orange-200 border-[2.5px] border-[#241711] py-2.5 px-4 font-display font-bold text-sm text-[#241711] cursor-pointer"
              >
                🥟 Hot Samosa (+55 Resolve) — ₹300 (Owned: {hud.items.hot_samosa})
              </button>
              <button
                onClick={() => engineRef.current?.closeShop()}
                className="mt-2 rounded-xl bg-emerald-500 border-[2.5px] border-[#241711] py-2 font-display font-bold text-white cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {hud.mode === 'ENDING' && hud.endingId && hud.endingVerdict && !flowchartOpen && (
        <EndingModal
          endingId={hud.endingId}
          verdict={hud.endingVerdict}
          source={hud.endingSource}
          feeFund={hud.feeFund}
          attendance={hud.attendance}
          priyaBond={hud.priyaBond}
          onOpenFlowchart={() => setFlowchartOpen(true)}
          onPlayAgain={() => handleStartChapter('PRO')}
        />
      )}

      {flowchartOpen && (
        <FlowchartModal
          currentHistory={hud.choiceHistory}
          currentEnding={hud.endingId}
          onClose={() => setFlowchartOpen(false)}
        />
      )}
    </div>
  );
}
export default App;
