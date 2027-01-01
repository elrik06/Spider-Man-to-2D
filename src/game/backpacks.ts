import type { BackpackId } from './types';

export interface BackpackSpec {
  id: Exclude<BackpackId, 'none'>;
  name: string;
  title: string;
  price: number;
  primary: string;
  secondary: string;
  accent: string;
  glowColor: string;
  powerName: string;
  powerDesc: string;
  perkBullets: string[];
  bonusHp: number;
  bonusWebDamage: number;
  bonusMeleeDamage: number;
  extraAirJumps: number;
  webRegenMult: number;
  magnetBonus: number;
}

export const BACKPACKS: BackpackSpec[] = [
  {
    id: 'normal',
    name: 'Sac à dos Classique',
    title: 'Sac Normal · 5 000 jetons',
    price: 5000,
    primary: '#3b82f6',
    secondary: '#1e3a8a',
    accent: '#fbbf24',
    glowColor: '#60a5fa',
    powerName: 'Kit du Lycéen',
    powerDesc:
      "Un sac à dos simple et solide de Peter Parker pour transporter des cartouches de toile de rechange.",
    perkBullets: [
      '+1 cœur de vie supplémentaire',
      'Régénération de toile +10%',
      'Aimant à jetons +40 px',
    ],
    bonusHp: 1,
    bonusWebDamage: 0,
    bonusMeleeDamage: 0,
    extraAirJumps: 0,
    webRegenMult: 1.1,
    magnetBonus: 40,
  },
  {
    id: 'spiderman',
    name: 'Sac Spider-Man',
    title: 'Style Spider-Man · 15 000 jetons',
    price: 15000,
    primary: '#dc2626',
    secondary: '#1d4ed8',
    accent: '#f8fafc',
    glowColor: '#ef4444',
    powerName: 'Cartouches Araignée',
    powerDesc:
      "Un sac rouge et bleu orné de toiles et de l'araignée noire, pensé pour booster tes tirs de toile.",
    perkBullets: [
      '+2 cœurs de vie supplémentaires',
      '+1 dégât de toile',
      'Régénération de toile +20% et aimant +80 px',
    ],
    bonusHp: 2,
    bonusWebDamage: 1,
    bonusMeleeDamage: 0,
    extraAirJumps: 0,
    webRegenMult: 1.2,
    magnetBonus: 80,
  },
  {
    id: 'venom',
    name: 'Sac Venom',
    title: 'Symbiote Venom · 40 000 jetons',
    price: 40000,
    primary: '#090d16',
    secondary: '#1e293b',
    accent: '#f8fafc',
    glowColor: '#a855f7',
    powerName: 'Réserve Symbiotique',
    powerDesc:
      "Un sac noir vivant parcouru de vrilles symbiotiques qui décuplent ta force au corps à corps.",
    perkBullets: [
      '+4 cœurs de vie supplémentaires',
      '+3 dégâts de toile et +2 dégâts mêlée',
      'Régénération de toile +30% et aimant +120 px',
    ],
    bonusHp: 4,
    bonusWebDamage: 3,
    bonusMeleeDamage: 2,
    extraAirJumps: 0,
    webRegenMult: 1.3,
    magnetBonus: 120,
  },
  {
    id: 'docock',
    name: 'Sac Dr Octopus',
    title: 'Dr Octopus · 90 000 jetons',
    price: 90000,
    primary: '#475569',
    secondary: '#0f172a',
    accent: '#facc15',
    glowColor: '#eab308',
    powerName: 'Tentacules Mécaniques',
    powerDesc:
      "Quatre bras robotiques articulés sortent directement du sac pour t'aider à bondir et frapper plus fort.",
    perkBullets: [
      '+6 cœurs de vie supplémentaires',
      '+5 dégâts de toile et +4 dégâts mêlée',
      '+1 saut aérien et aimant +160 px',
    ],
    bonusHp: 6,
    bonusWebDamage: 5,
    bonusMeleeDamage: 4,
    extraAirJumps: 1,
    webRegenMult: 1.35,
    magnetBonus: 160,
  },
  {
    id: 'gwen',
    name: 'Sac Gwen (Ghost-Spider)',
    title: 'Spider-Gwen · 180 000 jetons',
    price: 180000,
    primary: '#f8fafc',
    secondary: '#0f172a',
    accent: '#f472b6',
    glowColor: '#ec4899',
    powerName: 'Élan du Multivers',
    powerDesc:
      "Le sac ultime blanc, noir et rose néon inspiré de Gwen Stacy. Agilité maximale et toiles survoltées !",
    perkBullets: [
      '+8 cœurs de vie supplémentaires',
      '+7 dégâts de toile et +5 dégâts mêlée',
      '+1 saut aérien, toile +45% et aimant +220 px',
    ],
    bonusHp: 8,
    bonusWebDamage: 7,
    bonusMeleeDamage: 5,
    extraAirJumps: 1,
    webRegenMult: 1.45,
    magnetBonus: 220,
  },
  {
    id: 'zeus',
    name: 'Sac Zeus',
    title: 'Olympe · 350 000 jetons',
    price: 350000,
    primary: '#f8fafc',
    secondary: '#0369a1',
    accent: '#facc15',
    glowColor: '#38bdf8',
    powerName: 'Égide du Tonnerre',
    powerDesc:
      "Le sac divin blanc et or forgé sur le mont Olympe ! Il concentre la foudre de Zeus pour surcharger tes toiles et tes bonds.",
    perkBullets: [
      '+12 cœurs de vie supplémentaires',
      '+10 dégâts de toile et +8 dégâts mêlée',
      '+2 sauts aériens, toile +60% et aimant +300 px',
    ],
    bonusHp: 12,
    bonusWebDamage: 10,
    bonusMeleeDamage: 8,
    extraAirJumps: 2,
    webRegenMult: 1.6,
    magnetBonus: 300,
  },
  {
    id: 'flower',
    name: 'Sac Fleur',
    title: 'Forêt Enchantée · 500 000 jetons',
    price: 500000,
    primary: '#f472b6',
    secondary: '#065f46',
    accent: '#fde047',
    glowColor: '#f9a8d4',
    powerName: 'Floraison Magique',
    powerDesc:
      "Un sac féerique orné de pétales lumineux et de lianes d'émeraude ! Il diffuse la magie de la Forêt Enchantée pour décupler ta puissance et ton agilité.",
    perkBullets: [
      '+15 cœurs de vie supplémentaires',
      '+13 dégâts de toile et +10 dégâts mêlée',
      '+2 sauts aériens, toile +75% et aimant +360 px',
    ],
    bonusHp: 15,
    bonusWebDamage: 13,
    bonusMeleeDamage: 10,
    extraAirJumps: 2,
    webRegenMult: 1.75,
    magnetBonus: 360,
  },
  {
    id: 'pack2027',
    name: 'Sac 2027',
    title: 'Édition Nouvel An · 650 000 jetons',
    price: 650000,
    primary: '#0f172a',
    secondary: '#1e293b',
    accent: '#facc15',
    glowColor: '#22d3ee',
    powerName: 'Propulseur 2027',
    powerDesc:
      "Le sac futuriste du Nouvel An en obsidienne, or champagne et néon cyan ! Il diffuse l'énergie festive de 2027 pour booster ta vie, tes toiles et tes bonds.",
    perkBullets: [
      '+18 cœurs de vie supplémentaires',
      '+15 dégâts de toile et +12 dégâts mêlée',
      '+2 sauts aériens, toile +90% et aimant +420 px',
    ],
    bonusHp: 18,
    bonusWebDamage: 15,
    bonusMeleeDamage: 12,
    extraAirJumps: 2,
    webRegenMult: 1.9,
    magnetBonus: 420,
  },
  {
    id: 'alien_pack',
    name: 'Sac Alien',
    title: 'Planète Extraterrestre · 750 000 jetons',
    price: 750000,
    primary: '#581c87',
    secondary: '#10b981',
    accent: '#a3e635',
    glowColor: '#4ade80',
    powerName: 'Symbiose Xéno',
    powerDesc:
      'Un bio-sac extraterrestre violet et vert néon avec un œil lumineux vivant et des mini-tentacules ! Il décuple ton énergie plasma et ta puissance de combat.',
    perkBullets: [
      '+21 cœurs de vie supplémentaires',
      '+18 dégâts de toile et +14 dégâts mêlée',
      '+3 sauts aériens, toile +110% et aimant +480 px',
    ],
    bonusHp: 21,
    bonusWebDamage: 18,
    bonusMeleeDamage: 14,
    extraAirJumps: 3,
    webRegenMult: 2.1,
    magnetBonus: 480,
  },
];

export function getBackpack(id: BackpackId): BackpackSpec | null {
  if (id === 'none') return null;
  return BACKPACKS.find((b) => b.id === id) ?? null;
}
