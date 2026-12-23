export interface SunoTrack {
  id: string;
  title: string;
  embedUrl: string;
  shareUrl: string;
  durationSec: number;
}

export const SUNO_TRACKS: SunoTrack[] = [
  {
    id: 'fc5e854a-1cf4-43d7-9c92-b260ae0a06b2',
    title: 'Souchi le Rasta Dog',
    embedUrl: 'https://suno.com/embed/fc5e854a-1cf4-43d7-9c92-b260ae0a06b2',
    shareUrl: 'https://suno.com/s/Jc2S35HXJK397mek',
    durationSec: 210,
  },
  {
    id: '75051606-0009-4af4-95d7-61386dbcf1cc',
    title: 'Le Temple Maudit',
    embedUrl: 'https://suno.com/embed/75051606-0009-4af4-95d7-61386dbcf1cc',
    shareUrl: 'https://suno.com/s/HTK1EYPqFPEJqPHe',
    durationSec: 179,
  },
  {
    id: '3d528b0e-a7bb-49c3-977d-d4e44243e05b',
    title: 'Chien Foufou',
    embedUrl: 'https://suno.com/embed/3d528b0e-a7bb-49c3-977d-d4e44243e05b',
    shareUrl: 'https://suno.com/s/uDMR4WYZUMFUci2W',
    durationSec: 150,
  },
  {
    id: '718ac47a-3e69-4346-813f-c5395273d5f5',
    title: 'L’Ourson de Verre',
    embedUrl: 'https://suno.com/embed/718ac47a-3e69-4346-813f-c5395273d5f5',
    shareUrl: 'https://suno.com/s/sfj6GdSqKLLYTj4u',
    durationSec: 179,
  },
  {
    id: '5de6fcc8-385a-486e-940b-dcb2e43e5bfc',
    title: 'Plier sans rompre',
    embedUrl: 'https://suno.com/embed/5de6fcc8-385a-486e-940b-dcb2e43e5bfc',
    shareUrl: 'https://suno.com/s/6t7sJz8HDeeIibZt',
    durationSec: 180,
  },
  {
    id: '61d8584f-e18a-4716-81eb-40cc24099e19',
    title: 'Léviator Shiny',
    embedUrl: 'https://suno.com/embed/61d8584f-e18a-4716-81eb-40cc24099e19',
    shareUrl: 'https://suno.com/s/nTWEspO9apiUOSja',
    durationSec: 172,
  },
  {
    id: 'f6cb4573-3c31-462c-ac42-d5374271c43d',
    title: 'Les Rois des Toits',
    embedUrl: 'https://suno.com/embed/f6cb4573-3c31-462c-ac42-d5374271c43d',
    shareUrl: 'https://suno.com/s/aahEPWbnVmPIYvJS',
    durationSec: 178,
  },
  {
    id: 'b81ab10e-e343-413f-997d-ec9eabd33c01',
    title: 'Fréquence Zéro-Gravité (1)',
    embedUrl: 'https://suno.com/embed/b81ab10e-e343-413f-997d-ec9eabd33c01',
    shareUrl: 'https://suno.com/s/2y8Zm59wnNG8j784',
    durationSec: 180,
  },
  {
    id: '98f67832-a8fe-4fb8-b979-5841472784f2',
    title: 'Fréquence Zéro-Gravité (2)',
    embedUrl: 'https://suno.com/embed/98f67832-a8fe-4fb8-b979-5841472784f2',
    shareUrl: 'https://suno.com/s/gALxT45y62H7j5k0',
    durationSec: 180,
  },
  {
    id: '42025386-bd8c-4bbe-8ee3-2b9a58d7cfe9',
    title: 'L’éclipse d’ébène',
    embedUrl: 'https://suno.com/embed/42025386-bd8c-4bbe-8ee3-2b9a58d7cfe9',
    shareUrl: 'https://suno.com/s/qrhcZ6CBForFkLY8',
    durationSec: 180,
  },
];

/** Fisher-Yates shuffle returning a new index permutation. Avoids repeating `avoidFirst`. */
export function buildShuffledOrder(length: number, avoidFirst?: number): number[] {
  const order = Array.from({ length }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = order[i];
    order[i] = order[j];
    order[j] = tmp;
  }
  if (avoidFirst !== undefined && order.length > 1 && order[0] === avoidFirst) {
    const swapIdx = 1 + Math.floor(Math.random() * (order.length - 1));
    const tmp = order[0];
    order[0] = order[swapIdx];
    order[swapIdx] = tmp;
  }
  return order;
}
