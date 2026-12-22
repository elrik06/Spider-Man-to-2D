import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronRight,
  Coins,
  Gamepad2,
  Map,
  Play,
  RotateCcw,
  ShoppingBag,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ControlsModal } from './components/ControlsModal';
import { Hud } from './components/Hud';
import { LevelSelect } from './components/LevelSelect';
import { MerchantModal } from './components/MerchantModal';
import { StoryOverlay } from './components/StoryOverlay';
import { audioEngine } from './game/audio';
import { GameEngine, type TouchInputState } from './game/engine';
import { gamepadManager } from './game/gamepad';
import { TITLE_ART_URL } from './game/renderer';
import {
  equipMount,
  equipSuit,
  loadSave,
  persistSave,
  purchaseMount,
  purchaseSuit,
  recordLevelCompletion,
} from './game/storage';
import { getMount } from './game/mounts';
import { getSuit } from './game/suits';
import type {
  GamePhase,
  GamepadStatus,
  HudSnapshot,
  LevelSummary,
  MountId,
  SaveData,
  SuitId,
} from './game/types';

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('TITLE');
  const [save, setSave] = useState<SaveData>(() => {
    const loaded = loadSave();
    audioEngine.setMuted(loaded.muted);
    return loaded;
  });
  const [currentLevelId, setCurrentLevelId] = useState(1);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [summary, setSummary] = useState<LevelSummary | null>(null);
  const [showControls, setShowControls] = useState(false);
  const [showMerchant, setShowMerchant] = useState(false);
  const [merchantNav, setMerchantNav] = useState<{ dirX: -1 | 0 | 1; dirY: -1 | 0 | 1; tick: number }>({
    dirX: 0,
    dirY: 0,
    tick: 0,
  });
  const [merchantConfirmTick, setMerchantConfirmTick] = useState(0);
  const [gamepad, setGamepad] = useState<GamepadStatus>(() => gamepadManager.getCurrentStatus());
  const [storyAdvanceTick, setStoryAdvanceTick] = useState(0);
  const [storySkipTick, setStorySkipTick] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  // Subscribe to live gamepad connect/disconnect/button updates
  useEffect(() => {
    return gamepadManager.onStatusChange(setGamepad);
  }, []);

  // Poll gamepad when NOT actively playing so menus & tester stay live
  useEffect(() => {
    if (phase === 'PLAYING') return;
    let raf = 0;
    const poll = () => {
      const sample = gamepadManager.sample();
      if (showMerchant) {
        if (sample.backPressed || sample.pausePressed) {
          setShowMerchant(false);
        } else {
          if (sample.navX !== 0 || sample.navY !== 0) {
            setMerchantNav((n) => ({ dirX: sample.navX, dirY: sample.navY, tick: n.tick + 1 }));
          }
          if (sample.confirmPressed) {
            setMerchantConfirmTick((t) => t + 1);
          }
        }
      } else if (showControls) {
        if (sample.backPressed || sample.pausePressed) {
          setShowControls(false);
        }
      } else if (phase === 'TITLE' && sample.confirmPressed) {
        audioEngine.unlock();
        audioEngine.playUiSelect();
        setPhase(save.unlockedLevel > 1 ? 'LEVEL_SELECT' : 'INTRO');
      } else if (phase === 'LEVEL_SELECT' && sample.backPressed) {
        setPhase('TITLE');
      } else if (
        phase === 'INTRO' ||
        phase === 'BIOME_TRANSITION' ||
        phase === 'BIOME_TRANSITION_2' ||
        phase === 'BIOME_TRANSITION_3' ||
        phase === 'VICTORY_ENDING'
      ) {
        if (sample.confirmPressed) setStoryAdvanceTick((t) => t + 1);
        else if (sample.backPressed) setStorySkipTick((t) => t + 1);
      } else if (phase === 'PAUSED') {
        if (sample.confirmPressed) {
          setPhase('PLAYING');
        }
      } else if (phase === 'GAME_OVER' && sample.confirmPressed) {
        startLevel(currentLevelId);
      } else if (phase === 'LEVEL_COMPLETE' && sample.confirmPressed && summary) {
        handleNextAfterComplete();
      }
      raf = window.requestAnimationFrame(poll);
    };
    raf = window.requestAnimationFrame(poll);
    return () => window.cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, showControls, showMerchant, currentLevelId, summary, save.unlockedLevel]);

  // Mount / destroy GameEngine whenever entering or leaving a live level
  const isCanvasActive =
    phase === 'PLAYING' ||
    phase === 'PAUSED' ||
    phase === 'LEVEL_COMPLETE' ||
    phase === 'GAME_OVER';

  useEffect(() => {
    if (!isCanvasActive || !canvasRef.current) {
      if (engineRef.current) {
        engineRef.current.destroy();
        engineRef.current = null;
      }
      return;
    }

    if (!engineRef.current) {
      const engine = new GameEngine(
        canvasRef.current,
        currentLevelId,
        save.equippedSuit,
        save.equippedMount,
        {
          onHudUpdate: (snap) => setHud(snap),
          onLevelComplete: (res) => {
            setSummary(res);
            setSave((prev) =>
              recordLevelCompletion(
                prev,
                res.levelId,
                res.score,
                res.time,
                res.stars,
                res.tokensFound,
                res.totalTokens
              )
            );
            if (res.levelId === 40) {
              setPhase('VICTORY_ENDING');
            } else {
              setPhase('LEVEL_COMPLETE');
            }
          },
          onPlayerDefeated: () => {
            setPhase('GAME_OVER');
          },
          onPauseToggle: () => {
            setPhase((prev) => (prev === 'PLAYING' ? 'PAUSED' : prev === 'PAUSED' ? 'PLAYING' : prev));
          },
        }
      );
      engineRef.current = engine;
      engine.start();
    }
  }, [isCanvasActive, currentLevelId]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setPaused(phase !== 'PLAYING');
    }
  }, [phase]);

  useEffect(() => {
    if (!isCanvasActive) {
      audioEngine.stopMusic();
    }
  }, [isCanvasActive]);

  useEffect(() => {
    return () => {
      engineRef.current?.destroy();
      audioEngine.stopMusic();
    };
  }, []);

  const startLevel = useCallback((id: number) => {
    audioEngine.unlock();
    audioEngine.playUiSelect();
    setCurrentLevelId(id);
    setSummary(null);
    setHud(null);
    setShowControls(false);
    setShowMerchant(false);
    if (engineRef.current) {
      engineRef.current.setSuit(save.equippedSuit);
      engineRef.current.setMount(save.equippedMount);
      engineRef.current.loadLevel(id);
    }
    setPhase('PLAYING');
  }, [save.equippedSuit, save.equippedMount]);

  const handleBuyOrEquipSuit = useCallback((suitId: SuitId) => {
    audioEngine.unlock();
    setSave((prev) => {
      const owned = prev.unlockedSuits.includes(suitId);
      const next = owned ? equipSuit(prev, suitId) : purchaseSuit(prev, suitId);
      if (next !== prev) {
        audioEngine.playPickup(owned ? 'web' : 'health');
        engineRef.current?.setSuit(suitId);
      }
      return next;
    });
  }, []);

  const handleBuyOrEquipMount = useCallback((mountId: MountId) => {
    audioEngine.unlock();
    setSave((prev) => {
      const owned = mountId === 'none' || prev.unlockedMounts.includes(mountId);
      const next = owned ? equipMount(prev, mountId) : purchaseMount(prev, mountId);
      if (next !== prev) {
        audioEngine.playPickup(owned ? 'web' : 'health');
        engineRef.current?.setMount(mountId);
      }
      return next;
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    setSave((prev) => {
      const muted = !prev.muted;
      audioEngine.setMuted(muted);
      const next = { ...prev, muted };
      persistSave(next);
      return next;
    });
  }, []);

  const handleToggleUnlockAll = useCallback(() => {
    setSave((prev) => {
      const next = { ...prev, unlockAll: !prev.unlockAll };
      persistSave(next);
      return next;
    });
  }, []);

  const handleTouchChange = useCallback((patch: Partial<TouchInputState>) => {
    if (engineRef.current) {
      Object.assign(engineRef.current.touch, patch);
    }
  }, []);

  const handleNextAfterComplete = useCallback(() => {
    if (!summary) return;
    if (summary.levelId === 10) {
      setPhase('BIOME_TRANSITION');
    } else if (summary.levelId === 20) {
      setPhase('BIOME_TRANSITION_2');
    } else if (summary.levelId === 30) {
      setPhase('BIOME_TRANSITION_3');
    } else if (summary.levelId >= 40) {
      setPhase('VICTORY_ENDING');
    } else {
      startLevel(summary.levelId + 1);
    }
  }, [summary, startLevel]);

  const totalStars = Object.values(save.records).reduce((a, r) => a + r.stars, 0);

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950 text-white">
      {/* Live Game Canvas */}
      {isCanvasActive && (
        <div className="absolute inset-0">
          <canvas ref={canvasRef} className="block w-full h-full" />
        </div>
      )}

      {/* Active Gameplay HUD */}
      {phase === 'PLAYING' && hud && (
        <Hud
          hud={hud}
          muted={save.muted}
          onToggleMute={handleToggleMute}
          onPause={() => setPhase('PAUSED')}
          onTouchChange={handleTouchChange}
        />
      )}

      {/* Title Screen */}
      {phase === 'TITLE' && (
        <div className="relative w-full h-full overflow-hidden">
          <img
            src={TITLE_ART_URL}
            alt="Spider-Man se balançant au crépuscule au-dessus de la ville"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-right"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/75 to-transparent" />
          <div className="absolute inset-0 halftone-overlay pointer-events-none" />

          {/* Minimal Top Utilities */}
          <div className="relative z-10 flex items-center justify-end gap-3 p-5 sm:p-7">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-amber-300 bg-slate-950/65 border border-amber-400/25 rounded-lg px-3 py-2 tabular-nums">
              <Coins className="w-4 h-4" />
              <span>{save.pointsBalance.toLocaleString('fr-FR')} jetons</span>
            </div>
            {gamepad.connected && (
              <div className="inline-flex items-center gap-2 text-xs text-emerald-300 bg-slate-950/65 border border-emerald-400/25 rounded-lg px-3 py-2">
                <Gamepad2 className="w-4 h-4" />
                <span>{gamepad.name}</span>
              </div>
            )}
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={save.muted ? 'Activer le son' : 'Couper le son'}
              className="w-10 h-10 flex items-center justify-center rounded-lg bg-slate-950/65 hover:bg-slate-800 border border-white/15 text-slate-200 transition-colors cursor-pointer"
            >
              {save.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          {/* Focal Hero Content */}
          <main className="relative z-10 flex flex-col justify-center h-[calc(100%-88px)] px-6 sm:px-14 lg:px-20 max-w-3xl pb-12">
            <div className="flex flex-wrap items-center gap-2 text-sm text-amber-300 font-medium mb-3">
              <span>40 niveaux</span>
              <span aria-hidden="true">·</span>
              <span>4 biomes</span>
              <span aria-hidden="true">·</span>
              <span>4 boss</span>
              <span aria-hidden="true">·</span>
              <span>2 montures</span>
              <span aria-hidden="true">·</span>
              <span>Manette compatible</span>
            </div>

            <h1 className="font-display text-6xl sm:text-7xl lg:text-8xl font-extrabold italic tracking-tight text-white comic-text-shadow leading-[0.94]">
              Spider-Man
              <span className="block text-rose-500 not-italic text-4xl sm:text-5xl lg:text-6xl mt-1">
                Ombres de la Métropole
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
              Traverse la ville, la jungle urbaine de nuit, la métropole enneigée et le désert brûlant.
              Affronte 4 boss épiques et débloque de puissantes tenues et montures au marché.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  audioEngine.unlock();
                  audioEngine.playUiSelect();
                  if (save.unlockedLevel > 1) {
                    startLevel(save.unlockedLevel);
                  } else {
                    setPhase('INTRO');
                  }
                }}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-rose-600 hover:bg-rose-500 text-white text-base font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer comic-shadow"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>
                  {save.unlockedLevel > 1
                    ? `Continuer (Niveau ${save.unlockedLevel})`
                    : 'Commencer l’aventure'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioEngine.unlock();
                  audioEngine.playUiSelect();
                  setPhase('LEVEL_SELECT');
                }}
                className="inline-flex items-center gap-2 px-5 py-3.5 bg-slate-900/80 hover:bg-slate-800 border border-white/15 text-slate-100 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Map className="w-4 h-4" />
                <span>40 Niveaux</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioEngine.unlock();
                  audioEngine.playUiSelect();
                  setShowMerchant(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-3.5 bg-amber-500/90 hover:bg-amber-400 text-slate-950 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Marché</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioEngine.unlock();
                  audioEngine.playUiSelect();
                  setShowControls(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-3.5 bg-slate-900/80 hover:bg-slate-800 border border-white/15 text-slate-100 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Gamepad2 className="w-4 h-4" />
                <span>Manette</span>
              </button>
            </div>

            {save.totalScore > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-slate-300 tabular-nums">
                <span>Tenue : {getSuit(save.equippedSuit).name}</span>
                {getMount(save.equippedMount) && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Monture : {getMount(save.equippedMount)!.name}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>Étoiles : {totalStars}/120</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setPhase('INTRO')}
                  className="underline hover:text-white cursor-pointer"
                >
                  Revoir l’intro
                </button>
              </div>
            )}
          </main>
        </div>
      )}

      {/* Story Cutscenes: Intro / Biome Transition / Grand Ending */}
      {phase === 'INTRO' && (
        <StoryOverlay
          mode="intro"
          advanceTick={storyAdvanceTick}
          skipTick={storySkipTick}
          onFinish={() => startLevel(1)}
        />
      )}

      {phase === 'BIOME_TRANSITION' && (
        <StoryOverlay
          mode="biome_transition"
          advanceTick={storyAdvanceTick}
          skipTick={storySkipTick}
          onFinish={() => startLevel(11)}
        />
      )}

      {phase === 'BIOME_TRANSITION_2' && (
        <StoryOverlay
          mode="biome_transition_2"
          advanceTick={storyAdvanceTick}
          skipTick={storySkipTick}
          onFinish={() => startLevel(21)}
        />
      )}

      {phase === 'BIOME_TRANSITION_3' && (
        <StoryOverlay
          mode="biome_transition_3"
          advanceTick={storyAdvanceTick}
          skipTick={storySkipTick}
          onFinish={() => startLevel(31)}
        />
      )}

      {phase === 'VICTORY_ENDING' && (
        <StoryOverlay
          mode="ending"
          finalSummary={summary}
          totalScore={save.totalScore}
          totalStars={totalStars}
          advanceTick={storyAdvanceTick}
          skipTick={storySkipTick}
          onFinish={() => startLevel(1)}
          onLevelSelect={() => setPhase('LEVEL_SELECT')}
        />
      )}

      {/* 20-Level Campaign Map */}
      {phase === 'LEVEL_SELECT' && (
        <LevelSelect
          save={save}
          onSelectLevel={startLevel}
          onToggleUnlockAll={handleToggleUnlockAll}
          onBack={() => setPhase('TITLE')}
        />
      )}

      {/* Pause Modal */}
      {phase === 'PAUSED' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-slate-900 border border-white/15 rounded-xl p-6 comic-shadow space-y-5">
            <div className="text-center">
              <div className="text-xs text-slate-400">
                Niveau {currentLevelId} ·{' '}
                {currentLevelId <= 10
                  ? 'La Ville'
                  : currentLevelId <= 20
                  ? 'Jungle de Nuit'
                  : currentLevelId <= 30
                  ? 'La Neige'
                  : 'Le Désert'}
              </div>
              <h2 className="font-display text-4xl font-bold text-white tracking-wide mt-1">
                Pause
              </h2>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setPhase('PLAYING')}
                className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Reprendre
              </button>
              <button
                type="button"
                onClick={() => startLevel(currentLevelId)}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                Recommencer le niveau
              </button>
              <button
                type="button"
                onClick={() => setShowMerchant(true)}
                className="w-full py-2.5 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 text-amber-200 text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                Marché ({save.pointsBalance.toLocaleString('fr-FR')} jetons)
              </button>
              <button
                type="button"
                onClick={() => setShowControls(true)}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                Commandes & Manette
              </button>
              <button
                type="button"
                onClick={() => setPhase('LEVEL_SELECT')}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                Carte des niveaux
              </button>
              <button
                type="button"
                onClick={() => setPhase('TITLE')}
                className="w-full py-2 text-slate-400 hover:text-white text-sm transition-colors cursor-pointer"
              >
                Menu principal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Level Complete Modal */}
      {phase === 'LEVEL_COMPLETE' && summary && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-slate-900 border border-white/15 rounded-xl p-7 comic-shadow text-center space-y-5">
            <div>
              <div className="text-xs text-amber-300 font-medium">
                {summary.isBoss ? 'Boss vaincu' : `Niveau ${summary.levelId} terminé`}
              </div>
              <h2 className="font-display text-4xl font-bold text-white tracking-wide mt-1">
                {summary.levelName}
              </h2>
            </div>

            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-9 h-9 ${
                    s <= summary.stars
                      ? 'fill-amber-300 text-amber-300 drop-shadow'
                      : 'text-slate-700'
                  }`}
                />
              ))}
            </div>

            <div className="grid grid-cols-3 gap-3 py-3 border-y border-white/10 text-sm tabular-nums">
              <div>
                <div className="text-xs text-slate-400">Score</div>
                <div className="font-mono font-bold text-white mt-0.5">
                  {summary.score.toLocaleString('fr-FR')}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400">Temps</div>
                <div className="font-mono font-bold text-white mt-0.5">
                  {formatTime(summary.time)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400">Jetons</div>
                <div className="font-mono font-bold text-white mt-0.5">
                  {summary.tokensFound}/{summary.totalTokens}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setShowMerchant(true)}
                className="w-full inline-flex items-center justify-center gap-2 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold rounded-lg transition-colors cursor-pointer tabular-nums"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Marché · {save.pointsBalance.toLocaleString('fr-FR')} jetons</span>
              </button>
              <button
                type="button"
                onClick={handleNextAfterComplete}
                className="w-full inline-flex items-center justify-center gap-2 py-3 bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                <span>
                  {summary.levelId === 10
                    ? 'Découvrir la Jungle de Nuit'
                    : summary.levelId === 20
                    ? 'Découvrir la Métropole Enneigée'
                    : summary.levelId === 30
                    ? 'Découvrir le Désert Brûlant'
                    : `Niveau ${summary.levelId + 1}`}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => startLevel(summary.levelId)}
                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium rounded-lg transition-colors cursor-pointer"
                >
                  Rejouer
                </button>
                <button
                  type="button"
                  onClick={() => setPhase('LEVEL_SELECT')}
                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium rounded-lg transition-colors cursor-pointer"
                >
                  Niveaux
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Modal */}
      {phase === 'GAME_OVER' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-slate-900 border border-rose-500/30 rounded-xl p-7 comic-shadow text-center space-y-5">
            <div>
              <div className="text-xs text-rose-400 font-medium">Niveau {currentLevelId}</div>
              <h2 className="font-display text-4xl font-bold text-white tracking-wide mt-1">
                Spider-Man est tombé
              </h2>
              <p className="text-sm text-slate-400 mt-2">
                Retente ta chance et enchaîne les toiles pour vaincre tes ennemis.
              </p>
            </div>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => startLevel(currentLevelId)}
                className="w-full inline-flex items-center justify-center gap-2 py-3 bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Réessayer</span>
              </button>
              <button
                type="button"
                onClick={() => setPhase('LEVEL_SELECT')}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                Carte des niveaux
              </button>
              <button
                type="button"
                onClick={() => setPhase('TITLE')}
                className="w-full py-2 text-slate-400 hover:text-white text-sm transition-colors cursor-pointer"
              >
                Menu principal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Controls & Live Gamepad Modal */}
      {showControls && (
        <ControlsModal gamepad={gamepad} onClose={() => setShowControls(false)} />
      )}

      {/* Merchant Market Modal (Tenue / Monture) */}
      {showMerchant && (
        <MerchantModal
          save={save}
          onBuyOrEquipSuit={handleBuyOrEquipSuit}
          onBuyOrEquipMount={handleBuyOrEquipMount}
          onClose={() => setShowMerchant(false)}
          onContinueNext={
            phase === 'LEVEL_COMPLETE' && summary
              ? () => {
                  setShowMerchant(false);
                  handleNextAfterComplete();
                }
              : undefined
          }
          continueLabel={
            summary?.levelId === 10
              ? 'Aller vers la Jungle'
              : summary?.levelId === 20
              ? 'Aller vers la Neige'
              : summary?.levelId === 30
              ? 'Aller vers le Désert'
              : summary
              ? `Niveau ${summary.levelId + 1}`
              : undefined
          }
          navSignal={merchantNav}
          confirmTick={merchantConfirmTick}
        />
      )}
    </div>
  );
}
