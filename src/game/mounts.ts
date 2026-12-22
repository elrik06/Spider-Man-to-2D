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
];

export function getMount(id: MountId): MountSpec | null {
  if (id === 'none') return null;
  return MOUNTS.find((m) => m.id === id) ?? null;
}
