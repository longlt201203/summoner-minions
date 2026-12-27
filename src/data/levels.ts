import { createRng } from '../core/rng';
import type { BiomeId, ElementId, EnemyId, Foe, LevelDef, MissionDef, MissionKind, SpawnGroup, WaveDef } from '../core/types';
import { INFUSION_ORDER } from './elements';
import { ENEMIES } from './enemies';

const g = (enemy: EnemyId, count: number, interval = 2.5, delay = 0, rows?: number[]): SpawnGroup => ({
  enemy, count, interval, delay, ...(rows ? { rows } : {}),
});
/** The same group, infused with an element. */
const of = (element: ElementId, group: SpawnGroup): SpawnGroup => ({ ...group, element });
const wave = (...groups: SpawnGroup[]): WaveDef => ({ groups });
/** Missions by kind: `goals({ reactions: 10, spells: 0 })`. */
const goals = (counts: Partial<Record<MissionKind, number>>): MissionDef[] =>
  (Object.entries(counts) as [MissionKind, number][]).map(([kind, count]) => ({ kind, count }));

/** Campaign acts and where each region's name sits on the act's map, in percent. */
export const ACTS: { id: string; biomes: { id: BiomeId; x: number }[] }[] = [
  { id: 'act1', biomes: [{ id: 'meadow', x: 22 }, { id: 'marsh', x: 58 }, { id: 'abyss', x: 86 }] },
  { id: 'act2', biomes: [{ id: 'ember', x: 20 }, { id: 'glacier', x: 52 }, { id: 'sky', x: 84 }] },
];

/** An enemy infused with its own element still differs: it also carries the perk. */
export const foeKey = ({ enemy, element, infused }: Foe): string => `${enemy}/${element}/${infused}`;

/** Distinct enemies across waves, each with the element it arrives with. */
export function foesIn(waves: WaveDef[]): Foe[] {
  const foes = new Map<string, Foe>();
  for (const { enemy, element } of waves.flatMap((w) => w.groups)) {
    const shown = element ?? ENEMIES[enemy].element ?? null;
    const foe: Foe = { enemy, element: shown, infused: element !== undefined };
    foes.set(foeKey(foe), foe);
  }
  return [...foes.values()];
}

export const actOf = (level: LevelDef): number => ACTS.findIndex((act) => act.biomes.some(({ id }) => id === level.biome));

