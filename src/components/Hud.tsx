import { Gamepad2, Heart, Music, Pause, SkipForward, Users, Volume2, VolumeX } from 'lucide-react';
import { getButtonLabels } from '../game/gamepad';
import type { HudSnapshot } from '../game/types';
import type { TouchInputState } from '../game/engine';

interface HudProps {
  hud: HudSnapshot;
  muted: boolean;
  currentTrackTitle: string;
  multiplayerCount?: number;
  multiplayerCode?: string;
  onNextTrack: () => void;
  onToggleMusicPlayer: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onTouchChange: (patch: Partial<TouchInputState>) => void;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function Hud({
  hud,
  muted,
  currentTrackTitle,
  multiplayerCount = 0,
  multiplayerCode,
  onNextTrack,
  onToggleMusicPlayer,
  onToggleMute,
  onPause,
  onTouchChange,
}: HudProps) {
  const labels = getButtonLabels(hud.controllerFamily);
  const webPct = Math.max(0, Math.min(100, (hud.webEnergy / hud.maxWebEnergy) * 100));
  const bossPct =
    hud.bossHp !== undefined && hud.bossMaxHp
      ? Math.max(0, Math.min(100, (hud.bossHp / hud.bossMaxHp) * 100))
      : 0;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-5">
      {/* Top Bar */}
      <div className="flex items-start justify-between gap-4">
        {/* Left: Health & Web Energy */}
        <div className="flex flex-col gap-2 bg-slate-950/75 backdrop-blur-sm border border-white/10 rounded-lg px-3.5 py-2.5 comic-shadow">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: hud.maxHp }).map((_, i) => (
              <Heart
                key={i}
                className={`w-4 h-4 transition-transform duration-150 ${
                  i < hud.hp ? 'fill-rose-500 text-rose-400 scale-100' : 'text-slate-600 scale-90'
                }`}
              />
            ))}
            <span className="ml-2 font-mono text-xs text-slate-300 tabular-nums">
              {hud.hp}/{hud.maxHp}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-medium text-sky-300 tracking-wide">Toile</span>
            <div className="w-32 h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-400 to-white transition-all duration-75"
                style={{ width: `${webPct}%` }}
              />
            </div>
          </div>
          {hud.canSwing && (
            <div className="text-[11px] text-amber-300 font-medium">
              Balance : {hud.gamepadConnected ? labels.swing : 'Maj / Clic droit'}
            </div>
          )}
        </div>

        {/* Center: Level & Biome info (clean unboxed text) */}
        <div className="hidden md:flex flex-col items-center text-center bg-slate-950/65 backdrop-blur-sm border border-white/10 rounded-lg px-4 py-2">
          <div className="font-display text-xl font-bold tracking-wide text-white leading-none">
            Niveau {hud.levelId} · {hud.levelName}
          </div>
          <div className="mt-1 flex items-center gap-2 text-xs text-slate-300">
            <span>
              {hud.world === 1
                ? 'Monde 1 : La Ville'
                : hud.world === 2
                ? 'Monde 2 : Jungle de Nuit'
                : hud.world === 3
                ? 'Monde 3 : La Neige'
                : hud.world === 4
                ? 'Monde 4 : Le Désert'
                : hud.world === 5
                ? 'Monde 5 : Le Jurassique'
                : hud.world === 6
                ? 'Monde 6 : Aquatique'
                : hud.world === 7
                ? 'Monde 7 : Le Volcan'
                : hud.world === 8
                ? 'Monde 8 : Les Nuages'
                : hud.world === 9
                ? 'Monde 9 : Forêt Enchantée'
                : hud.world === 10
                ? 'Monde 10 : Noël'
                : 'Monde 11 : Planète Alien'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-300">
              {hud.suitName}
              {hud.mountName ? ` · ${hud.mountName}` : ''}
              {hud.backpackName ? ` · ${hud.backpackName}` : ''}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{formatTime(hud.elapsed)}</span>
          </div>
        </div>

        {/* Right: Score, Tokens, Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="bg-slate-950/75 backdrop-blur-sm border border-white/10 rounded-lg px-3.5 py-2 text-right">
            <div className="font-mono text-sm font-bold text-amber-300 tabular-nums leading-tight">
              {hud.score.toLocaleString('fr-FR')} pts
            </div>
            <div className="flex items-center justify-end gap-2 text-[11px] text-slate-300 tabular-nums">
              <span>
                Jetons {hud.tokensCollected}/{hud.totalTokens}
              </span>
              {hud.combo >= 2 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-rose-400 font-bold">×{hud.combo}</span>
                </>
              )}
            </div>
          </div>

          {multiplayerCount > 0 && (
            <div
              className="hidden sm:flex items-center gap-1.5 bg-slate-950/75 border border-sky-400/35 rounded-lg px-2.5 py-2 text-xs text-sky-200 font-semibold tabular-nums"
              title={multiplayerCode ? `Salon WebRTC : ${multiplayerCode}` : 'Multijoueur actif'}
            >
              <Users className="w-4 h-4 text-sky-300" />
              <span>{multiplayerCount}/5</span>
            </div>
          )}

          {hud.gamepadConnected && (
            <div
              className="hidden sm:flex items-center gap-1.5 bg-slate-950/75 border border-emerald-400/30 rounded-lg px-2.5 py-2 text-xs text-emerald-300"
              title="Manette connectée"
            >
              <Gamepad2 className="w-4 h-4" />
            </div>
          )}

          <div className="flex items-center">
            <button
              type="button"
              onClick={onToggleMusicPlayer}
              aria-label={`Ouvrir le lecteur Suno (${currentTrackTitle})`}
              title={`Afficher / masquer le lecteur · ${currentTrackTitle}`}
              className="h-10 px-2.5 flex items-center gap-1.5 bg-slate-950/75 hover:bg-amber-500/20 border border-amber-400/30 border-r-0 rounded-l-lg text-amber-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Music className="w-4 h-4 shrink-0" />
              <span className="hidden lg:inline max-w-[120px] truncate">{currentTrackTitle}</span>
            </button>
            <button
              type="button"
              onClick={onNextTrack}
              aria-label="Changer de musique (aléatoire)"
              title="Musique suivante (aléatoire)"
              className="w-9 h-10 flex items-center justify-center bg-slate-950/75 hover:bg-amber-500/30 border border-amber-400/30 rounded-r-lg text-amber-200 transition-colors cursor-pointer"
            >
              <SkipForward className="w-4 h-4 shrink-0" />
            </button>
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Activer le son' : 'Couper le son'}
            className="w-10 h-10 flex items-center justify-center bg-slate-950/75 hover:bg-slate-800 border border-white/10 rounded-lg text-slate-200 transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onPause}
            aria-label="Pause"
            className="w-10 h-10 flex items-center justify-center bg-slate-950/75 hover:bg-slate-800 border border-white/10 rounded-lg text-slate-200 transition-colors cursor-pointer"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bottom Area: Boss Bar or compact key hints */}
      <div className="flex flex-col items-center gap-3">
        {hud.isBoss && hud.bossMaxHp !== undefined && hud.bossHp !== undefined && (
          <div className="w-full max-w-xl bg-slate-950/85 backdrop-blur-sm border border-white/15 rounded-lg px-4 py-3 comic-shadow">
            <div className="flex items-baseline justify-between gap-3 mb-1.5">
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-2xl font-bold tracking-wide text-white">
                  {hud.bossName}
                </span>
                <span className="text-xs text-slate-400">Phase {hud.bossPhase ?? 1}</span>
              </div>
              <span className="font-mono text-xs text-rose-300 tabular-nums">
                {hud.bossHp.toLocaleString('fr-FR')} / {hud.bossMaxHp.toLocaleString('fr-FR')}
              </span>
            </div>
            <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${
                  hud.biome === 'city'
                    ? 'bg-gradient-to-r from-orange-500 via-rose-500 to-purple-500'
                    : hud.biome === 'snow'
                    ? 'bg-gradient-to-r from-sky-300 via-cyan-400 to-blue-600'
                    : hud.biome === 'desert'
                    ? 'bg-gradient-to-r from-amber-300 via-orange-500 to-red-600'
                    : hud.biome === 'jurassic'
                    ? 'bg-gradient-to-r from-lime-400 via-orange-500 to-red-600'
                    : hud.biome === 'aquatic'
                    ? 'bg-gradient-to-r from-cyan-300 via-sky-500 to-purple-600'
                    : hud.biome === 'volcano'
                    ? 'bg-gradient-to-r from-amber-300 via-orange-600 to-red-700'
                    : hud.biome === 'cloud'
                    ? 'bg-gradient-to-r from-sky-300 via-amber-300 to-cyan-400'
                    : hud.biome === 'forest'
                    ? 'bg-gradient-to-r from-emerald-300 via-pink-400 to-amber-300'
                    : hud.biome === 'christmas'
                    ? 'bg-gradient-to-r from-red-500 via-amber-300 to-emerald-400'
                    : hud.biome === 'alien'
                    ? 'bg-gradient-to-r from-lime-400 via-cyan-400 to-purple-500'
                    : 'bg-gradient-to-r from-emerald-500 via-teal-400 to-purple-500'
                }`}
                style={{ width: `${bossPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Touch controls (visible only on narrow/touch viewports) */}
        <div className="pointer-events-auto flex md:hidden w-full items-end justify-between gap-2 pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onTouchStart={() => onTouchChange({ left: true })}
              onTouchEnd={() => onTouchChange({ left: false })}
              onMouseDown={() => onTouchChange({ left: true })}
              onMouseUp={() => onTouchChange({ left: false })}
              onMouseLeave={() => onTouchChange({ left: false })}
              className="w-12 h-12 rounded-lg bg-slate-950/70 border border-white/15 text-white font-bold text-lg active:bg-rose-600"
            >
              ‹
            </button>
            <button
              type="button"
              onTouchStart={() => onTouchChange({ crouch: true })}
              onTouchEnd={() => onTouchChange({ crouch: false })}
              onMouseDown={() => onTouchChange({ crouch: true })}
              onMouseUp={() => onTouchChange({ crouch: false })}
              onMouseLeave={() => onTouchChange({ crouch: false })}
              className="w-12 h-12 rounded-lg bg-slate-950/70 border border-white/15 text-white text-xs font-semibold active:bg-rose-600"
            >
              Bas
            </button>
            <button
              type="button"
              onTouchStart={() => onTouchChange({ right: true })}
              onTouchEnd={() => onTouchChange({ right: false })}
              onMouseDown={() => onTouchChange({ right: true })}
              onMouseUp={() => onTouchChange({ right: false })}
              onMouseLeave={() => onTouchChange({ right: false })}
              className="w-12 h-12 rounded-lg bg-slate-950/70 border border-white/15 text-white font-bold text-lg active:bg-rose-600"
            >
              ›
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onTouchStart={() => onTouchChange({ shootUp: true })}
              onTouchEnd={() => onTouchChange({ shootUp: false })}
              className="w-11 h-11 rounded-lg bg-sky-800/80 border border-sky-300/40 text-sky-100 text-xs font-semibold"
            >
              ↑ Toile
            </button>
            <button
              type="button"
              onTouchStart={() => onTouchChange({ shoot: true })}
              onTouchEnd={() => onTouchChange({ shoot: false })}
              className="w-11 h-11 rounded-lg bg-sky-900/75 border border-sky-400/30 text-sky-100 text-xs font-semibold"
            >
              Toile
            </button>
            <button
              type="button"
              onTouchStart={() => onTouchChange({ melee: true })}
              onTouchEnd={() => onTouchChange({ melee: false })}
              className="w-11 h-11 rounded-lg bg-amber-900/75 border border-amber-400/30 text-amber-100 text-xs font-semibold"
            >
              Coup
            </button>
            <button
              type="button"
              onTouchStart={() => onTouchChange({ swing: true })}
              onTouchEnd={() => onTouchChange({ swing: false })}
              className="w-11 h-11 rounded-lg bg-purple-900/75 border border-purple-400/30 text-purple-100 text-xs font-semibold"
            >
              Liane
            </button>
            <button
              type="button"
              onTouchStart={() => onTouchChange({ jump: true })}
              onTouchEnd={() => onTouchChange({ jump: false })}
              className="w-12 h-12 rounded-lg bg-rose-600/90 border border-rose-300/40 text-white text-xs font-bold"
            >
              Saut
            </button>
          </div>
        </div>

        {/* Quiet desktop controls reminder */}
        {!hud.isBoss && (
          <div className="hidden md:flex items-center gap-3 text-[11px] text-slate-300/90 bg-slate-950/55 px-3 py-1.5 rounded-md border border-white/5">
            {hud.gamepadConnected ? (
              <>
                <span>Stick / Croix : Bouger</span>
                <span aria-hidden="true">·</span>
                <span>Bas : Accroupir</span>
                <span aria-hidden="true">·</span>
                <span>{labels.jump} : Sauter</span>
                <span aria-hidden="true">·</span>
                <span>{labels.swing} : Balancer</span>
                <span aria-hidden="true">·</span>
                <span>{labels.shoot} (+Haut) : Toile</span>
                <span aria-hidden="true">·</span>
                <span>{labels.melee} : Coup</span>
                <span aria-hidden="true">·</span>
                <span>{labels.dash} : Esquive</span>
              </>
            ) : (
              <>
                <span>A/D ou ←/→ : Bouger</span>
                <span aria-hidden="true">·</span>
                <span>S/↓ : Accroupir</span>
                <span aria-hidden="true">·</span>
                <span>Espace : Sauter</span>
                <span aria-hidden="true">·</span>
                <span>Maj : Balancer</span>
                <span aria-hidden="true">·</span>
                <span>F/Clic : Toile</span>
                <span aria-hidden="true">·</span>
                <span>R : Tir en l’air</span>
                <span aria-hidden="true">·</span>
                <span>K/X : Coup</span>
                <span aria-hidden="true">·</span>
                <span>C : Esquive</span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
