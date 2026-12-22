import { useEffect, useState } from 'react';
import { ChevronRight, RotateCcw, Trophy } from 'lucide-react';
import { CITY_BG_URL, DESERT_BG_URL, JUNGLE_BG_URL, SNOW_BG_URL, TITLE_ART_URL } from '../game/renderer';
import type { LevelSummary } from '../game/types';

export type StoryMode =
  | 'intro'
  | 'biome_transition'
  | 'biome_transition_2'
  | 'biome_transition_3'
  | 'ending';

interface StoryPanel {
  kicker: string;
  title: string;
  text: string;
  image: string;
  accent: string;
}

const INTRO_PANELS: StoryPanel[] = [
  {
    kicker: 'Acte I · Le Crépuscule de New York',
    title: 'La ville est sous contrôle',
    text: "Au coucher du soleil, des drones armés envahissent les toits de Manhattan. Le Bouffon Noir a verrouillé les dix quartiers hauts pour prendre le contrôle de la métropole.",
    image: TITLE_ART_URL,
    accent: 'text-amber-300',
  },
  {
    kicker: 'Mission · 40 Niveaux',
    title: 'Quatre mondes à traverser',
    text: "Enfile le masque de Spider-Man. Traverse la ville au crépuscule, la jungle urbaine de nuit, la métropole enneigée puis le désert brûlant pour vaincre les quatre grands boss.",
    image: CITY_BG_URL,
    accent: 'text-rose-300',
  },
  {
    kicker: 'Dernier Espoir',
    title: 'Rends la ville à ses habitants',
    text: "Tes réflexes d'araignée, tes toiles, tes costumes et tes montures décideront du sort de New York. L'aventure commence maintenant.",
    image: DESERT_BG_URL,
    accent: 'text-amber-300',
  },
];

const TRANSITION_PANELS: StoryPanel[] = [
  {
    kicker: 'Monde 1 Terminé',
    title: 'Le Bouffon Noir est vaincu',
    text: "Les toits de Manhattan respirent enfin… mais juste avant de disparaître dans la brume, le planeur du Bouffon laisse échapper une balise pointant vers le nord.",
    image: CITY_BG_URL,
    accent: 'text-amber-300',
  },
  {
    kicker: 'Changement de Biome · Niveaux 11 à 20',
    title: 'La Jungle Urbaine de Nuit',
    text: "Des lianes géantes et une flore bioluminescente ont englouti tout un quartier abandonné sous la lune. Au cœur de ce nid attend Le Chasseur Venimeux.",
    image: JUNGLE_BG_URL,
    accent: 'text-emerald-300',
  },
];

const TRANSITION_2_PANELS: StoryPanel[] = [
  {
    kicker: 'Monde 2 Terminé',
    title: 'Le Chasseur Venimeux recule',
    text: "La canopée nocturne s'apaise, mais le ciel vire soudain au blanc glacial. Une tempête artificielle recouvre les gratte-ciel du centre-ville.",
    image: JUNGLE_BG_URL,
    accent: 'text-emerald-300',
  },
  {
    kicker: 'Changement de Biome · Niveaux 21 à 30',
    title: 'La Métropole Enneigée',
    text: "Gare aux plaques de glace et aux stalactites ! Au sommet de la citadelle blanche attend Le Colosse de Givre.",
    image: SNOW_BG_URL,
    accent: 'text-sky-300',
  },
];

const TRANSITION_3_PANELS: StoryPanel[] = [
  {
    kicker: 'Monde 3 Terminé',
    title: 'Le Colosse de Givre s’effondre',
    text: "Le blizzard se retire enfin, mais une chaleur brûlante surgit au loin : un immense désert de dunes et de canyons dissimule la dernière forteresse ennemie.",
    image: SNOW_BG_URL,
    accent: 'text-sky-300',
  },
  {
    kicker: 'Changement de Biome · Niveaux 31 à 40',
    title: 'Le Désert Brûlant',
    text: "Enfourche tes montures, franchis les arches de grès et affronte le redoutable boss final : Le Scorpion de Sable.",
    image: DESERT_BG_URL,
    accent: 'text-amber-300',
  },
];

const ENDING_PANELS: StoryPanel[] = [
  {
    kicker: 'Fin · Le Scorpion de Sable est vaincu',
    title: 'La paix règne enfin sur tous les mondes',
    text: "Après quarante niveaux d'acrobaties à travers la ville, la jungle nocturne, la neige et le désert, la citadelle du Scorpion tombe en poussière.",
    image: DESERT_BG_URL,
    accent: 'text-amber-300',
  },
  {
    kicker: 'Épilogue',
    title: 'New York est libre grâce à toi',
    text: "Le soleil brille de nouveau sur la métropole. Quelque part entre les gratte-ciel, une silhouette rouge et bleue veille toujours en silence.",
    image: TITLE_ART_URL,
    accent: 'text-amber-300',
  },
];