export const LEVELS: LevelDef[] = [
  {
    id: 'l1', biome: 'meadow', scenery: 'sunnyForest', map: { x: 9, y: 70 }, hpScale: 0.85, startMana: 200, unlocks: 'golem', unlocksSpell: 'meteor', crystals: 30,
    missions: goals({ losses: 0, barrier: 90 }),
    waves: [
      wave(g('slime', 2, 7, 0, [2])),
      wave(g('slime', 3, 5)),
      wave(g('slime', 5, 3.5)),
      wave(g('slime', 6, 2.6), g('leafSlime', 1, 1, 10)),
    ],
  },
  {
    id: 'l2', biome: 'meadow', scenery: 'forestPath', map: { x: 19, y: 48 }, hpScale: 0.9, startMana: 200, unlocks: 'ember', crystals: 30,
    missions: goals({ losses: 0, spells: 0 }),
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
    missions: goals({ reactions: 6, losses: 1 }),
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
    missions: goals({ counterKills: 8, barrier: 90 }),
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
    missions: goals({ counterKills: 10, kinds: 5 }),
    waves: [
      wave(g('spider', 3, 4)),
      wave(g('hellhound', 2, 6), of('fire', g('slime', 5, 2, 3))),
      wave(g('mushroom', 4, 3.5), g('bat', 4, 3, 4)),
      wave(g('hellhound', 3, 4.5), g('spider', 3, 3.5, 5)),
      wave(g('leafSlime', 6, 2.4), g('hellhound', 3, 4, 8), g('bat', 5, 2, 14)),
    ],
  },
  {
    id: 'l6', biome: 'marsh', scenery: 'fireflyForest', map: { x: 55, y: 34 }, hpScale: 1.1, startMana: 225, unlocks: 'storm', unlocksSpell: 'blizzard', crystals: 40,
    missions: goals({ reactions: 15, spells: 1 }),
    waves: [
      wave(g('bat', 5, 2.5)),
      wave(g('owlbear', 1), of('storm', g('slime', 5, 3, 4))),
      wave(g('jellyAether', 1, 1, 3), g('mushroom', 4, 3)),
      wave(g('hellhound', 4, 3.5), g('bat', 5, 2, 6)),
      wave(g('owlbear', 2, 8), g('jellyAether', 2, 6, 5), g('leafSlime', 5, 2.5, 8)),
    ],
  },
  {
    id: 'l7', biome: 'marsh', scenery: 'ancientTree', map: { x: 63, y: 58 }, hpScale: 1.18, startMana: 250, unlocks: 'frost', crystals: 45,
    missions: goals({ wards: 3, losses: 2 }),
    waves: [
      wave(g('mushroom', 4, 3)),
      wave(g('jellyToxic', 2, 6), of('frost', g('spider', 4, 2.5, 4))),
      wave(g('hellhound', 5, 3)),
      wave(g('owlbear', 2, 6), g('bat', 6, 2, 4)),
      wave(g('jellyToxic', 3, 5), g('jellyAether', 1, 1, 8), g('spider', 6, 2, 8)),
      wave(g('owlbear', 2, 5), g('hellhound', 5, 2.5, 6), g('mushroom', 4, 2.5, 10)),
    ],
  },
  {
    id: 'l8', biome: 'marsh', scenery: 'deepForest', map: { x: 70, y: 30 }, hpScale: 1.25, startMana: 250, unlocks: 'phoenix', crystals: 60,
    missions: goals({ counterKills: 12, barrier: 95 }),
    waves: [
      wave(g('spider', 5, 2.6)),
      wave(g('basilisk', 1), of('fire', g('leafSlime', 5, 2.5, 3))),
      wave(g('griffin', 2, 6), g('hellhound', 4, 3, 4)),
      wave(g('basilisk', 2, 7), g('jellyToxic', 2, 5, 5)),
      wave(g('bossBasilisk', 1, 1, 0, [2]), g('spider', 6, 4, 6), g('bat', 6, 3, 14)),
    ],
  },
  {
    id: 'l9', biome: 'abyss', scenery: 'lanternForest', map: { x: 77, y: 60 }, hpScale: 1.32, startMana: 275, unlocks: 'umbra', crystals: 45,
    missions: goals({ reactions: 25, kinds: 6 }),
    waves: [
      wave(g('jellyEmber', 2, 5), of('storm', g('slime', 6, 1.8, 3))),
      wave(g('griffin', 3, 4), g('bat', 5, 2, 4)),
      wave(g('owlbear', 3, 5), g('jellyAether', 2, 5, 4)),
      wave(g('hellhound', 7, 2.2)),
      wave(g('jellyEmber', 3, 4), g('basilisk', 2, 6, 5), g('spider', 5, 2.4, 8)),
    ],
  },
  {
    id: 'l10', biome: 'abyss', scenery: 'hillsideTwilight', map: { x: 83, y: 36 }, hpScale: 1.4, startMana: 275, unlocks: 'aurum', crystals: 50,
    missions: goals({ counterKills: 18, spells: 2 }),
    waves: [
      wave(g('jellyToxic', 2, 4), g('jellyEmber', 2, 4, 3)),
      wave(g('basilisk', 3, 5), g('bat', 6, 1.8, 4)),
      wave(g('owlbear', 3, 4), g('griffin', 3, 4, 6)),
      wave(g('jellyAether', 3, 4), of('frost', g('hellhound', 6, 2.4, 4))),
      wave(g('mushroom', 8, 1.8), g('basilisk', 2, 6, 6)),
      wave(g('owlbear', 4, 4), g('jellyEmber', 3, 4, 6), g('griffin', 3, 4, 12)),
    ],
  },
  {
    id: 'l11', biome: 'abyss', scenery: 'moonMeadow', map: { x: 89, y: 60 }, hpScale: 1.5, startMana: 300, crystals: 60,
    missions: goals({ reactions: 35, losses: 3 }),
    waves: [
      wave(g('hellhound', 5, 2.4), of('nature', g('spider', 5, 2.4, 2))),
      wave(g('griffin', 4, 3), g('jellyEmber', 3, 4, 4)),
      wave(g('bossOwlbear', 1, 1, 0, [1]), g('leafSlime', 8, 2, 4)),
      wave(g('basilisk', 4, 4), g('jellyToxic', 3, 4, 4)),
      wave(g('bossOwlbear', 1, 1, 0, [3]), g('griffin', 4, 3.5, 6), g('jellyAether', 3, 5, 8)),
      wave(g('owlbear', 5, 3.5), g('hellhound', 8, 2, 8)),
    ],
  },
  {
    id: 'l12', biome: 'abyss', scenery: 'voidPool', map: { x: 93, y: 26 }, hpScale: 1.6, startMana: 325, crystals: 100,
    missions: goals({ counterKills: 20, barrier: 80 }),
    waves: [
      wave(g('jellyEmber', 3, 3.5), g('jellyToxic', 3, 3.5, 2)),
      wave(g('basilisk', 4, 4), g('griffin', 4, 3, 5)),
      wave(of('fire', g('owlbear', 4, 4)), g('jellyAether', 3, 4, 3), g('hellhound', 5, 2.5, 8)),
      wave(g('bossBasilisk', 1, 1, 0, [2]), g('bat', 8, 2, 6)),
      wave(g('bossVoid', 1, 1, 0, [2]), g('jellyEmber', 3, 9, 8), g('jellyToxic', 3, 9, 12), g('owlbear', 3, 12, 16)),
    ],
  },
  // ── Act two: every element leaks out, and most groups arrive infused ──
  {
    id: 'l13', biome: 'ember', scenery: 'ashenDawn', map: { x: 9, y: 40 }, hpScale: 1.35, startMana: 300, crystals: 45,
    missions: goals({ counterKills: 12, losses: 2 }),
    waves: [
      wave(of('fire', g('slime', 6, 2.4))),
      wave(of('fire', g('leafSlime', 4, 3)), g('bat', 4, 2.5, 4)),
      wave(g('hellhound', 4, 3), of('nature', g('slime', 8, 1.6, 4))),
      wave(of('fire', g('spider', 5, 2.6)), g('jellyEmber', 2, 5, 5)),
      wave(of('fire', g('owlbear', 2, 6)), g('hellhound', 5, 2.4, 5), g('mushroom', 4, 2.5, 10)),
    ],
  },
  {
    id: 'l14', biome: 'ember', scenery: 'thornSunset', map: { x: 17, y: 68 }, hpScale: 1.39, startMana: 300, crystals: 45,
    missions: goals({ reactions: 25, spells: 1 }),
    waves: [
      wave(g('mushroom', 5, 2.6)),
      wave(of('nature', g('spider', 5, 2.4)), of('fire', g('slime', 6, 2, 4))),
      wave(g('basilisk', 3, 4.5), of('nature', g('bat', 5, 2.2, 5))),
      wave(of('nature', g('owlbear', 3, 5)), g('jellyToxic', 2, 5, 4)),
      wave(of('fire', g('mushroom', 6, 2.2)), g('jellyToxic', 3, 4, 6)),
      wave(of('nature', g('hellhound', 6, 2.2)), g('basilisk', 3, 4, 6), of('fire', g('leafSlime', 5, 2.2, 12))),
    ],
  },
  {
    id: 'l15', biome: 'ember', scenery: 'emberPath', map: { x: 25, y: 36 }, hpScale: 1.44, startMana: 300, crystals: 50,
    missions: goals({ wards: 4, kinds: 5 }),
    waves: [
      wave(g('jellySeal', 1), of('fire', g('slime', 8, 1.8))),
      wave(g('jellyEmber', 3, 4), g('hellhound', 4, 2.8, 4)),
      wave(of('fire', g('jellySeal', 2, 6)), of('fire', g('spider', 7, 2, 2))),
      wave(of('fire', g('griffin', 4, 3)), of('nature', g('leafSlime', 5, 2.4, 5))),
      wave(of('fire', g('jellySeal', 2, 7, 2)), of('fire', g('owlbear', 4, 4)), g('jellyEmber', 3, 4, 10)),
    ],
  },
  {
    id: 'l16', biome: 'ember', scenery: 'blazingHill', map: { x: 34, y: 62 }, hpScale: 1.5, startMana: 325, crystals: 70,
    missions: goals({ counterKills: 18, barrier: 90 }),
    waves: [
      wave(g('hellhound', 6, 2.4)),
      wave(of('storm', g('hellhound', 5, 2.4)), of('fire', g('bat', 6, 2, 4))),
      wave(g('jellyEmber', 3, 4), of('fire', g('jellySeal', 2, 5, 4)), of('fire', g('mushroom', 4, 2.6, 6))),
      wave(of('fire', g('owlbear', 4, 4)), g('basilisk', 3, 4, 6)),
      wave(g('bossHellhound', 1, 1, 0, [2]), of('fire', g('slime', 8, 3.5, 6)), of('fire', g('leafSlime', 4, 6, 14))),
    ],
  },
  {
    id: 'l17', biome: 'glacier', scenery: 'frozenPool', map: { x: 42, y: 34 }, hpScale: 1.53, startMana: 325, crystals: 55,
    missions: goals({ wards: 20, losses: 3 }),
    waves: [
      wave(of('frost', g('slime', 8, 2))),
      wave(of('frost', g('leafSlime', 5, 2.6)), g('jellyAether', 2, 5, 4)),
      wave(of('frost', g('hellhound', 6, 2.4)), g('griffin', 3, 4, 5)),
      wave(of('frost', g('owlbear', 3, 5)), of('frost', g('bat', 6, 2, 4))),
      wave(g('jellyAether', 3, 4), of('frost', g('basilisk', 3, 4, 4)), of('fire', g('spider', 5, 2.2, 10))),
    ],
  },
  {
    id: 'l18', biome: 'glacier', scenery: 'thunderHill', map: { x: 50, y: 64 }, hpScale: 1.58, startMana: 325, crystals: 55,
    missions: goals({ counterKills: 20, spells: 2 }),
    waves: [
      wave(of('storm', g('slime', 9, 1.6))),
      wave(of('storm', g('spider', 6, 2.2)), of('storm', g('bat', 5, 2.2, 5))),
      wave(g('griffin', 5, 3), of('storm', g('mushroom', 5, 2.4, 4))),
      wave(of('storm', g('owlbear', 3, 4.5)), of('storm', g('jellySeal', 2, 6, 3))),
      wave(of('storm', g('hellhound', 6, 2.2)), of('frost', g('leafSlime', 5, 2.4, 6))),
      wave(of('storm', g('basilisk', 4, 3.6)), g('griffin', 5, 3, 6), of('storm', g('jellyAether', 2, 6, 10))),
    ],
  },
  {
    id: 'l19', biome: 'glacier', scenery: 'mirrorMeadow', map: { x: 58, y: 36 }, hpScale: 1.64, startMana: 350, crystals: 60,
    missions: goals({ reactions: 40, kinds: 6 }),
    waves: [
      wave(of('frost', g('spider', 6, 2.2)), of('storm', g('slime', 6, 1.8, 4))),
      wave(of('frost', g('jellySeal', 2, 5)), of('frost', g('mushroom', 6, 2.2, 1))),
      wave(of('storm', g('griffin', 5, 2.8)), g('jellyAether', 3, 4, 4)),
      wave(of('frost', g('jellySeal', 2, 6)), of('storm', g('owlbear', 4, 4, 2)), of('storm', g('bat', 6, 1.8, 10))),
      wave(of('frost', g('owlbear', 4, 4)), of('frost', g('jellySeal', 2, 6, 3)), of('storm', g('hellhound', 6, 2.2, 9))),
    ],
  },
  {
    id: 'l20', biome: 'glacier', scenery: 'stormField', map: { x: 66, y: 66 }, hpScale: 1.67, startMana: 350, crystals: 80,
    missions: goals({ counterKills: 22, barrier: 90 }),
    waves: [
      wave(g('bat', 8, 1.6), of('storm', g('spider', 5, 2.2, 3))),
      wave(g('griffin', 5, 2.8), of('storm', g('leafSlime', 6, 2.2, 4))),
      wave(of('frost', g('basilisk', 4, 3.8)), of('storm', g('jellySeal', 2, 5, 4))),
      wave(of('storm', g('owlbear', 4, 4)), of('storm', g('hellhound', 6, 2.2, 6))),
      wave(g('bossGriffin', 1, 1, 0, [2]), g('griffin', 3, 9, 8), of('storm', g('slime', 9, 3.2, 5)), of('storm', g('owlbear', 2, 14, 16))),
    ],
  },
  {
    id: 'l21', biome: 'sky', scenery: 'moonSteps', map: { x: 74, y: 38 }, hpScale: 1.71, startMana: 350, crystals: 65,
    missions: goals({ reactions: 45, losses: 4 }),
    waves: [
      wave(of('light', g('slime', 9, 1.7))),
      wave(of('light', g('spider', 6, 2.2)), of('light', g('griffin', 3, 4, 5))),
      wave(of('light', g('owlbear', 3, 4.5)), of('fire', g('hellhound', 6, 2.2, 5))),
      wave(of('light', g('jellySeal', 2, 6)), of('light', g('mushroom', 7, 2, 2))),
      wave(of('light', g('basilisk', 4, 3.8)), of('light', g('jellyAether', 3, 4, 5)), of('nature', g('leafSlime', 5, 2.2, 10))),
    ],
  },
  {
    id: 'l22', biome: 'sky', scenery: 'shadowPool', map: { x: 81, y: 68 }, hpScale: 1.76, startMana: 350, crystals: 65,
    missions: goals({ wards: 8, spells: 2 }),
    waves: [
      wave(g('bat', 9, 1.5), of('shadow', g('slime', 6, 2, 3))),
      wave(g('jellySeal', 3, 4), of('shadow', g('spider', 7, 2, 3))),
      wave(of('shadow', g('hellhound', 7, 2.1)), of('shadow', g('griffin', 4, 3.2, 5))),
      wave(g('jellySeal', 2, 5), of('shadow', g('owlbear', 5, 3.8, 2))),
      wave(of('light', g('basilisk', 4, 3.6)), of('shadow', g('jellyEmber', 4, 3.6, 5))),
      wave(g('jellySeal', 3, 6, 2), of('shadow', g('basilisk', 5, 3.4)), g('bat', 9, 1.6, 10)),
    ],
  },
  {
    id: 'l23', biome: 'sky', scenery: 'prismMeadow', map: { x: 87, y: 36 }, hpScale: 1.83, startMana: 375, crystals: 80,
    missions: goals({ counterKills: 30, spells: 1 }),
    waves: [
      wave(of('fire', g('spider', 5, 2.4)), of('frost', g('spider', 5, 2.4, 3))),
      wave(of('storm', g('owlbear', 3, 4.5)), of('nature', g('owlbear', 3, 4.5, 4))),
      wave(g('bossHellhound', 1, 1, 0, [1]), of('nature', g('mushroom', 6, 3, 4))),
      wave(of('light', g('griffin', 4, 3)), of('shadow', g('griffin', 4, 3, 4)), g('jellySeal', 2, 6, 6)),
      wave(g('bossGriffin', 1, 1, 0, [3]), of('frost', g('hellhound', 6, 3, 5)), of('light', g('leafSlime', 5, 3, 12))),
      wave(of('fire', g('basilisk', 3, 4)), of('frost', g('owlbear', 3, 4, 4)), of('storm', g('jellySeal', 2, 5, 8)), of('shadow', g('spider', 6, 2, 12))),
    ],
  },
  {
    id: 'l24', biome: 'sky', scenery: 'lullabyField', map: { x: 93, y: 64 }, hpScale: 1.87, startMana: 400, crystals: 150,
    missions: goals({ reactions: 50, barrier: 80 }),
    waves: [
      wave(g('jellyEmber', 3, 3.5), g('jellyToxic', 3, 3.5, 2), g('jellyAether', 2, 5, 4)),
      wave(of('light', g('jellySeal', 2, 5)), of('light', g('owlbear', 4, 3.8, 2)), of('storm', g('bat', 6, 1.8, 8))),
      wave(g('jellySeal', 2, 5), of('shadow', g('basilisk', 4, 3.6, 2)), of('fire', g('griffin', 4, 3, 8))),
      wave(of('frost', g('jellyEmber', 3, 4)), of('fire', g('jellyAether', 3, 4, 3)), of('nature', g('hellhound', 7, 2, 8))),
      wave(g('bossPrism', 1, 1, 0, [2]), g('jellySeal', 3, 13, 8), of('fire', g('slime', 6, 4, 10)), of('frost', g('leafSlime', 5, 6, 18)), of('storm', g('hellhound', 5, 6, 26)), g('jellyToxic', 3, 10, 34)),
    ],
  },
];

