import { z } from 'zod';
import type { MinionId, SpellId, TalentId } from './types';
import { BOND_GIFTS, BOND_THRESHOLDS, bondLevelFor } from '../data/bond';
import { ENEMY_ORDER } from '../data/enemies';
import { LEVELS } from '../data/levels';
import { MINION_ORDER, STARTER_MINIONS } from '../data/minions';
import { TALENT_ORDER, TALENTS } from '../data/spells';

const KEY = 'minion-summoner/save';

const volume = z.number().min(0).max(1);

export const settingsSchema = z.object({
  music: volume.catch(0.5),
  sfx: volume.catch(0.7),
  shake: z.boolean().catch(true),
  damageNumbers: z.boolean().catch(true),
  reducedMotion: z.boolean().catch(() => matchMedia('(prefers-reduced-motion: reduce)').matches),
});
export type Settings = z.infer<typeof settingsSchema>;

const saveSchema = z.object({
  version: z.literal(1),
  crystals: z.number().int().min(0).catch(0),
  /** Level id -> best star count. */
  stars: z.record(z.string(), z.number().int().min(0).max(3)).catch({}),
  talents: z.record(z.string(), z.number().int().min(0)).catch({}),
  loadout: z.array(z.string()).catch([]),
  seenEnemies: z.array(z.string()).catch([]),
  seenDialogues: z.array(z.string()).catch([]),
  /** Level missions already paid, as `missionKey` builds them. */
  missions: z.array(z.string()).catch([]),
  /** Friendship points with the witch. */
  bond: z.number().int().min(0).catch(0),
  /** Conversation topics already finished. */
  talks: z.array(z.string()).catch([]),
  /** Once-a-day gestures already rewarded on `date` (local YYYY-MM-DD). */
  daily: z.object({ date: z.string(), acts: z.array(z.string()) }).catch({ date: '', acts: [] }),
  tutorialDone: z.boolean().catch(false),
  endlessBest: z.number().int().min(0).catch(0),
  settings: settingsSchema.catch(() => settingsSchema.parse({})),
});
export type SaveData = z.infer<typeof saveSchema>;

export const freshSave = (): SaveData => saveSchema.parse({ version: 1 });

/** Minion levels were removed from the game; saves from before that still carry them. */
const retiredSchema = z.object({ minionLevels: z.record(z.string(), z.number().int().min(1).max(5)).catch({}) });
/** Crystals a minion's level had cost in total, by level. */
const RETIRED_LEVEL_SPEND = [0, 0, 30, 80, 160, 280];

/** Returns what was spent on minion levels. The field is dropped on the next write, so this pays once. */
function retiredRefund(raw: unknown): number {
  const levels = retiredSchema.safeParse(raw).data?.minionLevels ?? {};
  return Object.values(levels).reduce((sum, level) => sum + (RETIRED_LEVEL_SPEND[level] ?? 0), 0);
}

export function loadSave(): SaveData {
  try {
    const stored = localStorage.getItem(KEY);
    const raw: unknown = stored ? JSON.parse(stored) : null;
    const parsed = saveSchema.safeParse(raw);
    if (parsed.success) return { ...parsed.data, crystals: parsed.data.crystals + retiredRefund(raw) };
  } catch {
    // Unreadable or blocked storage: play with a fresh in-memory save.
  }
  return freshSave();
}

export function writeSave(save: SaveData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Storage full or blocked; the session keeps working without persistence.
  }
}

export function unlockedMinions(save: SaveData): MinionId[] {
  const unlocked = new Set<MinionId>(STARTER_MINIONS);
  for (const level of LEVELS) if (level.unlocks && (save.stars[level.id] ?? 0) > 0) unlocked.add(level.unlocks);
  return MINION_ORDER.filter((id) => unlocked.has(id));
}

export const unlockedSpells = (save: SaveData): SpellId[] =>
  LEVELS.flatMap((level) => (level.unlocksSpell && (save.stars[level.id] ?? 0) > 0 ? [level.unlocksSpell] : []));

export function talentLevels(save: SaveData): Record<TalentId, number> {
  return Object.fromEntries(
    TALENT_ORDER.map((id) => [id, Math.min(TALENTS[id].max, save.talents[id] ?? 0)]),
  ) as Record<TalentId, number>;
}

const TOP_BOND = BOND_THRESHOLDS.at(-1)!;

export const isAllUnlocked = (save: SaveData): boolean =>
  save.bond >= TOP_BOND && LEVELS.every(({ id }) => (save.stars[id] ?? 0) > 0)
  && ENEMY_ORDER.every((id) => save.seenEnemies.includes(id));

/**
 * Opens every level, minion, spell, topic and codex page. Beaten levels keep their stars and new ones get one.
 * First-clear crystals and friendship gifts are paid here, because skipping ahead would otherwise lose them.
 */
export function unlockAll(save: SaveData): SaveData {
  const skipped = LEVELS.filter(({ id }) => !(save.stars[id] ?? 0));
  const gifts = BOND_GIFTS.slice(bondLevelFor(save.bond));
  return {
    ...save,
    stars: { ...save.stars, ...Object.fromEntries(skipped.map(({ id }) => [id, 1])) },
    seenEnemies: [...ENEMY_ORDER],
    bond: Math.max(save.bond, TOP_BOND),
    crystals: [...skipped.map((level) => level.crystals), ...gifts].reduce((sum, n) => sum + n, save.crystals),
  };
}

export const isLevelOpen = (save: SaveData, index: number): boolean =>
  index === 0 || (save.stars[LEVELS[index - 1]!.id] ?? 0) > 0;
