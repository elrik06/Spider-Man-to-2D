import type {
  BiomeId,
  Checkpoint,
  Enemy,
  EnemyKind,
  Hazard,
  LevelDef,
  Pickup,
  Platform,
  PlatformKind,
  SwingAnchor,
} from './types';

interface LevelMeta {
  id: number;
  name: string;
  subtitle: string;
  isBoss?: boolean;
  bossKind?: 'goblin' | 'hunter' | 'frost' | 'scorpion' | 'trex' | 'venomshark' | 'dragon' | 'zeus' | 'hedgehog' | 'goblin_elf' | 'alien_overlord';
  segments: number;
  gapScale: number;
  verticality: number;
  enemyDensity: number;
  movingRatio: number;
  crumbleRatio: number;
  hazardRatio: number;
  swingHeavy: boolean;
  parTime: number;
}

export const LEVEL_METADATA: LevelMeta[] = [
  // MONDE 1 : LA VILLE (Niveaux 1 à 10)
  {
    id: 1,
    name: 'Les Toits de Manhattan',
    subtitle: 'Première patrouille au crépuscule',
    segments: 7,
    gapScale: 0.72,
    verticality: 0.45,
    enemyDensity: 0.45,
    movingRatio: 0,
    crumbleRatio: 0,
    hazardRatio: 0,
    swingHeavy: false,
    parTime: 48,
  },
  {
    id: 2,
    name: "L'Avenue des Grues",
    subtitle: 'Ascenseurs d’acier et balanciers',
    segments: 8,
    gapScale: 0.85,
    verticality: 0.6,
    enemyDensity: 0.55,
    movingRatio: 0.25,
    crumbleRatio: 0,
    hazardRatio: 0.1,
    swingHeavy: true,
    parTime: 56,
  },
  {
    id: 3,
    name: "Le Château d'Eau",
    subtitle: 'Montée entre les façades de brique',
    segments: 8,
    gapScale: 0.82,
    verticality: 0.85,
    enemyDensity: 0.6,
    movingRatio: 0.15,
    crumbleRatio: 0.1,
    hazardRatio: 0.15,
    swingHeavy: false,
    parTime: 60,
  },
  {
    id: 4,
    name: 'Sauts de Gratte-Ciel',
    subtitle: 'Enchaîne les toiles dans le vent',
    segments: 9,
    gapScale: 1.05,
    verticality: 0.65,
    enemyDensity: 0.6,
    movingRatio: 0.15,
    crumbleRatio: 0.1,
    hazardRatio: 0.1,
    swingHeavy: true,
    parTime: 64,
  },
  {
    id: 5,
    name: 'Le Pont Suspendu',
    subtitle: 'Drones en formation au-dessus du vide',
    segments: 9,
    gapScale: 0.95,
    verticality: 0.55,
    enemyDensity: 0.78,
    movingRatio: 0.28,
    crumbleRatio: 0.12,
    hazardRatio: 0.2,
    swingHeavy: true,
    parTime: 68,
  },
  {
    id: 6,
    name: 'Les Enseignes Rouges',
    subtitle: 'Évite les câbles haute tension',
    segments: 10,
    gapScale: 0.92,
    verticality: 0.75,
    enemyDensity: 0.8,
    movingRatio: 0.2,
    crumbleRatio: 0.18,
    hazardRatio: 0.36,
    swingHeavy: false,
    parTime: 72,
  },
  {
    id: 7,
    name: 'Le Quartier des Docks',
    subtitle: 'Échafaudages fragiles et tourelles',
    segments: 10,
    gapScale: 0.98,
    verticality: 0.7,
    enemyDensity: 0.9,
    movingRatio: 0.22,
    crumbleRatio: 0.3,
    hazardRatio: 0.28,
    swingHeavy: true,
    parTime: 76,
  },
  {
    id: 8,
    name: 'Course du Crépuscule',
    subtitle: 'Vitesse maximale sur les toiles',
    segments: 11,
    gapScale: 1.12,
    verticality: 0.8,
    enemyDensity: 0.85,
    movingRatio: 0.26,
    crumbleRatio: 0.18,
    hazardRatio: 0.25,
    swingHeavy: true,
    parTime: 78,
  },
  {
    id: 9,
    name: "La Tour de l'Horloge",
    subtitle: 'Dernière ligne droite avant le Bouffon',
    segments: 11,
    gapScale: 1.05,
    verticality: 0.95,
    enemyDensity: 1.0,
    movingRatio: 0.28,
    crumbleRatio: 0.25,
    hazardRatio: 0.35,
    swingHeavy: true,
    parTime: 86,
  },
  {
    id: 10,
    name: 'Arène du Bouffon Noir',
    subtitle: 'Boss du Monde 1 · La Ville',
    isBoss: true,
    bossKind: 'goblin',
    segments: 1,
    gapScale: 0,
    verticality: 0,
    enemyDensity: 0,
    movingRatio: 0,
    crumbleRatio: 0,
    hazardRatio: 0,
    swingHeavy: true,
    parTime: 90,
  },

  // MONDE 2 : LA JUNGLE URBAINE DE NUIT (Niveaux 11 à 20)
  {
    id: 11,
    name: "L'Entrée du Dôme Vert",
    subtitle: 'La nature reprend la ville endormie',
    segments: 8,
    gapScale: 0.88,
    verticality: 0.65,
    enemyDensity: 0.72,
    movingRatio: 0.15,
    crumbleRatio: 0.12,
    hazardRatio: 0.2,
    swingHeavy: true,
    parTime: 62,
  },
  {
    id: 12,
    name: 'Les Lianes de Métro',
    subtitle: 'Balance-toi sous la voûte lunaire',
    segments: 9,
    gapScale: 1.02,
    verticality: 0.75,
    enemyDensity: 0.78,
    movingRatio: 0.22,
    crumbleRatio: 0.12,
    hazardRatio: 0.25,
    swingHeavy: true,
    parTime: 68,
  },
  {
    id: 13,
    name: 'La Cathédrale de Mousse',
    subtitle: 'Ruines vertigineuses baignées de brume',
    segments: 10,
    gapScale: 0.96,
    verticality: 0.95,
    enemyDensity: 0.84,
    movingRatio: 0.2,
    crumbleRatio: 0.24,
    hazardRatio: 0.26,
    swingHeavy: false,
    parTime: 74,
  },
  {
    id: 14,
    name: 'Brume et Chasseurs',
    subtitle: 'Des rôdeurs bondissent dans l’ombre',
    segments: 10,
    gapScale: 1.0,
    verticality: 0.75,
    enemyDensity: 0.96,
    movingRatio: 0.22,
    crumbleRatio: 0.18,
    hazardRatio: 0.3,
    swingHeavy: true,
    parTime: 78,
  },
  {
    id: 15,
    name: 'Les Serres Suspendues',
    subtitle: 'Bassins acides et passerelles mouvantes',
    segments: 11,
    gapScale: 1.02,
    verticality: 0.85,
    enemyDensity: 0.92,
    movingRatio: 0.34,
    crumbleRatio: 0.22,
    hazardRatio: 0.38,
    swingHeavy: true,
    parTime: 84,
  },
  {
    id: 16,
    name: 'Le Viaduc Sauvage',
    subtitle: 'Grandes traversées nocturnes',
    segments: 11,
    gapScale: 1.15,
    verticality: 0.8,
    enemyDensity: 0.95,
    movingRatio: 0.25,
    crumbleRatio: 0.2,
    hazardRatio: 0.3,
    swingHeavy: true,
    parTime: 86,
  },
  {
    id: 17,
    name: 'La Canopée Brisée',
    subtitle: 'Béton friable et embuscades',
    segments: 12,
    gapScale: 1.05,
    verticality: 0.9,
    enemyDensity: 1.0,
    movingRatio: 0.26,
    crumbleRatio: 0.34,
    hazardRatio: 0.35,
    swingHeavy: true,
    parTime: 90,
  },
  {
    id: 18,
    name: "L'Allée des Lucioles",
    subtitle: 'Voltige sous les spores lumineuses',
    segments: 12,
    gapScale: 1.15,
    verticality: 0.88,
    enemyDensity: 1.02,
    movingRatio: 0.28,
    crumbleRatio: 0.25,
    hazardRatio: 0.38,
    swingHeavy: true,
    parTime: 94,
  },
  {
    id: 19,
    name: 'Les Racines du Nid',
    subtitle: 'Dernier rempart avant le Chasseur',
    segments: 12,
    gapScale: 1.12,
    verticality: 0.96,
    enemyDensity: 1.1,
    movingRatio: 0.3,
    crumbleRatio: 0.28,
    hazardRatio: 0.42,
    swingHeavy: true,
    parTime: 98,
  },
  {
    id: 20,
    name: 'Le Nid du Chasseur Venimeux',
    subtitle: 'Boss du Monde 2 · Jungle de Nuit',
    isBoss: true,
    bossKind: 'hunter',
    segments: 1,
    gapScale: 0,
    verticality: 0,
    enemyDensity: 0,
    movingRatio: 0,
    crumbleRatio: 0,
    hazardRatio: 0,
    swingHeavy: true,
    parTime: 110,
  },

  // MONDE 3 : LA MÉTROPOLE ENNEIGÉE (Niveaux 21 à 30)
  {
    id: 21,
    name: 'Premier Blizzard',
    subtitle: 'La neige recouvre les gratte-ciel',
    segments: 9,
    gapScale: 0.92,
    verticality: 0.65,
    enemyDensity: 0.85,
    movingRatio: 0.16,
    crumbleRatio: 0.12,
    hazardRatio: 0.24,
    swingHeavy: true,
    parTime: 70,
  },
  {
    id: 22,
    name: 'Les Toits Gelés',
    subtitle: 'Attention aux plaques de glace glissantes',
    segments: 10,
    gapScale: 1.0,
    verticality: 0.72,
    enemyDensity: 0.9,
    movingRatio: 0.22,
    crumbleRatio: 0.18,
    hazardRatio: 0.3,
    swingHeavy: true,
    parTime: 76,
  },
  {
    id: 23,
    name: 'La Patinoire Céleste',
    subtitle: 'Enchaîne les glissades et les toiles',
    segments: 10,
    gapScale: 1.08,
    verticality: 0.78,
    enemyDensity: 0.92,
    movingRatio: 0.24,
    crumbleRatio: 0.16,
    hazardRatio: 0.32,
    swingHeavy: true,
    parTime: 80,
  },
  {
    id: 24,
    name: 'Le Port Pris par les Glaces',
    subtitle: 'Drones givrés et passerelles mouvantes',
    segments: 11,
    gapScale: 1.02,
    verticality: 0.82,
    enemyDensity: 1.0,
    movingRatio: 0.3,
    crumbleRatio: 0.22,
    hazardRatio: 0.35,
    swingHeavy: true,
    parTime: 86,
  },
  {
    id: 25,
    name: 'La Flèche de Cristal',
    subtitle: 'Ascension glacée dans la bourrasque',
    segments: 11,
    gapScale: 1.0,
    verticality: 0.96,
    enemyDensity: 1.0,
    movingRatio: 0.25,
    crumbleRatio: 0.25,
    hazardRatio: 0.34,
    swingHeavy: false,
    parTime: 90,
  },
  {
    id: 26,
    name: 'Le Pont de Givre',
    subtitle: 'Grandes traversées au-dessus du fleuve gelé',
    segments: 12,
    gapScale: 1.16,
    verticality: 0.8,
    enemyDensity: 1.02,
    movingRatio: 0.26,
    crumbleRatio: 0.24,
    hazardRatio: 0.35,
    swingHeavy: true,
    parTime: 94,
  },
  {
    id: 27,
    name: 'Les Stalactites du Nord',
    subtitle: 'Précision requise entre les pics de glace',
    segments: 12,
    gapScale: 1.08,
    verticality: 0.9,
    enemyDensity: 1.06,
    movingRatio: 0.28,
    crumbleRatio: 0.3,
    hazardRatio: 0.44,
    swingHeavy: true,
    parTime: 98,
  },
  {
    id: 28,
    name: 'Rafale Boréale',
    subtitle: 'Course effrénée sous la tempête blanche',
    segments: 12,
    gapScale: 1.18,
    verticality: 0.88,
    enemyDensity: 1.08,
    movingRatio: 0.3,
    crumbleRatio: 0.26,
    hazardRatio: 0.4,
    swingHeavy: true,
    parTime: 100,
  },
  {
    id: 29,
    name: 'La Citadelle Blanche',
    subtitle: 'Dernière épreuve avant le Colosse de Givre',
    segments: 13,
    gapScale: 1.15,
    verticality: 0.96,
    enemyDensity: 1.15,
    movingRatio: 0.32,
    crumbleRatio: 0.3,
    hazardRatio: 0.44,
    swingHeavy: true,
    parTime: 106,
  },
  {
    id: 30,
    name: 'Le Trône du Colosse de Givre',
    subtitle: 'Boss du Monde 3 · La Neige',
    isBoss: true,
    bossKind: 'frost',
    segments: 1,
    gapScale: 0,
    verticality: 0,
    enemyDensity: 0,
    movingRatio: 0,
    crumbleRatio: 0,
    hazardRatio: 0,
    swingHeavy: true,
    parTime: 120,
  },

  // MONDE 4 : LE DÉSERT BRÛLANT (Niveaux 31 à 40)
  {
    id: 31,
    name: 'Les Dunes de Feu',
    subtitle: 'Le sable brûlant s’étend à l’horizon',
    segments: 10,
    gapScale: 0.98,
    verticality: 0.65,
    enemyDensity: 0.95,
    movingRatio: 0.18,
    crumbleRatio: 0.15,
    hazardRatio: 0.28,
    swingHeavy: true,
    parTime: 78,
  },
  {
    id: 32,
    name: 'Le Canyon des Vautours',
    subtitle: 'Parois ocre et vents ascendants',
    segments: 10,
    gapScale: 1.05,
    verticality: 0.8,
    enemyDensity: 1.0,
    movingRatio: 0.22,
    crumbleRatio: 0.2,
    hazardRatio: 0.32,
    swingHeavy: true,
    parTime: 82,
  },
  {
    id: 33,
    name: "L'Oasis Oubliée",
    subtitle: 'Obélisques anciens et embuscades',
    segments: 11,
    gapScale: 1.04,
    verticality: 0.78,
    enemyDensity: 1.04,
    movingRatio: 0.24,
    crumbleRatio: 0.18,
    hazardRatio: 0.34,
    swingHeavy: true,
    parTime: 88,
  },
  {
    id: 34,
    name: 'La Piste des Mirages',
    subtitle: 'Plateformes fragiles sous le soleil de plomb',
    segments: 11,
    gapScale: 1.1,
    verticality: 0.82,
    enemyDensity: 1.06,
    movingRatio: 0.26,
    crumbleRatio: 0.28,
    hazardRatio: 0.36,
    swingHeavy: true,
    parTime: 92,
  },
  {
    id: 35,
    name: 'Les Arches de Grès',
    subtitle: 'Enchaîne les bannières au-dessus du vide',
    segments: 12,
    gapScale: 1.16,
    verticality: 0.88,
    enemyDensity: 1.08,
    movingRatio: 0.25,
    crumbleRatio: 0.24,
    hazardRatio: 0.36,
    swingHeavy: true,
    parTime: 96,
  },
  {
    id: 36,
    name: 'La Tempête de Sable',
    subtitle: 'Précision entre les pics du désert',
    segments: 12,
    gapScale: 1.14,
    verticality: 0.9,
    enemyDensity: 1.1,
    movingRatio: 0.28,
    crumbleRatio: 0.26,
    hazardRatio: 0.44,
    swingHeavy: true,
    parTime: 100,
  },
  {
    id: 37,
    name: 'Les Ruines du Pharaon',
    subtitle: 'Ascension vertigineuse en plein midi',
    segments: 12,
    gapScale: 1.12,
    verticality: 0.96,
    enemyDensity: 1.12,
    movingRatio: 0.3,
    crumbleRatio: 0.28,
    hazardRatio: 0.42,
    swingHeavy: false,
    parTime: 104,
  },
  {
    id: 38,
    name: 'La Caravane Blindée',
    subtitle: 'Drones et rôdeurs en plein désert',
    segments: 13,
    gapScale: 1.18,
    verticality: 0.88,
    enemyDensity: 1.16,
    movingRatio: 0.32,
    crumbleRatio: 0.26,
    hazardRatio: 0.44,
    swingHeavy: true,
    parTime: 108,
  },
  {
    id: 39,
    name: 'Les Portes de la Citadelle',
    subtitle: 'Dernier sprint avant le Scorpion de Sable',
    segments: 13,
    gapScale: 1.2,
    verticality: 0.96,
    enemyDensity: 1.2,
    movingRatio: 0.32,
    crumbleRatio: 0.3,
    hazardRatio: 0.46,
    swingHeavy: true,
    parTime: 112,
  },
  {
    id: 40,
    name: 'La Citadelle du Scorpion',
    subtitle: 'Boss du Monde 4 · Le Désert',
    isBoss: true,
    bossKind: 'scorpion',
    segments: 1,
    gapScale: 0,
    verticality: 0,
    enemyDensity: 0,
    movingRatio: 0,
    crumbleRatio: 0,
    hazardRatio: 0,
    swingHeavy: true,
    parTime: 130,
  },

  // MONDE 5 : LE JURASSIQUE (Niveaux 41 à 50)
  {
    id: 41,
    name: 'La Vallée des Fougères',
    subtitle: 'Un monde perdu s’éveille sous les volcans',
    segments: 11,
    gapScale: 1.0,
    verticality: 0.72,
    enemyDensity: 1.02,
    movingRatio: 0.2,
    crumbleRatio: 0.16,
    hazardRatio: 0.3,
    swingHeavy: true,
    parTime: 84,
  },
  {
    id: 42,
    name: 'Les Ossements Géants',
    subtitle: 'Bondis sur les fossiles au-dessus de la brume',
    segments: 11,
    gapScale: 1.08,
    verticality: 0.82,
    enemyDensity: 1.06,
    movingRatio: 0.24,
    crumbleRatio: 0.2,
    hazardRatio: 0.34,
    swingHeavy: true,
    parTime: 88,
  },
  {
    id: 43,
    name: 'La Rivière de Lave',
    subtitle: 'Prends de la hauteur sur les branches anciennes',
    segments: 12,
    gapScale: 1.1,
    verticality: 0.84,
    enemyDensity: 1.1,
    movingRatio: 0.26,
    crumbleRatio: 0.22,
    hazardRatio: 0.4,
    swingHeavy: true,
    parTime: 94,
  },
  {
    id: 44,
    name: 'Le Marais des Brontosaures',
    subtitle: 'Passerelles instables et embuscades féroces',
    segments: 12,
    gapScale: 1.12,
    verticality: 0.8,
    enemyDensity: 1.12,
    movingRatio: 0.28,
    crumbleRatio: 0.28,
    hazardRatio: 0.38,
    swingHeavy: true,
    parTime: 98,
  },
  {
    id: 45,
    name: 'Les Falaises Volcaniques',
    subtitle: 'Ascension au cœur des cendres brûlantes',
    segments: 12,
    gapScale: 1.14,
    verticality: 0.96,
    enemyDensity: 1.14,
    movingRatio: 0.28,
    crumbleRatio: 0.24,
    hazardRatio: 0.4,
    swingHeavy: false,
    parTime: 102,
  },
  {
    id: 46,
    name: 'La Jungle des Prédateurs',
    subtitle: 'Rôdeurs rapides et tourelles cachées',
    segments: 13,
    gapScale: 1.16,
    verticality: 0.88,
    enemyDensity: 1.18,
    movingRatio: 0.3,
    crumbleRatio: 0.26,
    hazardRatio: 0.42,
    swingHeavy: true,
    parTime: 106,
  },
  {
    id: 47,
    name: 'Le Nid des Œufs Dorés',
    subtitle: 'Évite les coulées de magma incandescentes',
    segments: 13,
    gapScale: 1.15,
    verticality: 0.92,
    enemyDensity: 1.2,
    movingRatio: 0.3,
    crumbleRatio: 0.28,
    hazardRatio: 0.46,
    swingHeavy: true,
    parTime: 110,
  },
  {
    id: 48,
    name: 'Le Cratère Fumant',
    subtitle: 'Voltige extrême au-dessus de la faille',
    segments: 13,
    gapScale: 1.2,
    verticality: 0.94,
    enemyDensity: 1.22,
    movingRatio: 0.32,
    crumbleRatio: 0.3,
    hazardRatio: 0.46,
    swingHeavy: true,
    parTime: 114,
  },
  {
    id: 49,
    name: 'Les Portes de la Préhistoire',
    subtitle: 'Dernier sprint avant le Roi T-Rex',
    segments: 14,
    gapScale: 1.22,
    verticality: 0.98,
    enemyDensity: 1.25,
    movingRatio: 0.34,
    crumbleRatio: 0.3,
    hazardRatio: 0.48,
    swingHeavy: true,
    parTime: 120,
  },
  {
    id: 50,
    name: 'La Vallée du T-Rex',
    subtitle: 'Boss du Monde 5 · Le Jurassique',
    isBoss: true,
    bossKind: 'trex',
    segments: 1,
    gapScale: 0,
    verticality: 0,
    enemyDensity: 0,
    movingRatio: 0,
    crumbleRatio: 0,
    hazardRatio: 0,
    swingHeavy: true,
    parTime: 140,
  },

  // MONDE 6 : LA CITÉ AQUATIQUE (Niveaux 51 à 60)
  {
    id: 51,
    name: 'La Plongée Turquoise',
    subtitle: 'Une métropole engloutie brille sous les vagues',
    segments: 11,
    gapScale: 1.02,
    verticality: 0.74,
    enemyDensity: 1.05,
    movingRatio: 0.22,
    crumbleRatio: 0.16,
    hazardRatio: 0.3,
    swingHeavy: true,
    parTime: 88,
  },
  {
    id: 52,
    name: 'Les Récifs Coralliens',
    subtitle: 'Balance-toi entre les bouées sous-marines',
    segments: 12,
    gapScale: 1.08,
    verticality: 0.8,
    enemyDensity: 1.08,
    movingRatio: 0.25,
    crumbleRatio: 0.18,
    hazardRatio: 0.34,
    swingHeavy: true,
    parTime: 92,
  },
  {
    id: 53,
    name: 'La Forêt de Kelp',
    subtitle: 'Évite les méduses électriques dans les courants',
    segments: 12,
    gapScale: 1.1,
    verticality: 0.84,
    enemyDensity: 1.12,
    movingRatio: 0.26,
    crumbleRatio: 0.2,
    hazardRatio: 0.4,
    swingHeavy: true,
    parTime: 96,
  },
  {
    id: 54,
    name: 'Les Arches d’Atlantide',
    subtitle: 'Passerelles de corail et embuscades abyssales',
    segments: 12,
    gapScale: 1.12,
    verticality: 0.82,
    enemyDensity: 1.14,
    movingRatio: 0.28,
    crumbleRatio: 0.26,
    hazardRatio: 0.38,
    swingHeavy: true,
    parTime: 100,
  },
  {
    id: 55,
    name: 'La Fosse aux Bulles',
    subtitle: 'Ascension vertigineuse vers la surface dorée',
    segments: 13,
    gapScale: 1.14,
    verticality: 0.96,
    enemyDensity: 1.16,
    movingRatio: 0.28,
    crumbleRatio: 0.24,
    hazardRatio: 0.4,
    swingHeavy: false,
    parTime: 104,
  },
  {
    id: 56,
    name: 'L’Épave du Métro',
    subtitle: 'Drones aquatiques et rôdeurs des profondeurs',
    segments: 13,
    gapScale: 1.18,
    verticality: 0.88,
    enemyDensity: 1.18,
    movingRatio: 0.3,
    crumbleRatio: 0.26,
    hazardRatio: 0.42,
    swingHeavy: true,
    parTime: 108,
  },
  {
    id: 57,
    name: 'Les Jardins d’Anémones',
    subtitle: 'Fraye-toi un chemin entre les tentacules',
    segments: 13,
    gapScale: 1.16,
    verticality: 0.92,
    enemyDensity: 1.22,
    movingRatio: 0.3,
    crumbleRatio: 0.28,
    hazardRatio: 0.46,
    swingHeavy: true,
    parTime: 112,
  },
  {
    id: 58,
    name: 'Le Courant du Léviathan',
    subtitle: 'Voltige effrénée au-dessus du grand bleu',
    segments: 14,
    gapScale: 1.2,
    verticality: 0.94,
    enemyDensity: 1.24,
    movingRatio: 0.32,
    crumbleRatio: 0.3,
    hazardRatio: 0.46,
    swingHeavy: true,
    parTime: 116,
  },
  {
    id: 59,
    name: 'Les Portes des Abysses',
    subtitle: 'Dernier sprint avant le Requin Venom',
    segments: 14,
    gapScale: 1.22,
    verticality: 0.98,
    enemyDensity: 1.28,
    movingRatio: 0.34,
    crumbleRatio: 0.3,
    hazardRatio: 0.48,
    swingHeavy: true,
    parTime: 124,
  },
  {
    id: 60,
    name: 'Les Abysses du Requin Venom',
    subtitle: 'Boss du Monde 6 · Aquatique',
    isBoss: true,
    bossKind: 'venomshark',
    segments: 1,
    gapScale: 0,
    verticality: 0,
    enemyDensity: 0,
    movingRatio: 0,
    crumbleRatio: 0,
    hazardRatio: 0,
    swingHeavy: true,
    parTime: 150,
  },

  // MONDE 7 : LE MONDE DU VOLCAN (Niveaux 61 à 70)
  {
    id: 61,
    name: 'Les Flancs de Basalte',
    subtitle: 'La lave rugit sous les falaises d’obsidienne',
    segments: 12,
    gapScale: 1.04,
    verticality: 0.78,
    enemyDensity: 1.08,
    movingRatio: 0.24,
    crumbleRatio: 0.18,
    hazardRatio: 0.34,
    swingHeavy: true,
    parTime: 92,
  },
  {
    id: 62,
    name: 'Les Chaînes du Magma',
    subtitle: 'Balance-toi au-dessus des rivières incandescentes',
    segments: 12,
    gapScale: 1.1,
    verticality: 0.84,
    enemyDensity: 1.12,
    movingRatio: 0.26,
    crumbleRatio: 0.2,
    hazardRatio: 0.38,
    swingHeavy: true,
    parTime: 96,
  },
  {
    id: 63,
    name: 'Le Pont de Cendres',
    subtitle: 'Passerelles brûlantes et braises tourbillonnantes',
    segments: 13,
    gapScale: 1.12,
    verticality: 0.86,
    enemyDensity: 1.15,
    movingRatio: 0.28,
    crumbleRatio: 0.24,
    hazardRatio: 0.42,
    swingHeavy: true,
    parTime: 100,
  },
  {
    id: 64,
    name: 'Les Geysers de Feu',
    subtitle: 'Esquive les jets de lave et les drones ardents',
    segments: 13,
    gapScale: 1.14,
    verticality: 0.88,
    enemyDensity: 1.18,
    movingRatio: 0.3,
    crumbleRatio: 0.26,
    hazardRatio: 0.44,
    swingHeavy: true,
    parTime: 104,
  },
  {
    id: 65,
    name: 'La Cheminée d’Obsidienne',
    subtitle: 'Ascension verticale vers la caldeira',
    segments: 13,
    gapScale: 1.15,
    verticality: 0.98,
    enemyDensity: 1.2,
    movingRatio: 0.3,
    crumbleRatio: 0.26,
    hazardRatio: 0.42,
    swingHeavy: false,
    parTime: 108,
  },
  {
    id: 66,
    name: 'La Forge du Cratère',
    subtitle: 'Rôdeurs volcaniques et tourelles de basalte',
    segments: 14,
    gapScale: 1.18,
    verticality: 0.9,
    enemyDensity: 1.22,
    movingRatio: 0.32,
    crumbleRatio: 0.28,
    hazardRatio: 0.46,
    swingHeavy: true,
    parTime: 112,
  },
  {
    id: 67,
    name: 'Les Colonnes de Soufre',
    subtitle: 'Précision extrême entre les flèches de lave',
    segments: 14,
    gapScale: 1.18,
    verticality: 0.94,
    enemyDensity: 1.24,
    movingRatio: 0.32,
    crumbleRatio: 0.3,
    hazardRatio: 0.48,
    swingHeavy: true,
    parTime: 116,
  },
  {
    id: 68,
    name: 'La Tempête de Braises',
    subtitle: 'Enfourche ton Dragon Araignée à travers les flammes',
    segments: 14,
    gapScale: 1.22,
    verticality: 0.94,
    enemyDensity: 1.26,
    movingRatio: 0.34,
    crumbleRatio: 0.3,
    hazardRatio: 0.48,
    swingHeavy: true,
    parTime: 120,
  },
  {
    id: 69,
    name: 'L’Antre de la Caldeira',
    subtitle: 'Dernier sprint avant le Dragon de Lave',
    segments: 15,
    gapScale: 1.24,
    verticality: 0.98,
    enemyDensity: 1.3,
    movingRatio: 0.34,
    crumbleRatio: 0.32,
    hazardRatio: 0.5,
    swingHeavy: true,
    parTime: 128,
  },
  {
    id: 70,
    name: 'Le Trône du Dragon',
    subtitle: 'Boss du Monde 7 · Le Volcan',
    isBoss: true,
    bossKind: 'dragon',
    segments: 1,
    gapScale: 0,
    verticality: 0,
    enemyDensity: 0,
    movingRatio: 0,
    crumbleRatio: 0,
    hazardRatio: 0,
    swingHeavy: true,
    parTime: 155,
  },
  // MONDE 8 : LE ROYAUME DES NUAGES (Niveaux 71 à 80)
  {
    id: 71,
    name: 'L’Escalier des Nuages',
    subtitle: 'Première ascension vers l’Olympe doré',
    segments: 13,
    gapScale: 1.15,
    verticality: 0.9,
    enemyDensity: 1.16,
    movingRatio: 0.3,
    crumbleRatio: 0.24,
    hazardRatio: 0.38,
    swingHeavy: true,
    parTime: 108,
  },
  {
    id: 72,
    name: 'Les Jardins de Marbre',
    subtitle: 'Colonnes antiques suspendues dans le ciel',
    segments: 13,
    gapScale: 1.16,
    verticality: 0.92,
    enemyDensity: 1.18,
    movingRatio: 0.3,
    crumbleRatio: 0.26,
    hazardRatio: 0.4,
    swingHeavy: true,
    parTime: 110,
  },
  {
    id: 73,
    name: 'Le Pont des Éclairs',
    subtitle: 'Balance-toi entre les anneaux de tonnerre',
    segments: 14,
    gapScale: 1.2,
    verticality: 0.94,
    enemyDensity: 1.2,
    movingRatio: 0.32,
    crumbleRatio: 0.26,
    hazardRatio: 0.42,
    swingHeavy: true,
    parTime: 114,
  },
  {
    id: 74,
    name: 'La Galerie des Vents',
    subtitle: 'Plateformes mouvantes au-dessus des cumulonimbus',
    segments: 14,
    gapScale: 1.2,
    verticality: 0.96,
    enemyDensity: 1.22,
    movingRatio: 0.36,
    crumbleRatio: 0.26,
    hazardRatio: 0.42,
    swingHeavy: true,
    parTime: 116,
  },
  {
    id: 75,
    name: 'Le Sanctuaire de la Foudre',
    subtitle: 'Arcs électriques et gardiens célestes',
    segments: 14,
    gapScale: 1.22,
    verticality: 0.96,
    enemyDensity: 1.24,
    movingRatio: 0.34,
    crumbleRatio: 0.28,
    hazardRatio: 0.46,
    swingHeavy: true,
    parTime: 118,
  },
  {
    id: 76,
    name: 'Les Arches Célestes',
    subtitle: 'Voltige haute altitude sur les nuages dorés',
    segments: 14,
    gapScale: 1.22,
    verticality: 0.98,
    enemyDensity: 1.26,
    movingRatio: 0.34,
    crumbleRatio: 0.3,
    hazardRatio: 0.48,
    swingHeavy: true,
    parTime: 120,
  },
  {
    id: 77,
    name: 'Le Parvis des Tempêtes',
    subtitle: 'Tourelles et éclairs enchaînés',
    segments: 15,
    gapScale: 1.24,
    verticality: 0.98,
    enemyDensity: 1.28,
    movingRatio: 0.36,
    crumbleRatio: 0.3,
    hazardRatio: 0.5,
    swingHeavy: true,
    parTime: 124,
  },
  {
    id: 78,
    name: 'La Voie du Mouton Éclair',
    subtitle: 'Traverse la mer de nuages à pleine vitesse',
    segments: 15,
    gapScale: 1.26,
    verticality: 1.0,
    enemyDensity: 1.3,
    movingRatio: 0.36,
    crumbleRatio: 0.3,
    hazardRatio: 0.5,
    swingHeavy: true,
    parTime: 126,
  },
  {
    id: 79,
    name: 'Les Marches de l’Olympe',
    subtitle: 'Ultime ascension avant le Trône de Zeus',
    segments: 15,
    gapScale: 1.28,
    verticality: 1.02,
    enemyDensity: 1.32,
    movingRatio: 0.36,
    crumbleRatio: 0.32,
    hazardRatio: 0.52,
    swingHeavy: true,
    parTime: 132,
  },
  {
    id: 80,
    name: 'Le Trône de Zeus',
    subtitle: 'Boss du Monde 8 · Les Nuages',
    isBoss: true,
    bossKind: 'zeus',
    segments: 1,
    gapScale: 0,
    verticality: 0,
    enemyDensity: 0,
    movingRatio: 0,
    crumbleRatio: 0,
    hazardRatio: 0,
    swingHeavy: true,
    parTime: 165,
  },
  // MONDE 9 : LA FORÊT ENCHANTÉE (Niveaux 81 à 90)
  {
    id: 81,
    name: 'La Lisière des Lucioles',
    subtitle: 'Les premiers arbres lumineux s’éveillent',
    segments: 13,
    gapScale: 1.15,
    verticality: 0.88,
    enemyDensity: 1.18,
    movingRatio: 0.28,
    crumbleRatio: 0.2,
    hazardRatio: 0.36,
    swingHeavy: true,
    parTime: 108,
  },
  {
    id: 82,
    name: 'Le Sentier des Champignons Géants',
    subtitle: 'Rebondis sur les chapeaux lumineux',
    segments: 13,
    gapScale: 1.18,
    verticality: 0.92,
    enemyDensity: 1.2,
    movingRatio: 0.3,
    crumbleRatio: 0.22,
    hazardRatio: 0.38,
    swingHeavy: true,
    parTime: 112,
  },
  {
    id: 83,
    name: 'La Clairière des Fées',
    subtitle: 'Lianes magiques et lanternes flottantes',
    segments: 14,
    gapScale: 1.2,
    verticality: 0.94,
    enemyDensity: 1.22,
    movingRatio: 0.3,
    crumbleRatio: 0.24,
    hazardRatio: 0.4,
    swingHeavy: true,
    parTime: 116,
  },
  {
    id: 84,
    name: 'Le Pont de Mousse Ancienne',
    subtitle: 'Ronces enchantées et pierres runiques',
    segments: 14,
    gapScale: 1.22,
    verticality: 0.96,
    enemyDensity: 1.24,
    movingRatio: 0.32,
    crumbleRatio: 0.26,
    hazardRatio: 0.42,
    swingHeavy: true,
    parTime: 120,
  },
  {
    id: 85,
    name: 'La Voûte d’Émeraude',
    subtitle: 'Sauts vertigineux entre les racines dorées',
    segments: 14,
    gapScale: 1.24,
    verticality: 0.98,
    enemyDensity: 1.26,
    movingRatio: 0.32,
    crumbleRatio: 0.26,
    hazardRatio: 0.44,
    swingHeavy: true,
    parTime: 124,
  },
  {
    id: 86,
    name: 'Le Jardin du Sac Fleur',
    subtitle: 'Pollen étincelant et vents parfumés',
    segments: 15,
    gapScale: 1.25,
    verticality: 1.0,
    enemyDensity: 1.28,
    movingRatio: 0.34,
    crumbleRatio: 0.28,
    hazardRatio: 0.46,
    swingHeavy: true,
    parTime: 126,
  },
  {
    id: 87,
    name: 'Le Nid du Faucon',
    subtitle: 'Surplombe la canopée lumineuse',
    segments: 15,
    gapScale: 1.26,
    verticality: 1.02,
    enemyDensity: 1.3,
    movingRatio: 0.36,
    crumbleRatio: 0.28,
    hazardRatio: 0.48,
    swingHeavy: true,
    parTime: 130,
  },
  {
    id: 88,
    name: 'La Source de la Licorne',
    subtitle: 'Poussière d’étoiles et reflets nacrés',
    segments: 15,
    gapScale: 1.28,
    verticality: 1.04,
    enemyDensity: 1.32,
    movingRatio: 0.36,
    crumbleRatio: 0.3,
    hazardRatio: 0.5,
    swingHeavy: true,
    parTime: 134,
  },
  {
    id: 89,
    name: 'Les Arches des Épines',
    subtitle: 'Ultime traversée avant le Bosquet',
    segments: 16,
    gapScale: 1.3,
    verticality: 1.04,
    enemyDensity: 1.35,
    movingRatio: 0.38,
    crumbleRatio: 0.32,
    hazardRatio: 0.52,
    swingHeavy: true,
    parTime: 138,
  },
  {
    id: 90,
    name: 'Le Bosquet du Hérisson',
    subtitle: 'Boss · Monde 9 · Forêt Enchantée',
    isBoss: true,
    bossKind: 'hedgehog',
    segments: 1,
    gapScale: 0,
    verticality: 0,
    enemyDensity: 0,
    movingRatio: 0,
    crumbleRatio: 0,
    hazardRatio: 0,
    swingHeavy: true,
    parTime: 170,
  },

  // MONDE 10 : LE MONDE DE NOËL (Niveaux 91 à 100)
  {
    id: 91,
    name: 'Le Village du Père Noël',
    subtitle: 'Chalets enneigés et guirlandes dorées',
    segments: 14,
    gapScale: 1.24,
    verticality: 0.96,
    enemyDensity: 1.28,
    movingRatio: 0.32,
    crumbleRatio: 0.24,
    hazardRatio: 0.42,
    swingHeavy: true,
    parTime: 126,
  },
  {
    id: 92,
    name: 'La Fabrique de Jouets',
    subtitle: 'Engrenages festifs et paquets surprises',
    segments: 15,
    gapScale: 1.26,
    verticality: 0.98,
    enemyDensity: 1.3,
    movingRatio: 0.36,
    crumbleRatio: 0.26,
    hazardRatio: 0.44,
    swingHeavy: true,
    parTime: 128,
  },
  {
    id: 93,
    name: 'La Forêt de Sapins Illuminés',
    subtitle: 'Lumières de Noël et flocons tourbillonnants',
    segments: 15,
    gapScale: 1.26,
    verticality: 1.0,
    enemyDensity: 1.32,
    movingRatio: 0.34,
    crumbleRatio: 0.26,
    hazardRatio: 0.46,
    swingHeavy: true,
    parTime: 130,
  },
  {
    id: 94,
    name: "Les Ponts de Sucre d'Orge",
    subtitle: 'Passerelles rayées au-dessus de la neige',
    segments: 15,
    gapScale: 1.28,
    verticality: 1.02,
    enemyDensity: 1.34,
    movingRatio: 0.38,
    crumbleRatio: 0.28,
    hazardRatio: 0.48,
    swingHeavy: true,
    parTime: 132,
  },
  {
    id: 95,
    name: 'La Vallée des Cadeaux',
    subtitle: 'Rubans d’or et embuscades sous le sapin',
    segments: 15,
    gapScale: 1.28,
    verticality: 1.0,
    enemyDensity: 1.35,
    movingRatio: 0.36,
    crumbleRatio: 0.28,
    hazardRatio: 0.48,
    swingHeavy: true,
    parTime: 134,
  },
  {
    id: 96,
    name: 'Le Clocher de Minuit',
    subtitle: 'Carillons d’argent sous l’aurore boréale',
    segments: 16,
    gapScale: 1.3,
    verticality: 1.04,
    enemyDensity: 1.36,
    movingRatio: 0.38,
    crumbleRatio: 0.3,
    hazardRatio: 0.5,
    swingHeavy: true,
    parTime: 136,
  },
  {
    id: 97,
    name: "L'Écurie de Rudolph",
    subtitle: 'Éclats rouges et grelots étincelants',
    segments: 16,
    gapScale: 1.3,
    verticality: 1.04,
    enemyDensity: 1.38,
    movingRatio: 0.38,
    crumbleRatio: 0.3,
    hazardRatio: 0.5,
    swingHeavy: true,
    parTime: 138,
  },
  {
    id: 98,
    name: 'La Piste du Traîneau',
    subtitle: 'Pleine vitesse vers la caverne polaire',
    segments: 16,
    gapScale: 1.32,
    verticality: 1.05,
    enemyDensity: 1.4,
    movingRatio: 0.4,
    crumbleRatio: 0.32,
    hazardRatio: 0.52,
    swingHeavy: true,
    parTime: 140,
  },
  {
    id: 99,
    name: "L'Atelier du Lutin Gobelin",
    subtitle: 'Dernier rempart avant le boss de Noël',
    segments: 16,
    gapScale: 1.32,
    verticality: 1.06,
    enemyDensity: 1.42,
    movingRatio: 0.4,
    crumbleRatio: 0.32,
    hazardRatio: 0.54,
    swingHeavy: true,
    parTime: 142,
  },
  {
    id: 100,
    name: 'La Caverne du Lutin Gobelin',
    subtitle: 'Boss Final · Monde 10 · Noël',
    isBoss: true,
    bossKind: 'goblin_elf',
    segments: 1,
    gapScale: 0,
    verticality: 0,
    enemyDensity: 0,
    movingRatio: 0,
    crumbleRatio: 0,
    hazardRatio: 0,
    swingHeavy: true,
    parTime: 180,
  },
  // =========================================================================
  // WORLD 11 — Planète Extraterrestre (Niveaux 101 à 110)
  // =========================================================================
  {
    id: 101,
    name: 'Atterrissage sur Xénora',
    subtitle: 'Monde 11 · Planète Extraterrestre',
    segments: 12,
    gapScale: 1.0,
    verticality: 0.9,
    enemyDensity: 1.15,
    movingRatio: 0.34,
    crumbleRatio: 0.24,
    hazardRatio: 0.42,
    swingHeavy: true,
    parTime: 118,
  },
  {
    id: 102,
    name: 'Les Cratères Bioluminescents',
    subtitle: 'Monde 11 · Planète Extraterrestre',
    segments: 12,
    gapScale: 1.02,
    verticality: 0.94,
    enemyDensity: 1.2,
    movingRatio: 0.36,
    crumbleRatio: 0.25,
    hazardRatio: 0.44,
    swingHeavy: true,
    parTime: 122,
  },
  {
    id: 103,
    name: 'La Forêt de Champignons Néon',
    subtitle: 'Monde 11 · Planète Extraterrestre',
    segments: 13,
    gapScale: 1.04,
    verticality: 0.96,
    enemyDensity: 1.22,
    movingRatio: 0.36,
    crumbleRatio: 0.26,
    hazardRatio: 0.46,
    swingHeavy: true,
    parTime: 126,
  },
  {
    id: 104,
    name: 'Les Flèches de Cristal Pourpre',
    subtitle: 'Monde 11 · Planète Extraterrestre',
    segments: 13,
    gapScale: 1.05,
    verticality: 1.0,
    enemyDensity: 1.26,
    movingRatio: 0.38,
    crumbleRatio: 0.28,
    hazardRatio: 0.48,
    swingHeavy: true,
    parTime: 130,
  },
  {
    id: 105,
    name: 'Le Pont des Soucoupes',
    subtitle: 'Monde 11 · Planète Extraterrestre',
    segments: 13,
    gapScale: 1.06,
    verticality: 1.02,
    enemyDensity: 1.3,
    movingRatio: 0.4,
    crumbleRatio: 0.28,
    hazardRatio: 0.5,
    swingHeavy: true,
    parTime: 132,
  },
  {
    id: 106,
    name: 'Les Bassins de Plasma Vert',
    subtitle: 'Monde 11 · Planète Extraterrestre',
    segments: 14,
    gapScale: 1.07,
    verticality: 1.02,
    enemyDensity: 1.32,
    movingRatio: 0.4,
    crumbleRatio: 0.3,
    hazardRatio: 0.52,
    swingHeavy: true,
    parTime: 136,
  },
  {
    id: 107,
    name: 'L’Ascension des Lunes Jumelles',
    subtitle: 'Monde 11 · Planète Extraterrestre',
    segments: 14,
    gapScale: 1.08,
    verticality: 1.06,
    enemyDensity: 1.36,
    movingRatio: 0.42,
    crumbleRatio: 0.3,
    hazardRatio: 0.54,
    swingHeavy: true,
    parTime: 140,
  },
  {
    id: 108,
    name: 'La Citadelle Xéno',
    subtitle: 'Monde 11 · Planète Extraterrestre',
    segments: 14,
    gapScale: 1.09,
    verticality: 1.06,
    enemyDensity: 1.38,
    movingRatio: 0.42,
    crumbleRatio: 0.32,
    hazardRatio: 0.55,
    swingHeavy: true,
    parTime: 144,
  },
  {
    id: 109,
    name: 'Les Portes du Vaisseau-Mère',
    subtitle: 'Monde 11 · Planète Extraterrestre',
    segments: 15,
    gapScale: 1.1,
    verticality: 1.08,
    enemyDensity: 1.44,
    movingRatio: 0.44,
    crumbleRatio: 0.34,
    hazardRatio: 0.56,
    swingHeavy: true,
    parTime: 148,
  },
  {
    id: 110,
    name: 'Le Trône du Seigneur Alien',
    subtitle: 'Boss Final · Monde 11 · Extraterrestre',
    isBoss: true,
    bossKind: 'alien_overlord',
    segments: 1,
    gapScale: 0,
    verticality: 0,
    enemyDensity: 0,
    movingRatio: 0,
    crumbleRatio: 0,
    hazardRatio: 0,
    swingHeavy: true,
    parTime: 185,
  },
];