export const ENDLESS_LEVEL: LevelDef = {
  id: 'endless', biome: 'abyss', scenery: 'mountainTwilight', map: { x: 50, y: 85 }, hpScale: 1, startMana: 300, crystals: 0, waves: [], missions: [], endless: true,
};

/** Level that must be cleared before endless mode opens. */
export const ENDLESS_REQUIRES = 'l8';

export const getLevel = (id: string): LevelDef =>
  id === ENDLESS_LEVEL.id ? ENDLESS_LEVEL : LEVELS.find((l) => l.id === id) ?? LEVELS[0]!;

const ENDLESS_POOL: { id: EnemyId; from: number }[] = [
  { id: 'slime', from: 0 }, { id: 'leafSlime', from: 0 }, { id: 'mushroom', from: 1 }, { id: 'bat', from: 1 },
  { id: 'spider', from: 2 }, { id: 'hellhound', from: 3 }, { id: 'jellyAether', from: 5 }, { id: 'owlbear', from: 5 },
  { id: 'jellyEmber', from: 6 }, { id: 'jellyToxic', from: 7 }, { id: 'griffin', from: 7 }, { id: 'basilisk', from: 8 },
  { id: 'jellySeal', from: 9 },
];
const ENDLESS_BOSSES: EnemyId[] = ['bossOwlbear', 'bossBasilisk', 'bossVoid', 'bossHellhound', 'bossGriffin', 'bossPrism'];
/** Endless groups start arriving infused at this wave, then more and more often. */
const INFUSION_FROM = 3;
const infusionChance = (index: number): number => Math.min(0.75, 0.2 + index * 0.04);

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
    const group = g(pick.id, count, Math.max(1.1, 3 - index * 0.08), i * 3);
    const infused = index >= INFUSION_FROM && rng() < infusionChance(index);
    groups.push(infused ? of(INFUSION_ORDER[Math.floor(rng() * INFUSION_ORDER.length)]!, group) : group);
  }
  return { groups };
}

export const endlessHpScale = (waveIndex: number): number => 1 + waveIndex * 0.07;
