import type { BackpackId, LevelRecord, MountId, SaveData, SuitId } from './types';
import { getBackpack } from './backpacks';
import { getMount } from './mounts';
import { getSuit, isSuitFreePromo } from './suits';

const STORAGE_KEY = 'spiderman_ombres_save_v1';

export function defaultSave(): SaveData {
  return {
    unlockedLevel: 1,
    records: {},
    totalScore: 0,
    pointsBalance: 0,
    unlockedSuits: ['classic'],
    equippedSuit: 'classic',
    unlockedMounts: [],
    equippedMount: 'none',
    unlockedBackpacks: [],
    equippedBackpack: 'none',
    muted: false,
    campaignCompleted: false,
  };
}

export function loadSave(): SaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const totalScore = typeof parsed.totalScore === 'number' ? parsed.totalScore : 0;
    const records = parsed.records && typeof parsed.records === 'object' ? parsed.records : {};
    const campaignCompleted = Boolean(parsed.campaignCompleted);
    const unlockedSuitsSet = new Set<SuitId>(
      Array.isArray(parsed.unlockedSuits) && parsed.unlockedSuits.length > 0
        ? ['classic', ...parsed.unlockedSuits]
        : ['classic']
    );
    if (records[100]?.completed || campaignCompleted) {
      unlockedSuitsSet.add('santa');
    }
    const unlockedSuits: SuitId[] = Array.from(unlockedSuitsSet);
    const equippedSuit: SuitId =
      parsed.equippedSuit && unlockedSuits.includes(parsed.equippedSuit)
        ? parsed.equippedSuit
        : 'classic';

    const unlockedMounts: MountId[] = Array.isArray(parsed.unlockedMounts)
      ? Array.from(
          new Set<MountId>(
            parsed.unlockedMounts.filter(
              (m) =>
                m === 'moto' ||
                m === 'jet' ||
                m === 'trex' ||
                m === 'shark' ||
                m === 'dragon' ||
                m === 'lightning_sheep' ||
                m === 'falcon' ||
                m === 'unicorn' ||
                m === 'rudolph'
            )
          )
        )
      : [];
    const equippedMount: MountId =
      parsed.equippedMount &&
      (parsed.equippedMount === 'none' || unlockedMounts.includes(parsed.equippedMount))
        ? parsed.equippedMount
        : 'none';

    const unlockedBackpacks: BackpackId[] = Array.isArray(parsed.unlockedBackpacks)
      ? Array.from(
          new Set<BackpackId>(
            parsed.unlockedBackpacks.filter(
              (b) =>
                b === 'normal' ||
                b === 'spiderman' ||
                b === 'venom' ||
                b === 'docock' ||
                b === 'gwen' ||
                b === 'zeus' ||
                b === 'flower' ||
                b === 'santa_sack'
            )
          )
        )
      : [];
    const equippedBackpack: BackpackId =
      parsed.equippedBackpack &&
      (parsed.equippedBackpack === 'none' || unlockedBackpacks.includes(parsed.equippedBackpack))
        ? parsed.equippedBackpack
        : 'none';

    return {
      unlockedLevel:
        typeof parsed.unlockedLevel === 'number' ? Math.max(1, Math.min(100, parsed.unlockedLevel)) : 1,
      records,
      totalScore,
      pointsBalance:
        typeof parsed.pointsBalance === 'number' ? Math.max(0, parsed.pointsBalance) : totalScore,
      unlockedSuits,
      equippedSuit,
      unlockedMounts,
      equippedMount,
      unlockedBackpacks,
      equippedBackpack,
      muted: Boolean(parsed.muted),
      campaignCompleted,
    };
  } catch {
    return defaultSave();
  }
}

