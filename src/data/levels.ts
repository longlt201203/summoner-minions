import { createRng } from '../core/rng';
import type { EnemyId, LevelDef, SpawnGroup, WaveDef } from '../core/types';
import { ENEMIES } from './enemies';

const g = (enemy: EnemyId, count: number, interval = 2.5, delay = 0, rows?: number[]): SpawnGroup => ({
  enemy, count, interval, delay, ...(rows ? { rows } : {}),
});
const wave = (...groups: SpawnGroup[]): WaveDef => ({ groups });

export const LEVELS: LevelDef[] = [
  {
    id: 'l1', biome: 'meadow', scenery: 'sunnyForest', map: { x: 9, y: 70 }, hpScale: 0.85, startMana: 200, unlocks: 'golem', unlocksSpell: 'meteor', crystals: 30,
    waves: [
      wave(g('slime', 2, 7, 0, [2])),
      wave(g('slime', 3, 5)),
      wave(g('slime', 5, 3.5)),
      wave(g('slime', 6, 2.6), g('leafSlime', 1, 1, 10)),
    ],
  },
  {
    id: 'l2', biome: 'meadow', scenery: 'forestPath', map: { x: 19, y: 48 }, hpScale: 0.9, startMana: 200, unlocks: 'ember', crystals: 30,
    waves: [
      wave(g('slime', 4, 4)),
      wave(g('leafSlime', 2, 6), g('slime', 3, 3, 3)),
      wave(g('slime', 7, 2.2)),
      wave(g('mushroom', 1), g('slime', 5, 2.5, 4)),
      wave(g('leafSlime', 3, 4), g('mushroom', 2, 6, 5)),
    ],
  },
  {
    id: 'l3', biome: 'meadow', scenery: 'flowerMeadow', map: { x: 30, y: 66 }, hpScale: 0.95, startMana: 200, unlocks: 'unicorn', crystals: 35,
    waves: [
      wave(g('slime', 5, 3)),
      wave(g('bat', 2, 5), g('slime', 3, 3, 4)),
      wave(g('mushroom', 3, 5)),
      wave(g('bat', 4, 3), g('leafSlime', 3, 4, 4)),
      wave(g('mushroom', 3, 4), g('bat', 4, 2.5, 8), g('slime', 6, 1.6, 12)),
    ],
  },
  {
    id: 'l4', biome: 'meadow', scenery: 'mountainSunset', map: { x: 38, y: 38 }, hpScale: 1, startMana: 225, unlocks: 'thorn', unlocksSpell: 'blessing', crystals: 50,
    waves: [
      wave(g('leafSlime', 3, 4)),
      wave(g('spider', 2, 5), g('slime', 4, 2.5, 3)),
      wave(g('mushroom', 3, 4), g('bat', 3, 3, 5)),
      wave(g('spider', 4, 3.5), g('leafSlime', 3, 3, 6)),
      wave(g('bossOwlbear', 1, 1, 0, [2]), g('slime', 8, 3, 6), g('mushroom', 2, 8, 12)),
    ],
  },
  {
    id: 'l5', biome: 'marsh', scenery: 'mountainEvening', map: { x: 47, y: 62 }, hpScale: 1.05, startMana: 225, unlocks: 'wyrm', crystals: 40,
    waves: [
      wave(g('spider', 3, 4)),
      wave(g('hellhound', 2, 6), g('slime', 5, 2, 3)),
      wave(g('mushroom', 4, 3.5), g('bat', 4, 3, 4)),
      wave(g('hellhound', 3, 4.5), g('spider', 3, 3.5, 5)),
      wave(g('leafSlime', 6, 2.4), g('hellhound', 3, 4, 8), g('bat', 5, 2, 14)),
    ],
  },
  {
    id: 'l6', biome: 'marsh', scenery: 'fireflyForest', map: { x: 55, y: 34 }, hpScale: 1.1, startMana: 225, unlocks: 'storm', unlocksSpell: 'blizzard', crystals: 40,
    waves: [
      wave(g('bat', 5, 2.5)),
      wave(g('owlbear', 1), g('spider', 4, 3, 4)),
      wave(g('jellyAether', 1, 1, 3), g('mushroom', 4, 3)),
      wave(g('hellhound', 4, 3.5), g('bat', 5, 2, 6)),
      wave(g('owlbear', 2, 8), g('jellyAether', 2, 6, 5), g('leafSlime', 5, 2.5, 8)),
    ],
  },
  {
    id: 'l7', biome: 'marsh', scenery: 'ancientTree', map: { x: 63, y: 58 }, hpScale: 1.18, startMana: 250, unlocks: 'frost', crystals: 45,
    waves: [
      wave(g('mushroom', 4, 3)),
      wave(g('jellyToxic', 2, 6), g('spider', 4, 2.5, 4)),
      wave(g('hellhound', 5, 3)),
      wave(g('owlbear', 2, 6), g('bat', 6, 2, 4)),
      wave(g('jellyToxic', 3, 5), g('jellyAether', 1, 1, 8), g('spider', 6, 2, 8)),
      wave(g('owlbear', 2, 5), g('hellhound', 5, 2.5, 6), g('mushroom', 4, 2.5, 10)),
    ],
  },
  {
    id: 'l8', biome: 'marsh', scenery: 'deepForest', map: { x: 70, y: 30 }, hpScale: 1.25, startMana: 250, unlocks: 'phoenix', crystals: 60,
    waves: [
      wave(g('spider', 5, 2.6)),
      wave(g('basilisk', 1), g('leafSlime', 5, 2.5, 3)),
      wave(g('griffin', 2, 6), g('hellhound', 4, 3, 4)),
      wave(g('basilisk', 2, 7), g('jellyToxic', 2, 5, 5)),
      wave(g('bossBasilisk', 1, 1, 0, [2]), g('spider', 6, 4, 6), g('bat', 6, 3, 14)),
    ],
  },
  {
    id: 'l9', biome: 'abyss', scenery: 'lanternForest', map: { x: 77, y: 60 }, hpScale: 1.32, startMana: 275, unlocks: 'umbra', crystals: 45,
    waves: [
      wave(g('jellyEmber', 2, 5), g('slime', 6, 1.8, 3)),
      wave(g('griffin', 3, 4), g('bat', 5, 2, 4)),
      wave(g('owlbear', 3, 5), g('jellyAether', 2, 5, 4)),
      wave(g('hellhound', 7, 2.2)),
      wave(g('jellyEmber', 3, 4), g('basilisk', 2, 6, 5), g('spider', 5, 2.4, 8)),
    ],
  },
  {
    id: 'l10', biome: 'abyss', scenery: 'hillsideTwilight', map: { x: 83, y: 36 }, hpScale: 1.4, startMana: 275, unlocks: 'aurum', crystals: 50,
    waves: [
      wave(g('jellyToxic', 2, 4), g('jellyEmber', 2, 4, 3)),
      wave(g('basilisk', 3, 5), g('bat', 6, 1.8, 4)),
      wave(g('owlbear', 3, 4), g('griffin', 3, 4, 6)),
      wave(g('jellyAether', 3, 4), g('hellhound', 6, 2.4, 4)),
      wave(g('mushroom', 8, 1.8), g('basilisk', 2, 6, 6)),
      wave(g('owlbear', 4, 4), g('jellyEmber', 3, 4, 6), g('griffin', 3, 4, 12)),
    ],
  },
  {
    id: 'l11', biome: 'abyss', scenery: 'moonMeadow', map: { x: 89, y: 60 }, hpScale: 1.5, startMana: 300, crystals: 60,
    waves: [
      wave(g('hellhound', 5, 2.4), g('spider', 5, 2.4, 2)),
      wave(g('griffin', 4, 3), g('jellyEmber', 3, 4, 4)),
      wave(g('bossOwlbear', 1, 1, 0, [1]), g('leafSlime', 8, 2, 4)),
      wave(g('basilisk', 4, 4), g('jellyToxic', 3, 4, 4)),
      wave(g('bossOwlbear', 1, 1, 0, [3]), g('griffin', 4, 3.5, 6), g('jellyAether', 3, 5, 8)),
      wave(g('owlbear', 5, 3.5), g('hellhound', 8, 2, 8)),
    ],
  },
  {
    id: 'l12', biome: 'abyss', scenery: 'voidPool', map: { x: 93, y: 26 }, hpScale: 1.6, startMana: 325, crystals: 100,
    waves: [
      wave(g('jellyEmber', 3, 3.5), g('jellyToxic', 3, 3.5, 2)),
      wave(g('basilisk', 4, 4), g('griffin', 4, 3, 5)),
      wave(g('owlbear', 4, 4), g('jellyAether', 3, 4, 3), g('hellhound', 5, 2.5, 8)),
      wave(g('bossBasilisk', 1, 1, 0, [2]), g('bat', 8, 2, 6)),
      wave(g('bossVoid', 1, 1, 0, [2]), g('jellyEmber', 3, 9, 8), g('jellyToxic', 3, 9, 12), g('owlbear', 3, 12, 16)),
    ],
  },
];

