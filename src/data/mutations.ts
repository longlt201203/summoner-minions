import { createRng, shuffled, type Rng } from '../core/rng';
import type { EnemyId, LevelDef, MutationId, StatusId, WaveDef } from '../core/types';
import { ENEMIES } from './enemies';
import { LEVELS } from './levels';

/** A power that a few random enemies carry on top of their species and element. */
export interface MutationDef {
  color: number;
  /** Story stage at which it first appears: a level's index, or a little ahead of the wave in endless mode. */
  from: number;
  /** Pointless on enemies that fly past minions without attacking. */
  grounded?: boolean;
  /** Movement multiplier. */
  speed?: number;
  /** Statuses that slide off. */
  blocks?: StatusId[];
  /** Cannot be knocked back. */
  unmoved?: boolean;
  /** Fraction of max health regained by each attack that lands. */
  leech?: number;
  /** Explosion on death. */
  blast?: { radius: number; damage: number };
  /** Slips every nth minion attack. Spells always connect. */
  dodgeEvery?: number;
  /** Multipliers for other enemies nearby. */
  rally?: { radius: number; speed: number; damage: number };
  /** Rises once with this fraction of health. */
  revive?: number;
}

export const MUTATIONS: Record<MutationId, MutationDef> = {
  swift: { color: 0x7ff0e0, from: 0, speed: 1.5, blocks: ['chill'] },
  steadfast: { color: 0xc9d2e6, from: 1, blocks: ['freeze', 'stun', 'root'], unmoved: true },
  vampiric: { color: 0xff6480, from: 2, grounded: true, leech: 0.1 },
  volatile: { color: 0xffa04a, from: 4, blast: { radius: 1.3, damage: 90 } },
  evasive: { color: 0xc9a4ff, from: 6, dodgeEvery: 3 },
  commander: { color: 0xffd75e, from: 9, rally: { radius: 1.8, speed: 1.25, damage: 1.3 } },
  undying: { color: 0x9af07a, from: 12, revive: 0.5 },
};
export const MUTATION_ORDER = Object.keys(MUTATIONS) as MutationId[];

/** Every mutant is also tougher. */
export const MUTANT_HEALTH = 1.2;

/** Act two starts at this level index. */
const ACT_TWO = 12;
/** Mutants in a campaign level: one at first, one more every two levels, then every four in act two. */
export const mutantCount = (levelIndex: number): number =>
  levelIndex < ACT_TWO ? 1 + Math.floor(levelIndex / 2) : 6 + Math.floor((levelIndex - ACT_TWO) / 4);
/** Mutants in an endless wave. The first wave has none. */
const endlessMutantCount = (waveIndex: number): number => Math.min(6, Math.floor((waveIndex + 2) / 3));

/** One chosen spawn: the `nth` enemy of a group in its wave. */
export interface Mutant {
  group: number;
  nth: number;
  mutation: MutationId;
}

const slotsIn = (wave: WaveDef): { group: number; nth: number; enemy: EnemyId }[] =>
  wave.groups.flatMap(({ enemy, count }, group) =>
    ENEMIES[enemy].boss ? [] : Array.from({ length: count }, (_, nth) => ({ group, nth, enemy })));

function mutationFor(enemy: EnemyId, stage: number, rng: Rng): MutationId {
  const pool = MUTATION_ORDER.filter((id) => MUTATIONS[id].from <= stage && !(MUTATIONS[id].grounded && ENEMIES[enemy].flying));
  return pool[Math.floor(rng() * pool.length)]!;
}

/** Picks a campaign level's mutants, by wave. The opening wave is spared so the first minions can be set up. */
export function planMutants(level: LevelDef, seed: number): Mutant[][] {
  const rng = createRng(seed ^ 0x5eed);
  const stage = Math.max(0, LEVELS.indexOf(level));
  const slots = level.waves.flatMap((wave, index) => (index ? slotsIn(wave).map((slot) => ({ ...slot, index })) : []));
  const plan: Mutant[][] = level.waves.map(() => []);
  for (const { index, group, nth, enemy } of shuffled(slots, rng).slice(0, mutantCount(stage))) {
    plan[index]!.push({ group, nth, mutation: mutationFor(enemy, stage, rng) });
  }
  return plan;
}

/** Mutants of one endless wave; the same wave and seed always give the same ones. */
export function endlessMutants(wave: WaveDef, index: number, seed: number): Mutant[] {
  const rng = createRng((seed ^ 0x5eed) + index * 104729);
  return shuffled(slotsIn(wave), rng).slice(0, endlessMutantCount(index))
    .map(({ group, nth, enemy }) => ({ group, nth, mutation: mutationFor(enemy, index + 2, rng) }));
}
