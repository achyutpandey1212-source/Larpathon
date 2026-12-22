import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StoryPrefetcher } from './ai/prefetcher.ts';
import type { EndingVerdict } from './ai/schema.ts';
import { audio } from './audio/AudioManager.ts';
import { DilemmaModal } from './components/DilemmaModal.tsx';
import { EndingModal } from './components/EndingModal.tsx';
import { FlowchartModal } from './components/FlowchartModal.tsx';
import { HudBar } from './components/HudBar.tsx';
import { TitleOverlay } from './components/TitleOverlay.tsx';
import { GameEngine } from './engine/GameEngine.ts';
import type { HudSnapshot } from './engine/types.ts';
import { loadProgress } from './storage/progress.ts';

const INITIAL_HUD: HudSnapshot = {
  phase: 'TITLE',
  cash: 100,
  totalEarned: 100,
  act: 1,
  actTitle: 'Ch 1 · The 2 AM Kettle',
  actGoal: 580,
  objectiveText: 'Step 1: Cook Maggi at Kettle & Serve (0/3)',
  attendance: 84,
  attendanceActive: false,
  priyaBond: 18,
  carryCount: 0,
  carryCap: 5,
  chotuHired: false,
  xeroxUnlocked: false,
  codingUnlocked: false,
  activePerks: [],
  chaiShieldCharges: 0,
  attendanceShieldSec: 0,
  wardenWarningSec: 0,
  wardenBanner: '',
  climaxSecLeft: 0,
  muted: false,
  voiceEnabled: true,
  aiLiveCount: 0,
  ordersServed: 0,
  raidsDodged: 0,
  pendingCrossroad: null,
  choiceHistory: [],
  endingSummary: null,
  toast: null,
};

export function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const prefetcherRef = useRef<StoryPrefetcher>(new StoryPrefetcher());

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [flowchartOpen, setFlowchartOpen] = useState(false);
  const [endingResult, setEndingResult] = useState<{ verdict: EndingVerdict; source: 'gemini' | 'fallback' } | null>(null);
  const lastEndingKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new GameEngine(canvas, prefetcherRef.current, (snap) => {
      setHud(snap);
    });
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

  // Synchronously consume prefetched Dad's WhatsApp verdict when Ending fires (0ms lag!)
  useEffect(() => {
    if (hud.phase === 'ENDING' && hud.endingSummary) {
      const key = `${hud.endingSummary.endingId}:${hud.endingSummary.netWorth}:${hud.endingSummary.ordersServed}`;
      if (lastEndingKeyRef.current !== key) {
        lastEndingKeyRef.current = key;
        const consumed = prefetcherRef.current.consumeEnding(hud.endingSummary.endingId);
        setEndingResult(consumed);
        audio.speak('DAD', consumed.verdict.dadMessage, 'high');
      }
    } else if (hud.phase !== 'ENDING') {
      lastEndingKeyRef.current = null;
      setEndingResult(null);
    }
  }, [hud.phase, hud.endingSummary]);

  const handleStart = useCallback(() => {
    setFlowchartOpen(false);
    setEndingResult(null);
    engineRef.current?.startNewRun();
  }, []);

  const handleChoose = useCallback((side: 'A' | 'B') => {
    engineRef.current?.applyCrossroadChoice(side);
  }, []);

  const handleOpenFlowchart = useCallback(() => {
    setFlowchartOpen(true);
    if (hud.phase === 'PLAYING' || hud.phase === 'CLIMAX') {
      engineRef.current?.setPaused(true);
    }
  }, [hud.phase]);

  const handleCloseFlowchart = useCallback(() => {
    setFlowchartOpen(false);
    if ((hud.phase === 'PLAYING' || hud.phase === 'CLIMAX') && !hud.pendingCrossroad) {
      engineRef.current?.setPaused(false);
    }
  }, [hud.phase, hud.pendingCrossroad]);

  const handleToggleMute = useCallback(() => {
    engineRef.current?.toggleMute();
  }, []);

  const handleToggleVoice = useCallback(() => {
    engineRef.current?.toggleVoice();
  }, []);

  const progress = useMemo(
    () => loadProgress(),
    // Re-read whenever an ending finishes or flowchart opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hud.phase, flowchartOpen]
  );

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#261A12]">
      {/* Fullscreen 60 FPS HTML5 Canvas */}
      <canvas ref={canvasRef} className="block h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Title Screen */}
      {hud.phase === 'TITLE' && (
        <TitleOverlay
          unlockedCount={progress.unlockedEndings.length}
          bestNetWorth={progress.bestNetWorth}
          muted={hud.muted}
          onStart={handleStart}
          onOpenFlowchart={handleOpenFlowchart}
          onToggleMute={handleToggleMute}
        />
      )}

      {/* Minimal Live HUD */}
      {(hud.phase === 'PLAYING' || hud.phase === 'CLIMAX') && (
        <HudBar
          snap={hud}
          onOpenFlowchart={handleOpenFlowchart}
          onToggleMute={handleToggleMute}
          onToggleVoice={handleToggleVoice}
        />
      )}

      {/* 0ms-Lag AI Crossroad Dilemma Card */}
      {hud.pendingCrossroad && (
        <DilemmaModal pending={hud.pendingCrossroad} onChoose={handleChoose} />
      )}

      {/* Papa Ji WhatsApp Ending Card */}
      {hud.phase === 'ENDING' && hud.endingSummary && endingResult && !flowchartOpen && (
        <EndingModal
          summary={hud.endingSummary}
          verdict={endingResult.verdict}
          source={endingResult.source}
          onOpenFlowchart={handleOpenFlowchart}
          onPlayAgain={handleStart}
        />
      )}

      {/* Interactive Story Flowchart ("YOUR TIMELINE") */}
      {flowchartOpen && (
        <FlowchartModal
          currentHistory={hud.choiceHistory}
          currentEnding={hud.endingSummary?.endingId ?? null}
          onClose={handleCloseFlowchart}
        />
      )}
    </div>
  );
}
export default App;