export const ENDLESS_LEVEL: LevelDef = {
  id: 'endless', biome: 'abyss', scenery: 'mountainTwilight', map: { x: 50, y: 88 }, hpScale: 1, startMana: 300, crystals: 0, waves: [], endless: true,
};

/** Level that must be cleared before endless mode opens. */
export const ENDLESS_REQUIRES = 'l8';

export const getLevel = (id: string): LevelDef =>
  id === ENDLESS_LEVEL.id ? ENDLESS_LEVEL : LEVELS.find((l) => l.id === id) ?? LEVELS[0]!;

const ENDLESS_POOL: { id: EnemyId; from: number }[] = [
  { id: 'slime', from: 0 }, { id: 'leafSlime', from: 0 }, { id: 'mushroom', from: 1 }, { id: 'bat', from: 1 },
  { id: 'spider', from: 2 }, { id: 'hellhound', from: 3 }, { id: 'jellyAether', from: 5 }, { id: 'owlbear', from: 5 },
  { id: 'jellyEmber', from: 6 }, { id: 'jellyToxic', from: 7 }, { id: 'griffin', from: 7 }, { id: 'basilisk', from: 8 },
];
const ENDLESS_BOSSES: EnemyId[] = ['bossOwlbear', 'bossBasilisk', 'bossVoid'];

/** Builds endless wave `index` by spending a growing threat budget on up to three enemy kinds. */
export function endlessWave(index: number, seed: number): WaveDef {
  const rng = createRng(seed + index * 7919);
  const pool = ENDLESS_POOL.filter((e) => e.from <= index);
  const groups: SpawnGroup[] = [];
  let budget = 5 + index * 3.2;
  if (index % 5 === 4) {
    const boss = ENDLESS_BOSSES[Math.floor(index / 5) % ENDLESS_BOSSES.length]!;
    groups.push(g(boss, 1));
    budget *= 0.6;
  }
  const kinds = Math.min(3, 1 + Math.floor(index / 2));
  for (let i = 0; i < kinds; i++) {
    // Bias toward recently introduced enemies.
    const pick = pool[Math.min(pool.length - 1, Math.floor(Math.sqrt(rng()) * pool.length))]!;
    const count = Math.max(1, Math.min(14, Math.round(budget / kinds / ENEMIES[pick.id].threat)));
    groups.push(g(pick.id, count, Math.max(1.1, 3 - index * 0.08), i * 3));
  }
  return { groups };
}

export const endlessHpScale = (waveIndex: number): number => 1 + waveIndex * 0.07;
