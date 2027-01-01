import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronRight,
  Coins,
  Gamepad2,
  Map,
  Music,
  Play,
  RotateCcw,
  ShoppingBag,
  SkipForward,
  Star,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ControlsModal } from './components/ControlsModal';
import { ElrikIntro, ElrikMenuBadge } from './components/ElrikIntro';
import { Hud } from './components/Hud';
import { LevelSelect } from './components/LevelSelect';
import { MerchantModal } from './components/MerchantModal';
import { MultiplayerModal } from './components/MultiplayerModal';
import { StoryOverlay } from './components/StoryOverlay';
import { SunoPlayer } from './components/SunoPlayer';
import { audioEngine, type MusicSnapshot } from './game/audio';
import { GameEngine, type TouchInputState } from './game/engine';
import { gamepadManager } from './game/gamepad';
import {
  getRoomCodeFromUrl,
  multiplayerManager,
  type MultiplayerSnapshot,
} from './game/multiplayer';
import { TITLE_ART_URL } from './game/renderer';
import {
  equipBackpack,
  equipMount,
  equipSuit,
  loadSave,
  persistSave,
  purchaseBackpack,
  purchaseMount,
  purchaseSuit,
  recordLevelCompletion,
} from './game/storage';
import { getBackpack } from './game/backpacks';
import { getMount } from './game/mounts';
import { getSuit } from './game/suits';
import type {
  BackpackId,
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
  const [musicState, setMusicState] = useState<MusicSnapshot>(() => audioEngine.getMusicSnapshot());
  const [currentLevelId, setCurrentLevelId] = useState(1);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [summary, setSummary] = useState<LevelSummary | null>(null);
  const [showControls, setShowControls] = useState(false);
  const [showMerchant, setShowMerchant] = useState(false);
  const [initialInviteCode] = useState<string | null>(() => getRoomCodeFromUrl());
  const [showMultiplayer, setShowMultiplayer] = useState<boolean>(() => Boolean(getRoomCodeFromUrl()));
  const [mpState, setMpState] = useState<MultiplayerSnapshot>(() => multiplayerManager.getSnapshot());
  const [showElrikIntro, setShowElrikIntro] = useState(() => !getRoomCodeFromUrl());
  const [showMusicPlayer, setShowMusicPlayer] = useState(true);

  // Gamepad menu navigation state
  const [titleFocusIdx, setTitleFocusIdx] = useState(0);
  const [pauseFocusIdx, setPauseFocusIdx] = useState(0);
  const [completeFocusIdx, setCompleteFocusIdx] = useState(0);
  const [gameOverFocusIdx, setGameOverFocusIdx] = useState(0);
  const [levelNav, setLevelNav] = useState<{ dirX: -1 | 0 | 1; dirY: -1 | 0 | 1; tick: number }>({
    dirX: 0,
    dirY: 0,
    tick: 0,
  });
  const [levelConfirmTick, setLevelConfirmTick] = useState(0);
  const [merchantNav, setMerchantNav] = useState<{ dirX: -1 | 0 | 1; dirY: -1 | 0 | 1; tick: number }>({
    dirX: 0,
    dirY: 0,
    tick: 0,
  });
  const [merchantConfirmTick, setMerchantConfirmTick] = useState(0);
  const [merchantTabTick, setMerchantTabTick] = useState(0);
  const [gamepad, setGamepad] = useState<GamepadStatus>(() => gamepadManager.getCurrentStatus());
  const [storyAdvanceTick, setStoryAdvanceTick] = useState(0);
  const [storySkipTick, setStorySkipTick] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const isCanvasActive =
    phase === 'PLAYING' ||
    phase === 'PAUSED' ||
    phase === 'LEVEL_COMPLETE' ||
    phase === 'GAME_OVER';

  // Subscribe to live gamepad connect/disconnect/button updates
  useEffect(() => {
    return gamepadManager.onStatusChange(setGamepad);
  }, []);

  // Reset modal focus indices when entering overlays
  useEffect(() => {
    if (phase === 'PAUSED') setPauseFocusIdx(0);
    else if (phase === 'LEVEL_COMPLETE') setCompleteFocusIdx(0);
    else if (phase === 'GAME_OVER') setGameOverFocusIdx(0);
    else if (phase === 'TITLE') setTitleFocusIdx(0);
    if (phase === 'PLAYING') setShowMusicPlayer(false);
  }, [phase]);

  // Subscribe to shuffled Suno playlist track updates
  useEffect(() => {
    return audioEngine.onTrackChange(setMusicState);
  }, []);

  // Subscribe to WebRTC PeerJS multiplayer state
  useEffect(() => {
    return multiplayerManager.onStatusChange(setMpState);
  }, []);

  // Keep teammates updated when the player swaps suit, mount, or backpack
  useEffect(() => {
    multiplayerManager.updateProfile(save.equippedSuit, save.equippedMount, save.equippedBackpack);
  }, [save.equippedSuit, save.equippedMount, save.equippedBackpack]);

  // Unlock browser audio and launch the shuffled Suno playlist on the first user gesture
  useEffect(() => {
    if (save.muted) return;
    const unlockAudio = () => {
      audioEngine.unlock();
      if (!save.muted && audioEngine.isMusicEnabled()) {
        audioEngine.startPlaylist();
      }
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, [save.muted]);

  const startLevel = useCallback(
    (id: number, fromRemote = false) => {
      audioEngine.unlock();
      audioEngine.startPlaylist();
      audioEngine.playUiSelect();
      multiplayerManager.clearLevelEvents();
      if (!fromRemote && multiplayerManager.isHost()) {
        multiplayerManager.startLevelAsHost(id);
      }
      setCurrentLevelId(id);
      setSummary(null);
      setHud(null);
      setShowControls(false);
      setShowMerchant(false);
      setShowMultiplayer(false);
      if (engineRef.current) {
        engineRef.current.setSuit(save.equippedSuit);
        engineRef.current.setMount(save.equippedMount);
        engineRef.current.setBackpack(save.equippedBackpack);
        engineRef.current.loadLevel(id);
      }
      setPhase('PLAYING');
    },
    [save.equippedSuit, save.equippedMount, save.equippedBackpack]
  );

  // Wire WebRTC P2P multiplayer events into the live GameEngine
  useEffect(() => {
    multiplayerManager.setHooks({
      onLevelStart: (levelId) => {
        startLevel(levelId, true);
      },
      onLevelComplete: () => {
        engineRef.current?.triggerRemoteLevelComplete();
      },
      onRemotePlayersUpdate: (players) => {
        engineRef.current?.setRemotePlayers(players);
      },
      onRemoteShot: (shot) => {
        engineRef.current?.applyRemoteShot(shot);
      },
      onRemotePickup: (pickupId) => {
        engineRef.current?.applyRemotePickup(pickupId);
      },
      onRemoteEnemyHit: (enemyId, damage) => {
        engineRef.current?.applyRemoteEnemyHit(enemyId, damage);
      },
      onRemoteEnemySync: (enemyId, hp, alive) => {
        engineRef.current?.applyRemoteEnemySync(enemyId, hp, alive);
      },
      onRemoteBossHit: (damage) => {
        engineRef.current?.applyRemoteBossHit(damage);
      },
      onRemoteBossSync: (hp, phaseNum, defeated) => {
        engineRef.current?.applyRemoteBossSync(hp, phaseNum, defeated);
      },
    });
  }, [startLevel]);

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

  const handleBuyOrEquipBackpack = useCallback((backpackId: BackpackId) => {
    audioEngine.unlock();
    setSave((prev) => {
      const owned = backpackId === 'none' || prev.unlockedBackpacks.includes(backpackId);
      const next = owned ? equipBackpack(prev, backpackId) : purchaseBackpack(prev, backpackId);
      if (next !== prev) {
        audioEngine.playPickup(owned ? 'web' : 'health');
        engineRef.current?.setBackpack(backpackId);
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

  const handleNextTrack = useCallback(() => {
    audioEngine.unlock();
    if (save.muted) {
      setSave((prev) => {
        audioEngine.setMuted(false);
        const next = { ...prev, muted: false };
        persistSave(next);
        return next;
      });
    }
    audioEngine.nextTrack();
    setShowMusicPlayer(true);
  }, [save.muted]);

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
    } else if (summary.levelId === 40) {
      setPhase('BIOME_TRANSITION_4');
    } else if (summary.levelId === 50) {
      setPhase('BIOME_TRANSITION_5');
    } else if (summary.levelId === 60) {
      setPhase('BIOME_TRANSITION_6');
    } else if (summary.levelId === 70) {
      setPhase('BIOME_TRANSITION_7');
    } else if (summary.levelId === 80) {
      setPhase('BIOME_TRANSITION_8');
    } else if (summary.levelId === 90) {
      setPhase('BIOME_TRANSITION_9');
    } else if (summary.levelId === 100) {
      setPhase('BIOME_TRANSITION_10');
    } else if (summary.levelId >= 110) {
      setPhase('VICTORY_ENDING');
    } else {
      startLevel(summary.levelId + 1);
    }
  }, [summary, startLevel]);

  const activateTitleItem = useCallback(
    (idx: number) => {
      audioEngine.unlock();
      audioEngine.playUiSelect();
      if (idx === 0) {
        if (save.unlockedLevel > 1) startLevel(save.unlockedLevel);
        else setPhase('INTRO');
      } else if (idx === 1) {
        setPhase('LEVEL_SELECT');
      } else if (idx === 2) {
        setShowMerchant(true);
      } else if (idx === 3) {
        setShowMultiplayer(true);
      } else if (idx === 4) {
        setShowControls(true);
      } else if (idx === 5) {
        handleNextTrack();
      } else if (idx === 6) {
        handleToggleMute();
      }
    },
    [save.unlockedLevel, startLevel, handleNextTrack, handleToggleMute]
  );

  // Poll gamepad when NOT actively playing so ALL menus & modals are fully playable with a controller!
  useEffect(() => {
    if (phase === 'PLAYING') return;
    let raf = 0;
    const poll = () => {
      const sample = gamepadManager.sample();
      const anyButton =
        sample.confirmPressed ||
        sample.backPressed ||
        sample.pausePressed ||
        sample.lbPressed ||
        sample.rbPressed ||
        sample.navX !== 0 ||
        sample.navY !== 0;
      if (anyButton && !save.muted && audioEngine.isMusicEnabled()) {
        audioEngine.unlock();
        audioEngine.startPlaylist();
      }

      if (showElrikIntro) {
        if (sample.confirmPressed || sample.backPressed || sample.pausePressed) {
          audioEngine.unlock();
          audioEngine.playUiSelect();
          setShowElrikIntro(false);
        }
      } else if (showMerchant) {
        if (sample.backPressed || sample.pausePressed) {
          setShowMerchant(false);
        } else {
          if (sample.lbPressed || sample.rbPressed) {
            audioEngine.playUiSelect();
            setMerchantTabTick((t) => t + 1);
          }
          if (sample.navX !== 0 || sample.navY !== 0) {
            setMerchantNav((n) => ({ dirX: sample.navX, dirY: sample.navY, tick: n.tick + 1 }));
          }
          if (sample.confirmPressed) {
            setMerchantConfirmTick((t) => t + 1);
          }
        }
      } else if (showControls) {
        if (sample.backPressed || sample.pausePressed || sample.confirmPressed) {
          setShowControls(false);
        }
      } else if (showMultiplayer) {
        if (sample.backPressed || sample.pausePressed) {
          setShowMultiplayer(false);
        }
      } else if (phase === 'TITLE') {
        if (sample.navX !== 0) {
          setTitleFocusIdx((prev) => (prev + sample.navX + 7) % 7);
        } else if (sample.navY !== 0) {
          setTitleFocusIdx((prev) => (prev + sample.navY + 7) % 7);
        }
        if (sample.confirmPressed || sample.pausePressed) {
          activateTitleItem(titleFocusIdx);
        }
      } else if (phase === 'LEVEL_SELECT') {
        if (sample.backPressed) {
          audioEngine.playUiSelect();
          setPhase('TITLE');
        } else {
          if (sample.navX !== 0 || sample.navY !== 0) {
            setLevelNav((n) => ({ dirX: sample.navX, dirY: sample.navY, tick: n.tick + 1 }));
          }
          if (sample.confirmPressed || sample.pausePressed) {
            setLevelConfirmTick((t) => t + 1);
          }
        }
      } else if (
        phase === 'INTRO' ||
        phase === 'BIOME_TRANSITION' ||
        phase === 'BIOME_TRANSITION_2' ||
        phase === 'BIOME_TRANSITION_3' ||
        phase === 'BIOME_TRANSITION_4' ||
        phase === 'BIOME_TRANSITION_5' ||
        phase === 'BIOME_TRANSITION_6' ||
        phase === 'BIOME_TRANSITION_7' ||
        phase === 'BIOME_TRANSITION_8' ||
        phase === 'BIOME_TRANSITION_9' ||
        phase === 'BIOME_TRANSITION_10' ||
        phase === 'VICTORY_ENDING'
      ) {
        if (sample.confirmPressed || sample.pausePressed) setStoryAdvanceTick((t) => t + 1);
        else if (sample.backPressed) setStorySkipTick((t) => t + 1);
      } else if (phase === 'PAUSED') {
        if (sample.backPressed || sample.pausePressed) {
          setPhase('PLAYING');
        } else if (sample.navY !== 0) {
          setPauseFocusIdx((prev) => (prev + sample.navY + 8) % 8);
        } else if (sample.confirmPressed) {
          audioEngine.playUiSelect();
          if (pauseFocusIdx === 0) setPhase('PLAYING');
          else if (pauseFocusIdx === 1) startLevel(currentLevelId);
          else if (pauseFocusIdx === 2) setShowMerchant(true);
          else if (pauseFocusIdx === 3) setShowMultiplayer(true);
          else if (pauseFocusIdx === 4) handleNextTrack();
          else if (pauseFocusIdx === 5) setShowControls(true);
          else if (pauseFocusIdx === 6) setPhase('LEVEL_SELECT');
          else setPhase('TITLE');
        }
      } else if (phase === 'LEVEL_COMPLETE' && summary) {
        if (sample.navY !== 0) {
          setCompleteFocusIdx((prev) => (prev + sample.navY + 4) % 4);
        } else if (sample.navX !== 0 && completeFocusIdx >= 2) {
          setCompleteFocusIdx((prev) => (prev === 2 ? 3 : 2));
        } else if (sample.confirmPressed) {
          audioEngine.playUiSelect();
          if (completeFocusIdx === 0) setShowMerchant(true);
          else if (completeFocusIdx === 1) handleNextAfterComplete();
          else if (completeFocusIdx === 2) startLevel(summary.levelId);
          else setPhase('LEVEL_SELECT');
        }
      } else if (phase === 'GAME_OVER') {
        if (sample.navY !== 0) {
          setGameOverFocusIdx((prev) => (prev + sample.navY + 3) % 3);
        } else if (sample.confirmPressed) {
          audioEngine.playUiSelect();
          if (gameOverFocusIdx === 0) startLevel(currentLevelId);
          else if (gameOverFocusIdx === 1) setPhase('LEVEL_SELECT');
          else setPhase('TITLE');
        }
      }
      raf = window.requestAnimationFrame(poll);
    };
    raf = window.requestAnimationFrame(poll);
    return () => window.cancelAnimationFrame(raf);
  }, [
    phase,
    save.muted,
    showControls,
    showMerchant,
    showMultiplayer,
    showElrikIntro,
    currentLevelId,
    summary,
    titleFocusIdx,
    pauseFocusIdx,
    completeFocusIdx,
    gameOverFocusIdx,
    activateTitleItem,
    startLevel,
    handleNextTrack,
    handleNextAfterComplete,
  ]);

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
        save.equippedBackpack,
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
            if (res.levelId === 110) {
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCanvasActive, currentLevelId]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setPaused(phase !== 'PLAYING');
    }
  }, [phase]);

  useEffect(() => {
    return () => {
      engineRef.current?.destroy();
      audioEngine.stopMusic();
      audioEngine.stopMenuMusic(true);
    };
  }, []);

  const totalStars = Object.values(save.records).reduce((a, r) => a + r.stars, 0);
  const focusRing = 'ring-2 ring-amber-300 ring-offset-2 ring-offset-slate-950 scale-[1.02]';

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
          currentTrackTitle={musicState.track.title}
          multiplayerCount={mpState.status === 'connected' ? mpState.members.length : 0}
          multiplayerCode={mpState.roomCode}
          onNextTrack={handleNextTrack}
          onToggleMusicPlayer={() => setShowMusicPlayer((prev) => !prev)}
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
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 p-5 sm:p-7">
            <ElrikMenuBadge />
            <div className="flex flex-wrap items-center justify-end gap-3">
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
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => setShowMusicPlayer((prev) => !prev)}
                aria-label={`Afficher ou masquer le lecteur Suno (${musicState.track.title})`}
                title={`Afficher / masquer le lecteur Suno · ${musicState.track.title}`}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-l-lg border border-r-0 text-xs font-semibold transition-all cursor-pointer ${
                  !save.muted
                    ? 'bg-amber-500/20 border-amber-400/45 text-amber-200 hover:bg-amber-500/30'
                    : 'bg-slate-950/65 border-white/15 text-slate-300 hover:text-white'
                }`}
              >
                <Music className="w-4 h-4 shrink-0" />
                <span className="max-w-[150px] truncate">{musicState.track.title}</span>
              </button>
              <button
                type="button"
                onMouseEnter={() => setTitleFocusIdx(5)}
                onClick={handleNextTrack}
                aria-label="Changer de musique (aléatoire)"
                title="Musique suivante (aléatoire)"
                className={`h-[34px] px-2.5 flex items-center justify-center rounded-r-lg border text-xs font-semibold transition-all cursor-pointer ${
                  !save.muted
                    ? 'bg-amber-500/30 border-amber-400/45 text-amber-100 hover:bg-amber-500/45'
                    : 'bg-slate-950/65 border-white/15 text-slate-300 hover:text-white'
                } ${titleFocusIdx === 5 ? focusRing : ''}`}
              >
                <SkipForward className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
            <button
              type="button"
              onMouseEnter={() => setTitleFocusIdx(6)}
              onClick={handleToggleMute}
              aria-label={save.muted ? 'Activer le son' : 'Couper le son'}
              className={`w-10 h-10 flex items-center justify-center rounded-lg bg-slate-950/65 hover:bg-slate-800 border border-white/15 text-slate-200 transition-all cursor-pointer ${
                titleFocusIdx === 6 ? focusRing : ''
              }`}
            >
              {save.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            </div>
          </div>

          {/* Focal Hero Content */}
          <main className="relative z-10 flex flex-col justify-center h-[calc(100%-88px)] px-6 sm:px-14 lg:px-20 max-w-3xl pb-12">
            <div className="flex flex-wrap items-center gap-2 text-sm text-amber-300 font-medium mb-3">
              <span>110 niveaux</span>
              <span aria-hidden="true">·</span>
              <span>11 biomes</span>
              <span aria-hidden="true">·</span>
              <span>11 boss</span>
              <span aria-hidden="true">·</span>
              <span>9 montures</span>
              <span aria-hidden="true">·</span>
              <span>9 sacs à dos</span>
            </div>

            <h1 className="font-display text-6xl sm:text-7xl lg:text-8xl font-extrabold italic tracking-tight text-white comic-text-shadow leading-[0.94]">
              Spider-Man
              <span className="block text-rose-500 not-italic text-4xl sm:text-5xl lg:text-6xl mt-1">
                Ombres de la Métropole
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
              Traverse 11 mondes jusqu’à la planète extraterrestre.
              Affronte Le Seigneur Alien avec la tenue Astronaute, le Sac Alien et la Fusée Araignée.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onMouseEnter={() => setTitleFocusIdx(0)}
                onClick={() => activateTitleItem(0)}
                className={`inline-flex items-center gap-2.5 px-7 py-3.5 bg-rose-600 hover:bg-rose-500 text-white text-base font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer comic-shadow ${
                  titleFocusIdx === 0 ? focusRing : ''
                }`}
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
                onMouseEnter={() => setTitleFocusIdx(1)}
                onClick={() => activateTitleItem(1)}
                className={`inline-flex items-center gap-2 px-5 py-3.5 bg-slate-900/80 hover:bg-slate-800 border border-white/15 text-slate-100 text-sm font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  titleFocusIdx === 1 ? focusRing : ''
                }`}
              >
                <Map className="w-4 h-4" />
                <span>110 Niveaux</span>
              </button>

              <button
                type="button"
                onMouseEnter={() => setTitleFocusIdx(2)}
                onClick={() => activateTitleItem(2)}
                className={`inline-flex items-center gap-2 px-5 py-3.5 bg-amber-500/90 hover:bg-amber-400 text-slate-950 text-sm font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  titleFocusIdx === 2 ? focusRing : ''
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Marché</span>
              </button>

              <button
                type="button"
                onMouseEnter={() => setTitleFocusIdx(3)}
                onClick={() => activateTitleItem(3)}
                className={`inline-flex items-center gap-2 px-5 py-3.5 bg-sky-600/90 hover:bg-sky-500 border border-sky-400/40 text-white text-sm font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer comic-shadow ${
                  titleFocusIdx === 3 ? focusRing : ''
                }`}
              >
                <Users className="w-4 h-4" />
                <span>
                  {mpState.status === 'connected'
                    ? `Multijoueur (${mpState.members.length}/5)`
                    : 'Multijoueur'}
                </span>
              </button>

              <button
                type="button"
                onMouseEnter={() => setTitleFocusIdx(4)}
                onClick={() => activateTitleItem(4)}
                className={`inline-flex items-center gap-2 px-5 py-3.5 bg-slate-900/80 hover:bg-slate-800 border border-white/15 text-slate-100 text-sm font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  titleFocusIdx === 4 ? focusRing : ''
                }`}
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
                {getBackpack(save.equippedBackpack) && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Sac : {getBackpack(save.equippedBackpack)!.name}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>Étoiles : {totalStars}/330</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setPhase('INTRO')}
                  className="underline hover:text-white cursor-pointer"
                >
                  Revoir l’intro
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setShowElrikIntro(true)}
                  className="underline hover:text-amber-300 cursor-pointer"
                >
                  Intro d’Elrik
                </button>
              </div>
            )}
          </main>
        </div>
      )}

      {/* Story Cutscenes: Intro / Biome Transitions / Grand Ending */}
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

      {phase === 'BIOME_TRANSITION_4' && (
        <StoryOverlay
          mode="biome_transition_4"
          advanceTick={storyAdvanceTick}
          skipTick={storySkipTick}
          onFinish={() => startLevel(41)}
        />
      )}

      {phase === 'BIOME_TRANSITION_5' && (
        <StoryOverlay
          mode="biome_transition_5"
          advanceTick={storyAdvanceTick}
          skipTick={storySkipTick}
          onFinish={() => startLevel(51)}
        />
      )}

      {phase === 'BIOME_TRANSITION_6' && (
        <StoryOverlay
          mode="biome_transition_6"
          advanceTick={storyAdvanceTick}
          skipTick={storySkipTick}
          onFinish={() => startLevel(61)}
        />
      )}

      {phase === 'BIOME_TRANSITION_7' && (
        <StoryOverlay
          mode="biome_transition_7"
          advanceTick={storyAdvanceTick}
          skipTick={storySkipTick}
          onFinish={() => startLevel(71)}
        />
      )}

      {phase === 'BIOME_TRANSITION_8' && (
        <StoryOverlay
          mode="biome_transition_8"
          advanceTick={storyAdvanceTick}
          skipTick={storySkipTick}
          onFinish={() => startLevel(81)}
        />
      )}

      {phase === 'BIOME_TRANSITION_9' && (
        <StoryOverlay
          mode="biome_transition_9"
          advanceTick={storyAdvanceTick}
          skipTick={storySkipTick}
          onFinish={() => startLevel(91)}
        />
      )}

      {phase === 'BIOME_TRANSITION_10' && (
        <StoryOverlay
          mode="biome_transition_10"
          advanceTick={storyAdvanceTick}
          skipTick={storySkipTick}
          onFinish={() => startLevel(101)}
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

      {/* 110-Level Campaign Map */}
      {phase === 'LEVEL_SELECT' && (
        <LevelSelect
          save={save}
          onSelectLevel={startLevel}
          onBack={() => setPhase('TITLE')}
          navSignal={levelNav}
          confirmTick={levelConfirmTick}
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
                  : currentLevelId <= 40
                  ? 'Le Désert'
                  : currentLevelId <= 50
                  ? 'Le Jurassique'
                  : currentLevelId <= 60
                  ? 'Cité Aquatique'
                  : currentLevelId <= 70
                  ? 'Le Volcan'
                  : currentLevelId <= 80
                  ? 'Les Nuages'
                  : currentLevelId <= 90
                  ? 'Forêt Enchantée'
                  : currentLevelId <= 100
                  ? 'Monde de Noël'
                  : 'Planète Extraterrestre'}
              </div>
              <h2 className="font-display text-4xl font-bold text-white tracking-wide mt-1">
                Pause
              </h2>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onMouseEnter={() => setPauseFocusIdx(0)}
                onClick={() => setPhase('PLAYING')}
                className={`w-full py-3 bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                  pauseFocusIdx === 0 ? focusRing : ''
                }`}
              >
                Reprendre
              </button>
              <button
                type="button"
                onMouseEnter={() => setPauseFocusIdx(1)}
                onClick={() => startLevel(currentLevelId)}
                className={`w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium rounded-lg transition-all cursor-pointer ${
                  pauseFocusIdx === 1 ? focusRing : ''
                }`}
              >
                Recommencer le niveau
              </button>
              <button
                type="button"
                onMouseEnter={() => setPauseFocusIdx(2)}
                onClick={() => setShowMerchant(true)}
                className={`w-full py-2.5 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 text-amber-200 text-sm font-medium rounded-lg transition-all cursor-pointer ${
                  pauseFocusIdx === 2 ? focusRing : ''
                }`}
              >
                Marché ({save.pointsBalance.toLocaleString('fr-FR')} jetons)
              </button>
              <button
                type="button"
                onMouseEnter={() => setPauseFocusIdx(3)}
                onClick={() => setShowMultiplayer(true)}
                className={`w-full inline-flex items-center justify-center gap-2 py-2.5 bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/30 text-sky-200 text-sm font-medium rounded-lg transition-all cursor-pointer ${
                  pauseFocusIdx === 3 ? focusRing : ''
                }`}
              >
                <Users className="w-4 h-4" />
                <span>
                  {mpState.status === 'connected'
                    ? `Multijoueur (${mpState.members.length}/5 · ${mpState.roomCode})`
                    : 'Multijoueur (jusqu’à 5)'}
                </span>
              </button>
              <button
                type="button"
                onMouseEnter={() => setPauseFocusIdx(4)}
                onClick={handleNextTrack}
                className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 bg-slate-800 hover:bg-slate-700 border border-amber-400/25 text-amber-200 text-sm font-medium rounded-lg transition-all cursor-pointer ${
                  pauseFocusIdx === 4 ? focusRing : ''
                }`}
              >
                <SkipForward className="w-4 h-4 shrink-0" />
                <span className="truncate">Musique suivante · {musicState.track.title}</span>
              </button>
              <button
                type="button"
                onMouseEnter={() => setPauseFocusIdx(5)}
                onClick={() => setShowControls(true)}
                className={`w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium rounded-lg transition-all cursor-pointer ${
                  pauseFocusIdx === 5 ? focusRing : ''
                }`}
              >
                Commandes & Manette
              </button>
              <button
                type="button"
                onMouseEnter={() => setPauseFocusIdx(6)}
                onClick={() => setPhase('LEVEL_SELECT')}
                className={`w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium rounded-lg transition-all cursor-pointer ${
                  pauseFocusIdx === 6 ? focusRing : ''
                }`}
              >
                Carte des niveaux
              </button>
              <button
                type="button"
                onMouseEnter={() => setPauseFocusIdx(7)}
                onClick={() => setPhase('TITLE')}
                className={`w-full py-2 text-slate-400 hover:text-white text-sm rounded-lg transition-all cursor-pointer ${
                  pauseFocusIdx === 7 ? focusRing : ''
                }`}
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
                onMouseEnter={() => setCompleteFocusIdx(0)}
                onClick={() => setShowMerchant(true)}
                className={`w-full inline-flex items-center justify-center gap-2 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold rounded-lg transition-all cursor-pointer tabular-nums ${
                  completeFocusIdx === 0 ? focusRing : ''
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Marché · {save.pointsBalance.toLocaleString('fr-FR')} jetons</span>
              </button>
              <button
                type="button"
                onMouseEnter={() => setCompleteFocusIdx(1)}
                onClick={handleNextAfterComplete}
                className={`w-full inline-flex items-center justify-center gap-2 py-3 bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                  completeFocusIdx === 1 ? focusRing : ''
                }`}
              >
                <span>
                  {summary.levelId === 10
                    ? 'Découvrir la Jungle de Nuit'
                    : summary.levelId === 20
                    ? 'Découvrir la Métropole Enneigée'
                    : summary.levelId === 30
                    ? 'Découvrir le Désert Brûlant'
                    : summary.levelId === 40
                    ? 'Découvrir le Jurassique'
                    : summary.levelId === 50
                    ? 'Plonger dans la Cité Aquatique'
                    : summary.levelId === 60
                    ? 'Entrer dans le Monde du Volcan'
                    : summary.levelId === 70
                    ? 'Monter au Royaume des Nuages'
                    : summary.levelId === 80
                    ? 'Entrer dans la Forêt Enchantée'
                    : summary.levelId === 90
                    ? 'Entrer dans le Monde de Noël'
                    : summary.levelId === 100
                    ? 'Atterrir sur la Planète Extraterrestre'
                    : `Niveau ${summary.levelId + 1}`}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onMouseEnter={() => setCompleteFocusIdx(2)}
                  onClick={() => startLevel(summary.levelId)}
                  className={`flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium rounded-lg transition-all cursor-pointer ${
                    completeFocusIdx === 2 ? focusRing : ''
                  }`}
                >
                  Rejouer
                </button>
                <button
                  type="button"
                  onMouseEnter={() => setCompleteFocusIdx(3)}
                  onClick={() => setPhase('LEVEL_SELECT')}
                  className={`flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium rounded-lg transition-all cursor-pointer ${
                    completeFocusIdx === 3 ? focusRing : ''
                  }`}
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
                onMouseEnter={() => setGameOverFocusIdx(0)}
                onClick={() => startLevel(currentLevelId)}
                className={`w-full inline-flex items-center justify-center gap-2 py-3 bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                  gameOverFocusIdx === 0 ? focusRing : ''
                }`}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Réessayer</span>
              </button>
              <button
                type="button"
                onMouseEnter={() => setGameOverFocusIdx(1)}
                onClick={() => setPhase('LEVEL_SELECT')}
                className={`w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium rounded-lg transition-all cursor-pointer ${
                  gameOverFocusIdx === 1 ? focusRing : ''
                }`}
              >
                Carte des niveaux
              </button>
              <button
                type="button"
                onMouseEnter={() => setGameOverFocusIdx(2)}
                onClick={() => setPhase('TITLE')}
                className={`w-full py-2 text-slate-400 hover:text-white text-sm rounded-lg transition-all cursor-pointer ${
                  gameOverFocusIdx === 2 ? focusRing : ''
                }`}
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

      {/* Merchant Market Modal (Tenue / Monture / Sac à dos) */}
      {showMerchant && (
        <MerchantModal
          save={save}
          onBuyOrEquipSuit={handleBuyOrEquipSuit}
          onBuyOrEquipMount={handleBuyOrEquipMount}
          onBuyOrEquipBackpack={handleBuyOrEquipBackpack}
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
              : summary?.levelId === 40
              ? 'Aller vers le Jurassique'
              : summary?.levelId === 50
              ? 'Aller vers la Cité Aquatique'
              : summary?.levelId === 60
              ? 'Aller vers le Volcan'
              : summary?.levelId === 70
              ? 'Aller vers les Nuages'
              : summary?.levelId === 80
              ? 'Aller vers la Forêt Enchantée'
              : summary?.levelId === 90
              ? 'Aller vers le Monde de Noël'
              : summary?.levelId === 100
              ? 'Aller vers la Planète Alien'
              : summary
              ? `Niveau ${summary.levelId + 1}`
              : undefined
          }
          navSignal={merchantNav}
          confirmTick={merchantConfirmTick}
          tabSwitchTick={merchantTabTick}
        />
      )}

      {/* WebRTC PeerJS Multiplayer Modal (up to 5 players) */}
      {showMultiplayer && (
        <MultiplayerModal
          mp={mpState}
          save={save}
          initialJoinCode={initialInviteCode}
          onStartAsHost={(id) => startLevel(id, true)}
          onClose={() => setShowMultiplayer(false)}
        />
      )}

      {/* Persistent Official Suno Embed Mini-Player */}
      <SunoPlayer
        musicState={musicState}
        muted={save.muted}
        expanded={showMusicPlayer}
        hiddenForIntro={showElrikIntro}
        onToggleExpand={() => setShowMusicPlayer((prev) => !prev)}
        onNextTrack={handleNextTrack}
      />

      {/* Animated Elrik YouTube Intro Splash */}
      {showElrikIntro && (
        <ElrikIntro onFinish={() => setShowElrikIntro(false)} />
      )}
    </div>
  );
}
