import { useEffect, useState } from 'react';
import { ChevronRight, RotateCcw, Trophy } from 'lucide-react';
import {
  ALIEN_BG_URL,
  AQUATIC_BG_URL,
  CHRISTMAS_BG_URL,
  CITY_BG_URL,
  CLOUD_BG_URL,
  DESERT_BG_URL,
  FOREST_BG_URL,
  JUNGLE_BG_URL,
  JURASSIC_BG_URL,
  SNOW_BG_URL,
  TITLE_ART_URL,
  VOLCANO_BG_URL,
} from '../game/renderer';
import type { LevelSummary } from '../game/types';

export type StoryMode =
  | 'intro'
  | 'biome_transition'
  | 'biome_transition_2'
  | 'biome_transition_3'
  | 'biome_transition_4'
  | 'biome_transition_5'
  | 'biome_transition_6'
  | 'biome_transition_7'
  | 'biome_transition_8'
  | 'biome_transition_9'
  | 'biome_transition_10'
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
    kicker: 'Mission · 110 Niveaux',
    title: 'Onze mondes à traverser',
    text: "Enfile le masque de Spider-Man. Traverse la ville au crépuscule, la jungle nocturne, la neige, le désert, le Jurassique, la cité aquatique, le volcan, les nuages, la forêt enchantée, le monde de Noël et la planète extraterrestre.",
    image: CITY_BG_URL,
    accent: 'text-rose-300',
  },
  {
    kicker: 'Dernier Espoir',
    title: 'Rends la galaxie libre',
    text: "Tes tenues légendaires — dont Spider-Man Astronaute et 2027 —, tes sacs à dos — dont le Sac Alien — et tes montures — dont la Fusée Araignée — décideront du sort de l'univers.",
    image: ALIEN_BG_URL,
    accent: 'text-lime-300',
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
    text: "Enfourche tes montures, franchis les arches de grès et affronte le redoutable Scorpion de Sable.",
    image: DESERT_BG_URL,
    accent: 'text-amber-300',
  },
];

const TRANSITION_4_PANELS: StoryPanel[] = [
  {
    kicker: 'Monde 4 Terminé',
    title: 'Le Scorpion de Sable est vaincu',
    text: "Une faille temporelle s'ouvre sous les dunes dorées et projette Spider-Man des millions d'années en arrière, au cœur d'une vallée volcanique préhistorique.",
    image: DESERT_BG_URL,
    accent: 'text-amber-300',
  },
  {
    kicker: 'Changement de Biome · Niveaux 41 à 50',
    title: 'Le Jurassique',
    text: "Fougères géantes, fossiles et coulées de lave t'attendent ! Au fond du cratère rugit Le T-Rex.",
    image: JURASSIC_BG_URL,
    accent: 'text-orange-300',
  },
];

const TRANSITION_5_PANELS: StoryPanel[] = [
  {
    kicker: 'Monde 5 Terminé',
    title: 'Le T-Rex est vaincu',
    text: "Le volcan s'apaise, mais l'océan se déchaîne au pied de la falaise. Une immense cité engloutie s'illumine sous les vagues turquoise.",
    image: JURASSIC_BG_URL,
    accent: 'text-orange-300',
  },
  {
    kicker: 'Changement de Biome · Niveaux 51 à 60',
    title: 'La Cité Aquatique',
    text: "Méduses électriques, récifs coralliens et épaves t'attendent ! Dans les abysses rôde Le Requin Venom.",
    image: AQUATIC_BG_URL,
    accent: 'text-cyan-300',
  },
];

const TRANSITION_6_PANELS: StoryPanel[] = [
  {
    kicker: 'Monde 6 Terminé',
    title: 'Le Requin Venom est vaincu',
    text: "Les eaux s'apaisent enfin, mais une colonne de fumée noire s'élève à l'horizon. Un volcan en fusion ouvre ses portes sur le dernier défi.",
    image: AQUATIC_BG_URL,
    accent: 'text-cyan-300',
  },
  {
    kicker: 'Changement de Biome · Niveaux 61 à 70',
    title: 'Le Monde du Volcan',
    text: "Plateformes d'obsidienne, rivières de lave et cendres brûlantes ! Au sommet du cratère attend Le Dragon de Lave.",
    image: VOLCANO_BG_URL,
    accent: 'text-orange-400',
  },
];

const TRANSITION_7_PANELS: StoryPanel[] = [
  {
    kicker: 'Monde 7 Terminé',
    title: 'Le Dragon de Lave est vaincu',
    text: "Les flammes du cratère s'éteignent, mais un gigantesque escalier de nuages dorés perce le ciel. La foudre gronde tout en haut de l'Olympe.",
    image: VOLCANO_BG_URL,
    accent: 'text-orange-400',
  },
  {
    kicker: 'Changement de Biome · Niveaux 71 à 80',
    title: 'Le Royaume des Nuages',
    text: "Colonnes de marbre, nuages électrisés et arcs de foudre ! Tout en haut sur son trône céleste attend Zeus.",
    image: CLOUD_BG_URL,
    accent: 'text-sky-200',
  },
];