interface StoryOverlayProps {
  mode: StoryMode;
  finalSummary?: LevelSummary | null;
  totalScore?: number;
  totalStars?: number;
  advanceTick?: number;
  skipTick?: number;
  onFinish: () => void;
  onLevelSelect?: () => void;
}

export function StoryOverlay({
  mode,
  finalSummary,
  totalScore = 0,
  totalStars = 0,
  advanceTick = 0,
  skipTick = 0,
  onFinish,
  onLevelSelect,
}: StoryOverlayProps) {
  const panels =
    mode === 'intro'
      ? INTRO_PANELS
      : mode === 'biome_transition'
      ? TRANSITION_PANELS
      : mode === 'biome_transition_2'
      ? TRANSITION_2_PANELS
      : mode === 'biome_transition_3'
      ? TRANSITION_3_PANELS
      : ENDING_PANELS;

  const [idx, setIdx] = useState(0);
  const isLast = idx === panels.length - 1;
  const panel = panels[idx];

  useEffect(() => {
    setIdx(0);
  }, [mode]);

  useEffect(() => {
    if (advanceTick === 0) return;
    if (isLast) onFinish();
    else setIdx((i) => Math.min(panels.length - 1, i + 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [advanceTick]);

  useEffect(() => {
    if (skipTick === 0) return;
    onFinish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skipTick]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        if (isLast) onFinish();
        else setIdx((i) => Math.min(panels.length - 1, i + 1));
      } else if (e.code === 'Escape') {
        onFinish();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isLast, onFinish, panels.length]);

  const handleNext = () => {
    if (isLast) onFinish();
    else setIdx((i) => Math.min(panels.length - 1, i + 1));
  };

  const finalLabel =
    mode === 'biome_transition'
      ? 'Entrer dans la Jungle'
      : mode === 'biome_transition_2'
      ? 'Entrer dans la Neige'
      : mode === 'biome_transition_3'
      ? 'Entrer dans le Désert'
      : 'Commencer le niveau 1';

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950 p-4 sm:p-8">
      <div className="relative w-full max-w-5xl aspect-[16/9] max-h-[82vh] rounded-xl overflow-hidden border border-white/15 comic-shadow bg-slate-900">
        <img
          src={panel.image}
          alt={panel.title}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-slate-950/15" />
        <div className="absolute inset-0 halftone-overlay pointer-events-none" />

        {/* Progress bars */}
        <div className="absolute top-5 left-6 right-6 flex items-center gap-2">
          {panels.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors duration-200 ${
                i <= idx ? 'bg-rose-500' : 'bg-white/20'
              }`}
            />
          ))}
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 flex flex-col gap-4">
          <div className={`text-sm font-medium ${panel.accent}`}>{panel.kicker}</div>
          <h2 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-white comic-text-shadow leading-none max-w-2xl">
            {panel.title}
          </h2>
          <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
            {panel.text}
          </p>

          {/* Final Stats on Ending last slide */}
          {mode === 'ending' && isLast && (
            <div className="flex flex-wrap items-center gap-6 pt-2 text-sm text-slate-200 tabular-nums">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-300" />
                <span>Score total : {totalScore.toLocaleString('fr-FR')} pts</span>
              </div>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span>Étoiles : {totalStars} / 120</span>
              {finalSummary && (
                <>
                  <span aria-hidden="true" className="text-white/30">·</span>
                  <span>
                    Temps boss final : {Math.floor(finalSummary.time / 60)}:
                    {String(Math.floor(finalSummary.time % 60)).padStart(2, '0')}
                  </span>
                </>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {mode !== 'ending' ? (
              <button
                type="button"
                onClick={onFinish}
                className="text-sm text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                Passer l’histoire
              </button>
            ) : (
              <button
                type="button"
                onClick={onLevelSelect ?? onFinish}
                className="text-sm text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                Choisir un niveau
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-6 py-3 bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer comic-shadow"
            >
              {mode === 'ending' && isLast ? (
                <>
                  <RotateCcw className="w-4 h-4" />
                  <span>Rejouer</span>
                </>
              ) : isLast ? (
                <>
                  <span>{finalLabel}</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>Suivant</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
