import type { MountId } from './types';

export interface MountSpec {
  id: Exclude<MountId, 'none'>;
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
  speedMult: number;
  jumpBoost: number;
  extraAirJumps: number;
  canGlide: boolean;
  crushEnemies: boolean;
  bonusWebDamage: number;
  magnetBonus: number;
}

export const MOUNTS: MountSpec[] = [
  {
    id: 'moto',
    name: 'Spider-Moto Turbo',
    title: 'Monture Terrestre · 100 000 jetons',
    price: 100000,
    primary: '#dc2626',
    secondary: '#1d4ed8',
    accent: '#fbbf24',
    glowColor: '#f97316',
    powerName: 'Turbo Écrasement',
    powerDesc:
      "Fonce à toute allure sur les toits et les dunes en écrasant les ennemis sur ton passage grâce aux réacteurs dorsaux.",
    perkBullets: [
      'Vitesse de déplacement +45%',
      'Écrase les ennemis au contact à pleine vitesse',
      '+3 cœurs de vie supplémentaires',
      'Saut propulsé amélioré',
    ],
    bonusHp: 3,
    speedMult: 1.45,
    jumpBoost: 1.12,
    extraAirJumps: 0,
    canGlide: false,
    crushEnemies: true,
    bonusWebDamage: 0,
    magnetBonus: 40,
  },
  {
    id: 'jet',
    name: 'Planeur-Araignée',
    title: 'Monture Aérienne · 200 000 jetons',
    price: 200000,
    primary: '#0f172a',
    secondary: '#06b6d4',
    accent: '#f43f5e',
    glowColor: '#38bdf8',
    powerName: 'Vol Supersonique',
    powerDesc:
      "Plane librement dans les airs en maintenant Saut, enchaîne deux sauts aériens bonus et aspire tous les jetons à grande distance.",
    perkBullets: [
      'Vitesse +70% et vol plané (maintiens Saut)',
      '+2 sauts aériens supplémentaires',
      '+6 cœurs de vie et +2 dégâts de toile',
      'Aimant à jetons géant',
    ],
    bonusHp: 6,
    speedMult: 1.7,
    jumpBoost: 1.2,
    extraAirJumps: 2,
    canGlide: true,
    crushEnemies: true,
    bonusWebDamage: 2,
    magnetBonus: 180,
  },
  {
    id: 'trex',
    name: 'Spider-T-Rex',
    title: 'Monture Jurassique · 400 000 jetons',
    price: 400000,
    primary: '#dc2626',
    secondary: '#1e3a8a',
    accent: '#ffffff',
    glowColor: '#ef4444',
    powerName: 'Morsure Araignée',
    powerDesc:
      "Chevauche un T-Rex en costume de Spider-Man ! Écrase tout sur ton passage, bondis à travers le ciel jurassique et pulvérise les boss avec ses toiles surpuissantes.",
    perkBullets: [
      'Vitesse +85%, vol plané et +2 sauts aériens',
      '+12 cœurs de vie supplémentaires',
      '+5 dégâts de toile et écrasement dévastateur',
      'Aimant à jetons ultra-puissant',
    ],
    bonusHp: 12,
    speedMult: 1.85,
    jumpBoost: 1.32,
    extraAirJumps: 2,
    canGlide: true,
    crushEnemies: true,
    bonusWebDamage: 5,
    magnetBonus: 260,
  },
  {
    id: 'shark',
    name: 'Requin Spider-Man',
    title: 'Monture Aquatique · 750 000 jetons',
    price: 750000,
    primary: '#dc2626',
    secondary: '#1d4ed8',
    accent: '#22d3ee',
    glowColor: '#38bdf8',
    powerName: 'Torpille Araignée',
    powerDesc:
      "Surfe les abysses et les cieux sur un requin en costume de Spider-Man ! Vitesse fulgurante, crocs dévastateurs et vol aquatique.",
    perkBullets: [
      'Vitesse +100%, vol plané et +3 sauts aériens',
      '+16 cœurs de vie supplémentaires',
      '+8 dégâts de toile et écrasement ultime',
      'Aimant à jetons abyssal (340 px)',
    ],
    bonusHp: 16,
    speedMult: 2.0,
    jumpBoost: 1.38,
    extraAirJumps: 3,
    canGlide: true,
    crushEnemies: true,
    bonusWebDamage: 8,
    magnetBonus: 340,
  },
  {
    id: 'dragon',
    name: 'Dragon Araignée',
    title: 'Monture Volcanique · 1 000 000 jetons',
    price: 1000000,
    primary: '#b91c1c',
    secondary: '#1e1b4b',
    accent: '#fbbf24',
    glowColor: '#f97316',
    powerName: 'Souffle de Lave',
    powerDesc:
      "Vole au-dessus du volcan sur un dragon légendaire en armure Spider-Man ! Ailes gigantesques, vitesse maximale et écrasement brûlant.",
    perkBullets: [
      'Vitesse +115%, vol plané et +4 sauts aériens',
      '+22 cœurs de vie supplémentaires',
      '+12 dégâts de toile et écrasement enflammé',
      'Aimant à jetons volcanique (420 px)',
    ],
    bonusHp: 22,
    speedMult: 2.15,
    jumpBoost: 1.44,
    extraAirJumps: 4,
    canGlide: true,
    crushEnemies: true,
    bonusWebDamage: 12,
    magnetBonus: 420,
  },
  {
    id: 'lightning_sheep',
    name: 'Mouton Éclair',
    title: 'Monture Céleste · 1 250 000 jetons',
    price: 1250000,
    primary: '#f8fafc',
    secondary: '#0284c7',
    accent: '#facc15',
    glowColor: '#38bdf8',
    powerName: 'Charge de Foudre',
    powerDesc:
      "Bondis sur les nuages à dos d’un mouton électrisé ! Toison nuageuse survoltée, éclairs crépitants, vitesse divine et écrasement foudroyant.",
    perkBullets: [
      'Vitesse +130%, vol plané et +5 sauts aériens',
      '+26 cœurs de vie supplémentaires',
      '+16 dégâts de toile et écrasement électrique',
      'Aimant à jetons céleste (480 px)',
    ],
    bonusHp: 26,
    speedMult: 2.3,
    jumpBoost: 1.5,
    extraAirJumps: 5,
    canGlide: true,
    crushEnemies: true,
    bonusWebDamage: 16,
    magnetBonus: 480,
  },
  {
    id: 'falcon',
    name: 'Faucon',
    title: 'Monture Ailée · 1 500 000 jetons',
    price: 1500000,
    primary: '#92400e',
    secondary: '#fef3c7',
    accent: '#f59e0b',
    glowColor: '#fbbf24',
    powerName: 'Piqué Foudroyant',
    powerDesc:
      "Fends les cieux sur un faucon royal aux ailes dorées ! Plongées rapides, six sauts aériens et serres redoutables contre les ennemis.",
    perkBullets: [
      'Vitesse +142%, vol plané et +6 sauts aériens',
      '+28 cœurs de vie supplémentaires',
      '+18 dégâts de toile et piqué dévastateur',
      'Aimant à jetons royal (520 px)',
    ],
    bonusHp: 28,
    speedMult: 2.42,
    jumpBoost: 1.56,
    extraAirJumps: 6,
    canGlide: true,
    crushEnemies: true,
    bonusWebDamage: 18,
    magnetBonus: 520,
  },
  {
    id: 'unicorn',
    name: 'Licorne',
    title: 'Monture Enchantée · 1 800 000 jetons',
    price: 1800000,
    primary: '#fdf4ff',
    secondary: '#c084fc',
    accent: '#fde047',
    glowColor: '#f472b6',
    powerName: 'Galop Arc-en-Ciel',
    powerDesc:
      "Chevauche la légendaire Licorne de la Forêt Enchantée ! Crinière arc-en-ciel, corne d'or étincelante, vol féerique et puissance ultime.",
    perkBullets: [
      'Vitesse +155%, vol plané et +6 sauts aériens',
      '+32 cœurs de vie supplémentaires',
      '+22 dégâts de toile et charge magique',
      'Aimant à jetons féerique (600 px)',
    ],
    bonusHp: 32,
    speedMult: 2.55,
    jumpBoost: 1.62,
    extraAirJumps: 6,
    canGlide: true,
    crushEnemies: true,
    bonusWebDamage: 22,
    magnetBonus: 600,
  },
  {
    id: 'rocket',
    name: 'Fusée Araignée',
    title: 'Monture Spatiale · 2 200 000 jetons',
    price: 2200000,
    primary: '#e2e8f0',
    secondary: '#dc2626',
    accent: '#38bdf8',
    glowColor: '#f97316',
    powerName: 'Décollage Hyper-Vitesse',
    powerDesc:
      'Traverse la galaxie à bord d’une fusée spatiale rouge et argent ! Réacteur plasma incandescent, vol supersonique, 7 sauts aériens et écrasement météore.',
    perkBullets: [
      'Vitesse +172%, vol plané et +7 sauts aériens',
      '+38 cœurs de vie supplémentaires',
      '+25 dégâts de toile et choc supersonique',
      'Aimant à jetons orbital (680 px)',
    ],
    bonusHp: 38,
    speedMult: 2.72,
    jumpBoost: 1.72,
    extraAirJumps: 7,
    canGlide: true,
    crushEnemies: true,
    bonusWebDamage: 25,
    magnetBonus: 680,
  },
];

export function getMount(id: MountId): MountSpec | null {
  if (id === 'none') return null;
  return MOUNTS.find((m) => m.id === id) ?? null;
}
