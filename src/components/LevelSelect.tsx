import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Lock, Skull, Star, Unlock } from 'lucide-react';
import { LEVEL_METADATA } from '../game/levels';
import {
  AQUATIC_BG_URL,
  CITY_BG_URL,
  CLOUD_BG_URL,
  DESERT_BG_URL,
  JUNGLE_BG_URL,
  JURASSIC_BG_URL,
  SNOW_BG_URL,
  VOLCANO_BG_URL,
} from '../game/renderer';
import type { SaveData } from '../game/types';

interface LevelSelectProps {
  save: SaveData;
  onSelectLevel: (id: number) => void;
  onToggleUnlockAll: () => void;
  onBack: () => void;
  navSignal?: { dirX: -1 | 0 | 1; dirY: -1 | 0 | 1; tick: number };
  confirmTick?: number;
}

export function LevelSelect({
  save,
  onSelectLevel,
  onToggleUnlockAll,
  onBack,
  navSignal,
  confirmTick = 0,
}: LevelSelectProps) {
  const world1 = LEVEL_METADATA.slice(0, 10);
  const world2 = LEVEL_METADATA.slice(10, 20);
  const world3 = LEVEL_METADATA.slice(20, 30);
  const world4 = LEVEL_METADATA.slice(30, 40);
  const world5 = LEVEL_METADATA.slice(40, 50);
  const world6 = LEVEL_METADATA.slice(50, 60);
  const world7 = LEVEL_METADATA.slice(60, 70);
  const world8 = LEVEL_METADATA.slice(70, 80);
  const totalStars = Object.values(save.records).reduce((a, r) => a + r.stars, 0);

  // Focus index: 0 = Back, 1 = Unlock All, 2..81 = Levels 1..80
  const [focusIdx, setFocusIdx] = useState(() => Math.min(81, Math.max(2, save.unlockedLevel + 1)));
  const cardRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (!navSignal || navSignal.tick === 0) return;
    setFocusIdx((prev) => {
      let next = prev;
      if (navSignal.dirY !== 0) {
        if (prev <= 1 && navSignal.dirY === 1) {
          next = 2;
        } else if (prev >= 2 && prev <= 6 && navSignal.dirY === -1) {
          next = 0;
        } else if (prev >= 2) {
          next = Math.max(2, Math.min(81, prev + navSignal.dirY * 5));
        }
      } else if (navSignal.dirX !== 0) {
        if (prev <= 1) {
          next = prev === 0 ? 1 : 0;
        } else {
          next = Math.max(2, Math.min(81, prev + navSignal.dirX));
        }
      }
      return next;
    });
  }, [navSignal]);

  useEffect(() => {
    const el = cardRefs.current[focusIdx];
    if (el) {
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [focusIdx]);

  useEffect(() => {
    if (confirmTick === 0) return;
    if (focusIdx === 0) {
      onBack();
    } else if (focusIdx === 1) {
      onToggleUnlockAll();
    } else {
      const levelId = focusIdx - 1;
      const unlocked = save.unlockAll || levelId <= save.unlockedLevel;
      if (unlocked) onSelectLevel(levelId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmTick]);

  const renderWorld = (
    title: string,
    subtitle: string,
    bgUrl: string,
    accent: string,
    levels: typeof world1
  ) => (
    <section className="relative rounded-xl overflow-hidden border border-white/15 bg-slate-900/90 comic-shadow">
      <div className="relative h-28 overflow-hidden">
        <img
          src={bgUrl}
          alt={title}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-transparent" />
        <div className="relative h-full flex flex-col justify-center px-6">
          <div className={`text-xs font-medium ${accent}`}>{subtitle}</div>
          <h3 className="font-display text-3xl font-bold text-white tracking-wide leading-tight">
            {title}
          </h3>
        </div>
      </div>

      <div className="p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-5 gap-3">
        {levels.map((lv) => {
          const unlocked = save.unlockAll || lv.id <= save.unlockedLevel;
          const rec = save.records[lv.id];
          const isBoss = Boolean(lv.isBoss);
          const idx = lv.id + 1;
          const focused = focusIdx === idx;
          const bossShort = lv.name
            .replace('Arène du ', '')
            .replace('Le Nid du ', '')
            .replace('Le Trône du ', '')
            .replace('Le Trône de ', '')
            .replace('La Citadelle du ', 'Le Scorpion de Sable · ')
            .replace('La Vallée du ', 'Le ')
            .replace('Les Abysses du ', 'Le ');

          return (
            <button
              key={lv.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              type="button"
              disabled={!unlocked}
              onMouseEnter={() => setFocusIdx(idx)}
              onClick={() => onSelectLevel(lv.id)}
              className={`group relative flex flex-col justify-between text-left p-3 rounded-lg border transition-all duration-150 min-h-[96px] ${
                unlocked
                  ? isBoss
                    ? 'bg-rose-950/55 border-rose-500/50 hover:bg-rose-900/60 hover:border-rose-400 cursor-pointer'
                    : 'bg-slate-800/75 border-white/10 hover:bg-slate-700/80 hover:border-white/30 cursor-pointer'
                  : 'bg-slate-950/60 border-white/5 opacity-55 cursor-not-allowed'
              } ${focused ? 'ring-2 ring-amber-300 scale-[1.03] z-10' : ''}`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="font-mono text-xs font-bold text-slate-300 tabular-nums">
                  {String(lv.id).padStart(2, '0')}
                </span>
                {!unlocked ? (
                  <Lock className="w-3.5 h-3.5 text-slate-500" />
                ) : isBoss ? (
                  <Skull className="w-4 h-4 text-rose-400" />
                ) : rec?.completed ? (
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-3 h-3 ${
                          s <= rec.stars ? 'fill-amber-300 text-amber-300' : 'text-slate-600'
                        }`}
                      />
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="mt-2">
                <div className="text-xs font-semibold text-white leading-snug line-clamp-2">
                  {isBoss ? `Boss · ${bossShort}` : lv.name}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="fixed inset-0 z-30 overflow-y-auto bg-slate-950 p-4 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-6 pb-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="flex items-center gap-4">
            <button
              ref={(el) => {
                cardRefs.current[0] = el;
              }}
              type="button"
              onMouseEnter={() => setFocusIdx(0)}
              onClick={onBack}
              className={`w-10 h-10 flex items-center justify-center rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-200 transition-all cursor-pointer ${
                focusIdx === 0 ? 'ring-2 ring-amber-300 scale-105' : ''
              }`}
              aria-label="Retour au menu"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h2 className="font-display text-4xl font-bold tracking-wide text-white leading-none">
                Carte des 80 niveaux
              </h2>
              <div className="mt-1 flex items-center gap-2 text-xs text-slate-400 tabular-nums">
                <span>Étoiles : {totalStars}/240</span>
                <span aria-hidden="true">·</span>
                <span>Score total : {save.totalScore.toLocaleString('fr-FR')} pts</span>
              </div>
            </div>
          </div>

          <button
            ref={(el) => {
              cardRefs.current[1] = el;
            }}
            type="button"
            onMouseEnter={() => setFocusIdx(1)}
            onClick={onToggleUnlockAll}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              save.unlockAll
                ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                : 'bg-slate-900 border-white/15 text-slate-300 hover:text-white hover:bg-slate-800'
            } ${focusIdx === 1 ? 'ring-2 ring-amber-300 scale-105' : ''}`}
          >
            <Unlock className="w-3.5 h-3.5" />
            <span>{save.unlockAll ? 'Accès libre activé' : 'Débloquer tous les niveaux'}</span>
          </button>
        </div>

        {renderWorld(
          'Monde 1 · La Ville',
          'Niveaux 1 à 10 · Boss : Le Bouffon Noir',
          CITY_BG_URL,
          'text-amber-300',
          world1
        )}
        {renderWorld(
          'Monde 2 · Jungle Urbaine de Nuit',
          'Niveaux 11 à 20 · Boss : Le Chasseur Venimeux',
          JUNGLE_BG_URL,
          'text-emerald-300',
          world2
        )}
        {renderWorld(
          'Monde 3 · La Métropole Enneigée',
          'Niveaux 21 à 30 · Boss : Le Colosse de Givre',
          SNOW_BG_URL,
          'text-sky-300',
          world3
        )}
        {renderWorld(
          'Monde 4 · Le Désert Brûlant',
          'Niveaux 31 à 40 · Boss : Le Scorpion de Sable',
          DESERT_BG_URL,
          'text-amber-300',
          world4
        )}
        {renderWorld(
          'Monde 5 · Le Jurassique',
          'Niveaux 41 à 50 · Boss : Le T-Rex',
          JURASSIC_BG_URL,
          'text-orange-300',
          world5
        )}
        {renderWorld(
          'Monde 6 · La Cité Aquatique',
          'Niveaux 51 à 60 · Boss : Le Requin Venom',
          AQUATIC_BG_URL,
          'text-cyan-300',
          world6
        )}
        {renderWorld(
          'Monde 7 · Le Monde du Volcan',
          'Niveaux 61 à 70 · Boss : Le Dragon de Lave',
          VOLCANO_BG_URL,
          'text-orange-400',
          world7
        )}
        {renderWorld(
          'Monde 8 · Le Royaume des Nuages',
          'Niveaux 71 à 80 · Boss final : Zeus',
          CLOUD_BG_URL,
          'text-sky-200',
          world8
        )}
      </div>
    </div>
  );
}