const TRANSITION_8_PANELS: StoryPanel[] = [
  {
    kicker: 'Monde 8 Terminé',
    title: 'Zeus est vaincu',
    text: "La tempête de l’Olympe se dissipe enfin et révèle au loin un sanctuaire magique baigné de lucioles et de poussière d’étoiles.",
    image: CLOUD_BG_URL,
    accent: 'text-sky-200',
  },
  {
    kicker: 'Changement de Biome · Niveaux 81 à 90',
    title: 'La Forêt Enchantée',
    text: "Champignons lumineux, lianes magiques et ronces féeriques ! Au cœur du Bosquet sacré attend Le Hérisson Enchanté.",
    image: FOREST_BG_URL,
    accent: 'text-emerald-200',
  },
];

const TRANSITION_9_PANELS: StoryPanel[] = [
  {
    kicker: 'Monde 9 Terminé',
    title: 'Le Hérisson Enchanté est vaincu',
    text: "La Forêt Enchantée retrouve son calme… mais tout au nord, sous une aurore boréale éclatante, le village du Père Noël a été pris d’assaut !",
    image: FOREST_BG_URL,
    accent: 'text-emerald-200',
  },
  {
    kicker: 'Changement de Biome · Niveaux 91 à 100',
    title: 'Le Monde de Noël',
    text: "Chalets enneigés, ponts de sucre d’orge et sapins illuminés ! Affronte le redoutable Lutin Gobelin pour protéger le village.",
    image: CHRISTMAS_BG_URL,
    accent: 'text-rose-200',
  },
];

const TRANSITION_10_PANELS: StoryPanel[] = [
  {
    kicker: 'Monde 10 Terminé',
    title: 'Le Lutin Gobelin est vaincu',
    text: "Noël est sauvé… mais un faisceau lumineux venu de l’espace fend l’aurore boréale ! Une flotte extraterrestre emporte Spider-Man vers une planète inconnue.",
    image: CHRISTMAS_BG_URL,
    accent: 'text-rose-200',
  },
  {
    kicker: 'Changement de Biome · Niveaux 101 à 110',
    title: 'Planète Extraterrestre',
    text: "Champignons bioluminescents, cristaux néon et soucoupes volantes ! Enfile la tenue Astronaute, équipe le Sac Alien et la Fusée Araignée pour défier Le Seigneur Alien.",
    image: ALIEN_BG_URL,
    accent: 'text-lime-300',
  },
];

const ENDING_PANELS: StoryPanel[] = [
  {
    kicker: 'Fin · Le Seigneur Alien est vaincu',
    title: 'La Terre et la galaxie sont sauvées !',
    text: "Après cent dix niveaux d'acrobaties à travers onze mondes, la soucoupe du Seigneur Alien s'incline face à Spider-Man. Tous les mondes respirent enfin !",
    image: ALIEN_BG_URL,
    accent: 'text-lime-300',
  },
  {
    kicker: 'Épilogue',
    title: 'Héros de tous les mondes',
    text: "Des gratte-ciel de Manhattan jusqu'aux étoiles lointaines, une silhouette veille toujours en silence sur la Métropole et au-delà.",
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
      : mode === 'biome_transition_4'
      ? TRANSITION_4_PANELS
      : mode === 'biome_transition_5'
      ? TRANSITION_5_PANELS
      : mode === 'biome_transition_6'
      ? TRANSITION_6_PANELS
      : mode === 'biome_transition_7'
      ? TRANSITION_7_PANELS
      : mode === 'biome_transition_8'
      ? TRANSITION_8_PANELS
      : mode === 'biome_transition_9'
      ? TRANSITION_9_PANELS
      : mode === 'biome_transition_10'
      ? TRANSITION_10_PANELS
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
      : mode === 'biome_transition_4'
      ? 'Entrer dans le Jurassique'
      : mode === 'biome_transition_5'
      ? 'Plonger dans l’Océan'
      : mode === 'biome_transition_6'
      ? 'Entrer dans le Volcan'
      : mode === 'biome_transition_7'
      ? 'Monter dans les Nuages'
      : mode === 'biome_transition_8'
      ? 'Entrer dans la Forêt Enchantée'
      : mode === 'biome_transition_9'
      ? 'Entrer dans le Monde de Noël'
      : mode === 'biome_transition_10'
      ? 'Atterrir sur la Planète Alien'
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
              <span>Étoiles : {totalStars} / 330</span>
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