function createSeededRandom(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeEnemy(
  id: string,
  kind: EnemyKind,
  x: number,
  y: number,
  patrolMinX: number,
  patrolMaxX: number,
  difficulty: number
): Enemy {
  const hpBonus = difficulty >= 11 ? 1 : 0;
  const spec =
    kind === 'drone'
      ? { w: 40, h: 32, hp: 2 + hpBonus, vx: 82 + difficulty * 3 }
      : kind === 'turret'
      ? { w: 38, h: 42, hp: 3 + hpBonus, vx: 0 }
      : kind === 'stalker'
      ? { w: 42, h: 46, hp: 3 + hpBonus, vx: 125 + difficulty * 3 }
      : { w: 36, h: 52, hp: 3 + hpBonus, vx: 70 + difficulty * 2 };

  return {
    id,
    kind,
    x,
    y,
    w: spec.w,
    h: spec.h,
    vx: spec.vx,
    vy: 0,
    hp: spec.hp,
    maxHp: spec.hp,
    patrolMinX,
    patrolMaxX,
    baseY: y,
    facing: 1,
    state: 'patrol',
    stateTimer: 0,
    webbedTimer: 0,
    attackCooldown: 1.2 + Math.random() * 0.9,
    flashTimer: 0,
    alive: true,
    animTime: Math.random() * 6,
  };
}

function buildBossLevel(meta: LevelMeta): LevelDef {
  const world: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 =
    meta.id <= 10
      ? 1
      : meta.id <= 20
      ? 2
      : meta.id <= 30
      ? 3
      : meta.id <= 40
      ? 4
      : meta.id <= 50
      ? 5
      : meta.id <= 60
      ? 6
      : meta.id <= 70
      ? 7
      : meta.id <= 80
      ? 8
      : meta.id <= 90
      ? 9
      : meta.id <= 100
      ? 10
      : 11;
  const biome: BiomeId =
    world === 1
      ? 'city'
      : world === 2
      ? 'jungle'
      : world === 3
      ? 'snow'
      : world === 4
      ? 'desert'
      : world === 5
      ? 'jurassic'
      : world === 6
      ? 'aquatic'
      : world === 7
      ? 'volcano'
      : world === 8
      ? 'cloud'
      : world === 9
      ? 'forest'
      : world === 10
      ? 'christmas'
      : 'alien';
  const floorY = 620;
  const arenaW = 1280;

  const solidKind: PlatformKind =
    biome === 'city'
      ? 'roof'
      : biome === 'jungle'
      ? 'ruin'
      : biome === 'snow'
      ? 'snowroof'
      : biome === 'desert'
      ? 'sandstone'
      : biome === 'jurassic'
      ? 'fossil'
      : biome === 'aquatic'
      ? 'coral'
      : biome === 'volcano'
      ? 'obsidian'
      : biome === 'cloud'
      ? 'cloud'
      : biome === 'forest'
      ? 'mossy_wood'
      : biome === 'christmas'
      ? 'snow_cabin'
      : 'alien_rock';
  const ledgeKind: PlatformKind =
    biome === 'city'
      ? 'steel'
      : biome === 'jungle'
      ? 'moss'
      : biome === 'snow'
      ? 'ice'
      : biome === 'desert'
      ? 'dune'
      : biome === 'jurassic'
      ? 'fern'
      : biome === 'aquatic'
      ? 'kelp'
      : biome === 'volcano'
      ? 'basalt'
      : biome === 'cloud'
      ? 'marble'
      : biome === 'forest'
      ? 'mushroom_cap'
      : biome === 'christmas'
      ? 'candy_cane'
      : 'alien_pad';

  const platforms: Platform[] = [
    {
      id: 'boss-floor',
      x: 0,
      y: floorY,
      w: arenaW,
      h: 220,
      kind: solidKind,
      baseX: 0,
      baseY: floorY,
      decor:
        biome === 'city'
          ? 'none'
          : biome === 'jungle'
          ? 'vines'
          : biome === 'snow'
          ? 'pine'
          : biome === 'desert'
          ? 'obelisk'
          : biome === 'jurassic'
          ? 'volcano_rock'
          : biome === 'aquatic'
          ? 'coral'
          : biome === 'volcano'
          ? 'obsidian_spire'
          : biome === 'cloud'
          ? 'pillar'
          : biome === 'forest'
          ? 'rune_stone'
          : biome === 'christmas'
          ? 'xmas_tree'
          : 'alien_crystal',
    },
    {
      id: 'boss-left-wall',
      x: -40,
      y: 0,
      w: 56,
      h: floorY + 120,
      kind: biome === 'city' ? 'steel' : solidKind,
      baseX: -40,
      baseY: 0,
      decor: 'none',
    },
    {
      id: 'boss-right-wall',
      x: arenaW - 16,
      y: 0,
      w: 56,
      h: floorY + 120,
      kind: biome === 'city' ? 'steel' : solidKind,
      baseX: arenaW - 16,
      baseY: 0,
      decor: 'none',
    },
    {
      id: 'boss-ledge-l',
      x: 110,
      y: floorY - 155,
      w: 220,
      h: 28,
      kind: ledgeKind,
      baseX: 110,
      baseY: floorY - 155,
      decor:
        biome === 'city'
          ? 'antenna'
          : biome === 'jungle'
          ? 'mushrooms'
          : biome === 'snow'
          ? 'snowman'
          : biome === 'desert'
          ? 'cactus'
          : biome === 'jurassic'
          ? 'dino_egg'
          : biome === 'aquatic'
          ? 'shell'
          : biome === 'volcano'
          ? 'ember_pot'
          : biome === 'cloud'
          ? 'cloud_puff'
          : biome === 'forest'
          ? 'glow_shroom'
          : biome === 'christmas'
          ? 'gift_stack'
          : 'alien_shroom',
    },
    {
      id: 'boss-ledge-r',
      x: arenaW - 330,
      y: floorY - 155,
      w: 220,
      h: 28,
      kind: ledgeKind,
      baseX: arenaW - 330,
      baseY: floorY - 155,
      decor:
        biome === 'city'
          ? 'watertower'
          : biome === 'jungle'
          ? 'vines'
          : biome === 'snow'
          ? 'lampost'
          : biome === 'desert'
          ? 'banner'
          : biome === 'jurassic'
          ? 'fern'
          : biome === 'aquatic'
          ? 'seaweed'
          : biome === 'volcano'
          ? 'volcano_vent'
          : biome === 'cloud'
          ? 'lightning_rod'
          : biome === 'forest'
          ? 'fairy_lantern'
          : biome === 'christmas'
          ? 'candy_pole'
          : 'ufo_beacon',
    },
    {
      id: 'boss-ledge-mid',
      x: arenaW / 2 - 115,
      y: floorY - 265,
      w: 230,
      h: 26,
      kind: 'moving',
      moveAxis: 'x',
      moveRange: 140,
      moveSpeed:
        biome === 'city'
          ? 0.9
          : biome === 'jungle'
          ? 1.15
          : biome === 'snow'
          ? 1.3
          : biome === 'desert'
          ? 1.45
          : biome === 'jurassic'
          ? 1.55
          : biome === 'aquatic'
          ? 1.65
          : biome === 'volcano'
          ? 1.75
          : biome === 'cloud'
          ? 1.85
          : biome === 'forest'
          ? 1.95
          : biome === 'christmas'
          ? 2.05
          : 2.15,
      movePhase: 0,
      baseX: arenaW / 2 - 115,
      baseY: floorY - 265,
      decor:
        biome === 'city'
          ? 'none'
          : biome === 'jungle'
          ? 'lantern'
          : biome === 'forest'
          ? 'fairy_lantern'
          : biome === 'christmas'
          ? 'gift_stack'
          : biome === 'alien'
          ? 'alien_crystal'
          : 'none',
    },
  ];

  const anchorKind: SwingAnchor['kind'] =
    biome === 'city'
      ? 'beam'
      : biome === 'jungle'
      ? 'vine'
      : biome === 'snow'
      ? 'icicle'
      : biome === 'desert'
      ? 'banner'
      : biome === 'jurassic'
      ? 'branch'
      : biome === 'aquatic'
      ? 'buoy'
      : biome === 'volcano'
      ? 'chain'
      : biome === 'cloud'
      ? 'thunder_ring'
      : biome === 'forest'
      ? 'magic_vine'
      : biome === 'christmas'
      ? 'garland_ring'
      : 'ufo_ring';
  const anchorKindAlt: SwingAnchor['kind'] =
    biome === 'city'
      ? 'lamp'
      : biome === 'jungle'
      ? 'vine'
      : biome === 'snow'
      ? 'icicle'
      : biome === 'desert'
      ? 'banner'
      : biome === 'jurassic'
      ? 'branch'
      : biome === 'aquatic'
      ? 'buoy'
      : biome === 'volcano'
      ? 'chain'
      : biome === 'cloud'
      ? 'thunder_ring'
      : biome === 'forest'
      ? 'magic_vine'
      : biome === 'christmas'
      ? 'garland_ring'
      : 'ufo_ring';

  const anchors: SwingAnchor[] = [
    { id: 'ba-1', x: 260, y: 215, kind: anchorKind },
    { id: 'ba-2', x: 640, y: 165, kind: anchorKindAlt },
    { id: 'ba-3', x: 1020, y: 215, kind: anchorKind },
    { id: 'ba-4', x: 450, y: 295, kind: anchorKindAlt },
    { id: 'ba-5', x: 830, y: 295, kind: anchorKindAlt },
  ];

  const pickups: Pickup[] = [
    { id: 'bp-h1', x: 220, y: floorY - 195, kind: 'health', collected: false, bobOffset: 0 },
    { id: 'bp-h2', x: arenaW - 220, y: floorY - 195, kind: 'health', collected: false, bobOffset: 2.1 },
    { id: 'bp-w1', x: arenaW / 2, y: floorY - 310, kind: 'web', collected: false, bobOffset: 1.0 },
    { id: 'bp-t1', x: 260, y: 265, kind: 'token', collected: false, bobOffset: 0.4 },
    { id: 'bp-t2', x: 640, y: 215, kind: 'token', collected: false, bobOffset: 1.4 },
    { id: 'bp-t3', x: 1020, y: 265, kind: 'token', collected: false, bobOffset: 2.4 },
  ];

  return {
    id: meta.id,
    world,
    biome,
    name: meta.name,
    subtitle: meta.subtitle,
    isBoss: true,
    bossKind: meta.bossKind,
    width: arenaW,
    height: 820,
    killY: 960,
    spawnX: 160,
    spawnY: floorY - 64,
    platforms,
    anchors,
    hazards: [],
    pickups,
    checkpoints: [],
    enemies: [],
    exit: { x: arenaW - 140, y: floorY - 110, w: 68, h: 110, active: false },
    parTime: meta.parTime,
    totalTokens: 3,
    bossSpawn: {
      x: arenaW - 280,
      y:
        meta.bossKind === 'goblin' ||
        meta.bossKind === 'dragon' ||
        meta.bossKind === 'zeus' ||
        meta.bossKind === 'goblin_elf' ||
        meta.bossKind === 'alien_overlord'
          ? 250
          : floorY - 120,
      arenaLeft: 60,
      arenaRight: arenaW - 60,
      arenaFloor: floorY,
    },
  };
}

export function buildLevel(levelId: number): LevelDef {
  const clamped = Math.max(1, Math.min(110, levelId));
  const meta = LEVEL_METADATA[clamped - 1];
  if (meta.isBoss) {
    return buildBossLevel(meta);
  }

  const world: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 =
    meta.id <= 10
      ? 1
      : meta.id <= 20
      ? 2
      : meta.id <= 30
      ? 3
      : meta.id <= 40
      ? 4
      : meta.id <= 50
      ? 5
      : meta.id <= 60
      ? 6
      : meta.id <= 70
      ? 7
      : meta.id <= 80
      ? 8
      : meta.id <= 90
      ? 9
      : meta.id <= 100
      ? 10
      : 11;
  const biome: BiomeId =
    world === 1
      ? 'city'
      : world === 2
      ? 'jungle'
      : world === 3
      ? 'snow'
      : world === 4
      ? 'desert'
      : world === 5
      ? 'jurassic'
      : world === 6
      ? 'aquatic'
      : world === 7
      ? 'volcano'
      : world === 8
      ? 'cloud'
      : world === 9
      ? 'forest'
      : world === 10
      ? 'christmas'
      : 'alien';
  const rand = createSeededRandom(
    meta.id * 97 +
      (world === 11
        ? 14197
        : world === 10
        ? 12251
        : world === 9
        ? 10429
        : world === 8
        ? 8893
        : world === 7
        ? 7193
        : world === 6
        ? 5557
        : world === 5
        ? 4111
        : world === 4
        ? 2719
        : world === 3
        ? 1499
        : world === 2
        ? 733
        : 11)
  );

  const platforms: Platform[] = [];
  const anchors: SwingAnchor[] = [];
  const hazards: Hazard[] = [];
  const pickups: Pickup[] = [];
  const checkpoints: Checkpoint[] = [];
  const enemies: Enemy[] = [];

  const cityDecors: Platform['decor'][] = ['watertower', 'antenna', 'billboard', 'crane', 'none'];
  const jungleDecors: Platform['decor'][] = ['vines', 'mushrooms', 'lantern', 'none'];
  const snowDecors: Platform['decor'][] = ['pine', 'snowman', 'lampost', 'none'];
  const desertDecors: Platform['decor'][] = ['cactus', 'obelisk', 'banner', 'none'];
  const jurassicDecors: Platform['decor'][] = ['fern', 'volcano_rock', 'dino_egg', 'none'];
  const aquaticDecors: Platform['decor'][] = ['coral', 'shell', 'seaweed', 'none'];
  const volcanoDecors: Platform['decor'][] = ['obsidian_spire', 'volcano_vent', 'ember_pot', 'none'];
  const cloudDecors: Platform['decor'][] = ['pillar', 'cloud_puff', 'lightning_rod', 'none'];
  const forestDecors: Platform['decor'][] = ['glow_shroom', 'fairy_lantern', 'rune_stone', 'none'];
  const christmasDecors: Platform['decor'][] = ['xmas_tree', 'gift_stack', 'candy_pole', 'none'];
  const alienDecors: Platform['decor'][] = ['alien_shroom', 'alien_crystal', 'ufo_beacon', 'none'];

  const basePlatKind: PlatformKind =
    biome === 'city'
      ? 'roof'
      : biome === 'jungle'
      ? 'ruin'
      : biome === 'snow'
      ? 'snowroof'
      : biome === 'desert'
      ? 'sandstone'
      : biome === 'jurassic'
      ? 'fossil'
      : biome === 'aquatic'
      ? 'coral'
      : biome === 'volcano'
      ? 'obsidian'
      : biome === 'cloud'
      ? 'cloud'
      : biome === 'forest'
      ? 'mossy_wood'
      : biome === 'christmas'
      ? 'snow_cabin'
      : 'alien_rock';
  const altPlatKind: PlatformKind =
    biome === 'city'
      ? 'steel'
      : biome === 'jungle'
      ? 'moss'
      : biome === 'snow'
      ? 'ice'
      : biome === 'desert'
      ? 'dune'
      : biome === 'jurassic'
      ? 'fern'
      : biome === 'aquatic'
      ? 'kelp'
      : biome === 'volcano'
      ? 'basalt'
      : biome === 'cloud'
      ? 'marble'
      : biome === 'forest'
      ? 'mushroom_cap'
      : biome === 'christmas'
      ? 'candy_cane'
      : 'alien_pad';

  // Starting safe rooftop / ruin / snowy roof / desert sandstone / fossil / coral / obsidian / cloud / forest / christmas ledge
  let cursorX = 0;
  let cursorY = 540;
  platforms.push({
    id: `p-start`,
    x: 0,
    y: cursorY,
    w: 380,
    h: 340,
    kind: basePlatKind,
    baseX: 0,
    baseY: cursorY,
    decor:
      biome === 'city'
        ? 'watertower'
        : biome === 'jungle'
        ? 'vines'
        : biome === 'snow'
        ? 'pine'
        : biome === 'desert'
        ? 'obelisk'
        : biome === 'jurassic'
        ? 'fern'
        : biome === 'aquatic'
        ? 'coral'
        : biome === 'volcano'
        ? 'obsidian_spire'
        : biome === 'cloud'
        ? 'pillar'
        : biome === 'forest'
        ? 'glow_shroom'
        : biome === 'christmas'
        ? 'xmas_tree'
        : 'alien_shroom',
  });

  // Gentle intro tokens
  for (let i = 0; i < 3; i++) {
    pickups.push({
      id: `pk-start-${i}`,
      x: 200 + i * 52,
      y: cursorY - 48,
      kind: 'token',
      collected: false,
      bobOffset: i * 0.7,
    });
  }

  cursorX = 380;
  const checkpointAt = Math.floor(meta.segments / 2);

  for (let i = 0; i < meta.segments; i++) {
    const isCheckpointSeg = i === checkpointAt;
    const baseGap = 115 + rand() * 95;
    const gap = Math.round(
      Math.max(88, Math.min(280, baseGap * meta.gapScale + (meta.swingHeavy && i % 2 === 1 ? 55 : 0)))
    );

    const deltaY = Math.round((rand() - 0.48) * 185 * meta.verticality);
    const nextY = Math.max(300, Math.min(620, cursorY + deltaY));
    const width = isCheckpointSeg
      ? 360
      : Math.round(210 + rand() * 210);

    const nextX = cursorX + gap;

    // Guarantee overhead swing anchor for wider gaps or swing-heavy levels
    if (gap > 140 || (meta.swingHeavy && rand() < 0.65)) {
      const anchorX = cursorX + gap * 0.5;
      const anchorY = Math.min(cursorY, nextY) - 185 - rand() * 55;
      anchors.push({
        id: `a-${i}`,
        x: anchorX,
        y: Math.max(120, anchorY),
        kind:
          biome === 'city'
            ? rand() < 0.5
              ? 'lamp'
              : 'beam'
            : biome === 'jungle'
            ? 'vine'
            : biome === 'snow'
            ? 'icicle'
            : biome === 'desert'
            ? 'banner'
            : biome === 'jurassic'
            ? 'branch'
            : biome === 'aquatic'
            ? 'buoy'
            : biome === 'volcano'
            ? 'chain'
            : biome === 'cloud'
            ? 'thunder_ring'
            : biome === 'forest'
            ? 'magic_vine'
            : biome === 'christmas'
            ? 'garland_ring'
            : 'ufo_ring',
      });

      // Arc of tokens beneath the swing
      pickups.push({
        id: `pk-arc-${i}`,
        x: anchorX,
        y: Math.min(cursorY, nextY) - 55,
        kind: 'token',
        collected: false,
        bobOffset: rand() * 4,
      });
    }

    // Platform type
    let kind: PlatformKind = basePlatKind;
    let moveAxis: 'x' | 'y' | undefined;
    let moveRange: number | undefined;
    let moveSpeed: number | undefined;

    if (!isCheckpointSeg && i > 0) {
      const r = rand();
      if (r < meta.movingRatio) {
        kind = 'moving';
        moveAxis = rand() < 0.55 ? 'x' : 'y';
        moveRange = moveAxis === 'x' ? 46 + Math.round(rand() * 34) : 48 + Math.round(rand() * 42);
        moveSpeed = 1.05 + rand() * 0.65 + (world >= 2 ? 0.25 : 0);
      } else if (r < meta.movingRatio + meta.crumbleRatio) {
        kind = 'crumble';
      } else if (biome === 'jungle' && rand() < 0.45) {
        kind = 'moss';
      } else if (biome === 'snow' && rand() < 0.48) {
        kind = 'ice';
      } else if (biome === 'desert' && rand() < 0.42) {
        kind = 'dune';
      } else if (biome === 'jurassic' && rand() < 0.45) {
        kind = 'fern';
      } else if (biome === 'aquatic' && rand() < 0.46) {
        kind = 'kelp';
      } else if (biome === 'volcano' && rand() < 0.46) {
        kind = 'basalt';
      } else if (biome === 'cloud' && rand() < 0.46) {
        kind = 'marble';
      } else if (biome === 'forest' && rand() < 0.48) {
        kind = 'mushroom_cap';
      } else if (biome === 'christmas' && rand() < 0.48) {
        kind = 'candy_cane';
      } else if (biome === 'alien' && rand() < 0.48) {
        kind = 'alien_pad';
      } else if (biome === 'city' && rand() < 0.3) {
        kind = 'steel';
      }
    }

    const platHeight = kind === 'moving' || kind === 'crumble' ? 30 : 380;
    const decors =
      biome === 'city'
        ? cityDecors
        : biome === 'jungle'
        ? jungleDecors
        : biome === 'snow'
        ? snowDecors
        : biome === 'desert'
        ? desertDecors
        : biome === 'jurassic'
        ? jurassicDecors
        : biome === 'aquatic'
        ? aquaticDecors
        : biome === 'volcano'
        ? volcanoDecors
        : biome === 'cloud'
        ? cloudDecors
        : biome === 'forest'
        ? forestDecors
        : biome === 'christmas'
        ? christmasDecors
        : alienDecors;
    const decor = isCheckpointSeg
      ? biome === 'city'
        ? 'billboard'
        : biome === 'jungle'
        ? 'lantern'
        : biome === 'snow'
        ? 'lampost'
        : biome === 'desert'
        ? 'banner'
        : biome === 'jurassic'
        ? 'dino_egg'
        : biome === 'aquatic'
        ? 'shell'
        : biome === 'volcano'
        ? 'ember_pot'
        : biome === 'cloud'
        ? 'cloud_puff'
        : biome === 'forest'
        ? 'fairy_lantern'
        : biome === 'christmas'
        ? 'gift_stack'
        : 'ufo_beacon'
      : kind === 'roof' ||
        kind === 'ruin' ||
        kind === 'snowroof' ||
        kind === 'sandstone' ||
        kind === 'fossil' ||
        kind === 'coral' ||
        kind === 'obsidian' ||
        kind === 'cloud' ||
        kind === 'mossy_wood' ||
        kind === 'snow_cabin' ||
        kind === 'alien_rock'
      ? decors[Math.floor(rand() * decors.length)]
      : 'none';

    platforms.push({
      id: `p-${i}`,
      x: nextX,
      y: nextY,
      w: kind === 'moving' ? Math.max(150, Math.min(200, width)) : width,
      h: platHeight,
      kind,
      moveAxis,
      moveRange,
      moveSpeed,
      movePhase: rand() * Math.PI * 2,
      baseX: nextX,
      baseY: nextY,
      decor,
    });

    const actualW = kind === 'moving' ? Math.max(150, Math.min(200, width)) : width;

    // Optional upper bonus platform with extra collectibles or health
    if (!isCheckpointSeg && i % 2 === 1 && rand() < 0.62) {
      const bonusW = 140 + Math.round(rand() * 70);
      const bonusX = nextX + Math.max(10, (actualW - bonusW) * 0.5);
      const bonusY = nextY - 145;
      platforms.push({
        id: `p-up-${i}`,
        x: bonusX,
        y: bonusY,
        w: bonusW,
        h: 24,
        kind: altPlatKind,
        baseX: bonusX,
        baseY: bonusY,
        decor:
          biome === 'jungle'
            ? 'mushrooms'
            : biome === 'snow'
            ? 'snowman'
            : biome === 'desert'
            ? 'cactus'
            : biome === 'jurassic'
            ? 'fern'
            : biome === 'aquatic'
            ? 'seaweed'
            : biome === 'volcano'
            ? 'volcano_vent'
            : biome === 'cloud'
            ? 'lightning_rod'
            : biome === 'forest'
            ? 'glow_shroom'
            : biome === 'christmas'
            ? 'gift_stack'
            : biome === 'alien'
            ? 'alien_crystal'
            : 'none',
      });
      pickups.push({
        id: `pk-up-${i}`,
        x: bonusX + bonusW * 0.5,
        y: bonusY - 40,
        kind: rand() < 0.35 ? 'health' : rand() < 0.6 ? 'web' : 'token',
        collected: false,
        bobOffset: rand() * 5,
      });
    }

    // Tokens on main platform
    const tokenCount = isCheckpointSeg ? 2 : 1 + Math.floor(rand() * 2);
    for (let t = 0; t < tokenCount; t++) {
      pickups.push({
        id: `pk-${i}-${t}`,
        x: nextX + 46 + ((actualW - 92) * (t + 0.5)) / tokenCount,
        y: nextY - 42,
        kind: 'token',
        collected: false,
        bobOffset: (i + t) * 0.8,
      });
    }

    // Checkpoint in the middle of the level
    if (isCheckpointSeg) {
      checkpoints.push({
        id: `cp-${i}`,
        x: nextX + actualW * 0.5,
        y: nextY,
        activated: false,
      });
      pickups.push({
        id: `pk-cp-h`,
        x: nextX + actualW * 0.5 + 58,
        y: nextY - 42,
        kind: 'health',
        collected: false,
        bobOffset: 0.5,
      });
    } else if (kind !== 'moving' && kind !== 'crumble' && actualW >= 240 && rand() < meta.hazardRatio) {
      // Hazard strip leaving plenty of jumpable safe space on both sides
      const hw = Math.min(72, actualW * 0.28);
      hazards.push({
        id: `hz-${i}`,
        x: nextX + actualW * 0.5 - hw * 0.5,
        y: nextY - 14,
        w: hw,
        h: 16,
        kind:
          biome === 'city'
            ? 'electric'
            : biome === 'jungle'
            ? rand() < 0.5
              ? 'thorns'
              : 'acid'
            : biome === 'snow'
            ? 'icicles'
            : biome === 'desert'
            ? 'spikes'
            : biome === 'jurassic'
            ? 'lava'
            : biome === 'aquatic'
            ? 'jellyfish'
            : biome === 'volcano'
            ? 'lava'
            : biome === 'cloud'
            ? 'lightning_arc'
            : biome === 'forest'
            ? 'bramble'
            : biome === 'christmas'
            ? 'ice_present'
            : 'plasma_pool',
        pulseOffset: rand() * 5,
      });
    }

    // Enemies
    if (!isCheckpointSeg) {
      const shouldSpawnGround = actualW >= 220 && rand() < meta.enemyDensity * 0.72;
      if (shouldSpawnGround) {
        const roll = rand();
        let kindE: EnemyKind = 'thug';
        if (world >= 2 && roll < 0.45) kindE = 'stalker';
        else if (roll > 0.72) kindE = 'turret';

        const ex = nextX + actualW * 0.55;
        const ey = nextY - (kindE === 'turret' ? 42 : kindE === 'stalker' ? 46 : 52);
        enemies.push(makeEnemy(`en-g-${i}`, kindE, ex, ey, nextX + 26, nextX + actualW - 60, meta.id));
      }

      if (rand() < meta.enemyDensity * 0.55) {
        const dx = nextX + actualW * 0.4;
        const dy = nextY - 135 - rand() * 65;
        enemies.push(makeEnemy(`en-d-${i}`, 'drone', dx, dy, nextX - 60, nextX + actualW + 60, meta.id));
      }
    }

    cursorX = nextX + actualW;
    cursorY = nextY;
  }

  // Final exit platform
  const exitGap = 135;
  const exitX = cursorX + exitGap;
  const exitY = Math.max(320, Math.min(560, cursorY - 10));
  const exitW = 360;

  anchors.push({
    id: 'a-exit',
    x: cursorX + exitGap * 0.5,
    y: Math.max(120, exitY - 175),
    kind:
      biome === 'city'
        ? 'lamp'
        : biome === 'jungle'
        ? 'vine'
        : biome === 'snow'
        ? 'icicle'
        : biome === 'desert'
        ? 'banner'
        : biome === 'jurassic'
        ? 'branch'
        : biome === 'aquatic'
        ? 'buoy'
        : biome === 'volcano'
        ? 'chain'
        : biome === 'cloud'
        ? 'thunder_ring'
        : biome === 'forest'
        ? 'magic_vine'
        : biome === 'christmas'
        ? 'garland_ring'
        : 'ufo_ring',
  });

  platforms.push({
    id: 'p-exit',
    x: exitX,
    y: exitY,
    w: exitW,
    h: 380,
    kind: basePlatKind,
    baseX: exitX,
    baseY: exitY,
    decor:
      biome === 'city'
        ? 'antenna'
        : biome === 'jungle'
        ? 'vines'
        : biome === 'snow'
        ? 'pine'
        : biome === 'desert'
        ? 'obelisk'
        : biome === 'jurassic'
        ? 'volcano_rock'
        : biome === 'aquatic'
        ? 'coral'
        : biome === 'volcano'
        ? 'obsidian_spire'
        : biome === 'cloud'
        ? 'pillar'
        : biome === 'forest'
        ? 'rune_stone'
        : biome === 'christmas'
        ? 'xmas_tree'
        : 'alien_crystal',
  });

  const totalTokens = pickups.filter((p) => p.kind === 'token').length;

  return {
    id: meta.id,
    world,
    biome,
    name: meta.name,
    subtitle: meta.subtitle,
    isBoss: false,
    width: exitX + exitW,
    height: 820,
    killY: 980,
    spawnX: 110,
    spawnY: 460,
    platforms,
    anchors,
    hazards,
    pickups,
    checkpoints,
    enemies,
    exit: {
      x: exitX + exitW - 130,
      y: exitY - 118,
      w: 68,
      h: 118,
      active: true,
    },
    parTime: meta.parTime,
    totalTokens,
  };
}