export function persistSave(data: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordLevelCompletion(
  save: SaveData,
  levelId: number,
  score: number,
  time: number,
  stars: number,
  tokensFound: number,
  totalTokens: number
): SaveData {
  const prev = save.records[levelId];
  const updatedRecord: LevelRecord = {
    completed: true,
    stars: Math.max(prev?.stars ?? 0, stars),
    bestScore: Math.max(prev?.bestScore ?? 0, score),
    bestTime: prev?.bestTime ? Math.min(prev.bestTime, time) : time,
    tokensFound: Math.max(prev?.tokensFound ?? 0, tokensFound),
    totalTokens,
  };
  const records = { ...save.records, [levelId]: updatedRecord };
  const totalScore = Object.values(records).reduce((acc, r) => acc + r.bestScore, 0);
  const unlockedLevel = Math.min(100, Math.max(save.unlockedLevel, levelId + 1));
  const unlockedSuits =
    levelId === 100 && !save.unlockedSuits.includes('santa')
      ? [...save.unlockedSuits, 'santa' as SuitId]
      : save.unlockedSuits;
  const next: SaveData = {
    ...save,
    records,
    totalScore,
    // Every completed level awards its full score to the spendable wallet
    pointsBalance: save.pointsBalance + score,
    unlockedLevel,
    unlockedSuits,
    campaignCompleted: save.campaignCompleted || levelId === 100,
  };
  persistSave(next);
  return next;
}

export function purchaseSuit(save: SaveData, suitId: SuitId): SaveData {
  if (save.unlockedSuits.includes(suitId)) {
    const next = { ...save, equippedSuit: suitId };
    persistSave(next);
    return next;
  }
  const spec = getSuit(suitId);
  const freePromo = isSuitFreePromo(spec);
  if (spec.unlockAfterLevel && !freePromo) {
    const bossDefeated = Boolean(
      save.records[spec.unlockAfterLevel]?.completed ||
        (spec.unlockAfterLevel === 100 && save.campaignCompleted)
    );
    if (!bossDefeated) {
      return save;
    }
  }
  if (!freePromo && save.pointsBalance < spec.price) {
    return save;
  }
  const effectivePrice = freePromo ? 0 : spec.price;
  const next: SaveData = {
    ...save,
    pointsBalance: save.pointsBalance - effectivePrice,
    unlockedSuits: [...save.unlockedSuits, suitId],
    equippedSuit: suitId,
  };
  persistSave(next);
  return next;
}

export function equipSuit(save: SaveData, suitId: SuitId): SaveData {
  if (!save.unlockedSuits.includes(suitId)) return save;
  const next = { ...save, equippedSuit: suitId };
  persistSave(next);
  return next;
}

export function purchaseMount(save: SaveData, mountId: MountId): SaveData {
  if (mountId === 'none') {
    return equipMount(save, 'none');
  }
  if (save.unlockedMounts.includes(mountId)) {
    const next = { ...save, equippedMount: mountId };
    persistSave(next);
    return next;
  }
  const spec = getMount(mountId);
  if (!spec || save.pointsBalance < spec.price) {
    return save;
  }
  const next: SaveData = {
    ...save,
    pointsBalance: save.pointsBalance - spec.price,
    unlockedMounts: [...save.unlockedMounts, mountId],
    equippedMount: mountId,
  };
  persistSave(next);
  return next;
}

export function equipMount(save: SaveData, mountId: MountId): SaveData {
  if (mountId !== 'none' && !save.unlockedMounts.includes(mountId)) return save;
  const next = { ...save, equippedMount: mountId };
  persistSave(next);
  return next;
}

export function purchaseBackpack(save: SaveData, backpackId: BackpackId): SaveData {
  if (backpackId === 'none') {
    return equipBackpack(save, 'none');
  }
  if (save.unlockedBackpacks.includes(backpackId)) {
    const next = { ...save, equippedBackpack: backpackId };
    persistSave(next);
    return next;
  }
  const spec = getBackpack(backpackId);
  if (!spec || save.pointsBalance < spec.price) {
    return save;
  }
  const next: SaveData = {
    ...save,
    pointsBalance: save.pointsBalance - spec.price,
    unlockedBackpacks: [...save.unlockedBackpacks, backpackId],
    equippedBackpack: backpackId,
  };
  persistSave(next);
  return next;
}

export function equipBackpack(save: SaveData, backpackId: BackpackId): SaveData {
  if (backpackId !== 'none' && !save.unlockedBackpacks.includes(backpackId)) return save;
  const next = { ...save, equippedBackpack: backpackId };
  persistSave(next);
  return next;
}
