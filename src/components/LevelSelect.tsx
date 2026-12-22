import { ArrowLeft, Lock, Skull, Star, Unlock } from 'lucide-react';
import { LEVEL_METADATA } from '../game/levels';
import { CITY_BG_URL, DESERT_BG_URL, JUNGLE_BG_URL, SNOW_BG_URL } from '../game/renderer';
import type { SaveData } from '../game/types';

interface LevelSelectProps {
  save: SaveData;
  onSelectLevel: (id: number) => void;
  onToggleUnlockAll: () => void;
  onBack: () => void;
}

export function LevelSelect({ save, onSelectLevel, onToggleUnlockAll, onBack }: LevelSelectProps) {
  const world1 = LEVEL_METADATA.slice(0, 10);
  const world2 = LEVEL_METADATA.slice(10, 20);
  const world3 = LEVEL_METADATA.slice(20, 30);
  const world4 = LEVEL_METADATA.slice(30, 40);
  const totalStars = Object.values(save.records).reduce((a, r) => a + r.stars, 0);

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
          const bossShort = lv.name
            .replace('Arène du ', '')
            .replace('Le Nid du ', '')
            .replace('Le Trône du ', '')
            .replace('La Citadelle du ', 'Le Scorpion de Sable · ');

          return (
            <button
              key={lv.id}
              type="button"
              disabled={!unlocked}
              onClick={() => onSelectLevel(lv.id)}
              className={`group relative flex flex-col justify-between text-left p-3 rounded-lg border transition-all duration-150 min-h-[96px] ${
                unlocked
                  ? isBoss
                    ? 'bg-rose-950/55 border-rose-500/50 hover:bg-rose-900/60 hover:border-rose-400 cursor-pointer'
                    : 'bg-slate-800/75 border-white/10 hover:bg-slate-700/80 hover:border-white/30 cursor-pointer'
                  : 'bg-slate-950/60 border-white/5 opacity-55 cursor-not-allowed'
              }`}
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
              type="button"
              onClick={onBack}
              className="w-10 h-10 flex items-center justify-center rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-200 transition-colors cursor-pointer"
              aria-label="Retour au menu"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h2 className="font-display text-4xl font-bold tracking-wide text-white leading-none">
                Carte des 40 niveaux
              </h2>
              <div className="mt-1 flex items-center gap-2 text-xs text-slate-400 tabular-nums">
                <span>Étoiles : {totalStars}/120</span>
                <span aria-hidden="true">·</span>
                <span>Score total : {save.totalScore.toLocaleString('fr-FR')} pts</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleUnlockAll}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              save.unlockAll
                ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                : 'bg-slate-900 border-white/15 text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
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
          'Niveaux 31 à 40 · Boss final : Le Scorpion de Sable',
          DESERT_BG_URL,
          'text-amber-300',
          world4
        )}
      </div>
    </div>
  );
}
