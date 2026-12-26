import type { MinionDef, MinionId } from '../core/types';

export const MINIONS: Record<MinionId, MinionDef> = {
  wisp: {
    id: 'wisp', role: 'mana', element: 'light', traits: ['spirit'],
    cost: 50, cooldown: 5, hp: 90, armor: 0,
    attack: { kind: 'mana', element: 'light', power: 20, interval: 8, windup: 0.45, range: 0, lanes: 'row', hitsAir: false },
    mastery: { interval: 6 },
    visual: { sprite: 'wisp', scale: 2 },
  },
  goblin: {
    id: 'goblin', role: 'melee', element: 'nature', traits: ['guardian'],
    cost: 75, cooldown: 6, hp: 340, armor: 0.1,
    attack: { kind: 'melee', element: 'nature', power: 42, interval: 1.35, windup: 0.5, range: 1.25, lanes: 'row', hitsAir: false },
    mastery: { splash: 0.9, knockback: 0.25 },
    visual: { sprite: 'goblin', scale: 0.46 },
  },
  kitsune: {
    id: 'kitsune', role: 'ranged', element: 'frost', traits: ['spirit'],
    cost: 100, cooldown: 5, hp: 150, armor: 0,
    attack: {
      kind: 'projectile', element: 'frost', power: 24, interval: 1.3, windup: 0.4, range: 9, lanes: 'row', hitsAir: true,
      projectileSpeed: 7.5, status: [{ id: 'chill', duration: 1.5, power: 0.18 }],
    },
    mastery: { interval: 0.9 },
    visual: { sprite: 'kitsune', scale: 2 },
  },
  golem: {
    id: 'golem', role: 'tank', element: 'nature', traits: ['guardian'],
    cost: 125, cooldown: 14, hp: 1100, armor: 0.2, thorns: 0.18,
    attack: { kind: 'melee', element: 'nature', power: 30, interval: 2.6, windup: 0.7, range: 1.2, lanes: 'row', hitsAir: false, status: [{ id: 'stun', duration: 0.4 }] },
    mastery: { power: 60, splash: 1.1, status: [{ id: 'stun', duration: 0.9 }] },
    visual: { sprite: 'golem', scale: 0.4 },
  },
  unicorn: {
    id: 'unicorn', role: 'healer', element: 'light', traits: ['spirit'],
    cost: 125, cooldown: 10, hp: 220, armor: 0,
    attack: { kind: 'heal', element: 'light', power: 60, interval: 2.6, windup: 0.5, range: 1.5, lanes: 'near', hitsAir: false },
    mastery: { range: 2.5, interval: 2 },
    visual: { sprite: 'unicorn', scale: 1.6 },
  },
  ember: {
    id: 'ember', role: 'elemental', element: 'fire', traits: ['dragon'],
    cost: 175, cooldown: 8, hp: 240, armor: 0,
    attack: {
      kind: 'breath', element: 'fire', power: 38, interval: 1.8, windup: 0.4, range: 3.4, lanes: 'row', hitsAir: true,
      status: [{ id: 'burn', duration: 3, power: 9 }],
    },
    mastery: { range: 4.6, status: [{ id: 'burn', duration: 4, power: 20 }] },
    visual: { sprite: 'dragon_ember', scale: 1.3, hover: 40 },
  },
  thorn: {
    id: 'thorn', role: 'elemental', element: 'nature', traits: ['dragon'],
    cost: 150, cooldown: 8, hp: 230, armor: 0,
    attack: {
      kind: 'projectile', element: 'nature', power: 30, interval: 2.1, windup: 0.4, range: 9, lanes: 'near', hitsAir: true,
      projectileSpeed: 6, arc: true, splash: 0.8, status: [{ id: 'poison', duration: 5, power: 7 }],
    },
    mastery: { splash: 1.3, status: [{ id: 'poison', duration: 6, power: 14 }] },
    visual: { sprite: 'dragon_thorn', scale: 1.4, hover: 40 },
  },
  wyrm: {
    id: 'wyrm', role: 'control', element: 'frost', traits: ['guardian'],
    cost: 150, cooldown: 12, hp: 420, armor: 0.1,
    attack: {
      kind: 'wave', element: 'frost', power: 26, interval: 4.2, windup: 0.45, range: 3, lanes: 'near', hitsAir: false,
      knockback: 0.9, status: [{ id: 'chill', duration: 2.5, power: 0.35 }],
    },
    mastery: { knockback: 1.4, interval: 3.4 },
    visual: { sprite: 'wyrm', scale: 1.6 },
  },
  storm: {
    id: 'storm', role: 'elemental', element: 'storm', traits: ['dragon'],
    cost: 225, cooldown: 10, hp: 220, armor: 0,
    attack: { kind: 'chain', element: 'storm', power: 44, interval: 1.9, windup: 0.4, range: 6, lanes: 'near', hitsAir: true, jumps: 3 },
    mastery: { jumps: 6 },
    visual: { sprite: 'dragon_storm', scale: 1.3, hover: 40 },
  },
  frost: {
    id: 'frost', role: 'control', element: 'frost', traits: ['dragon'],
    cost: 200, cooldown: 11, hp: 250, armor: 0,
    attack: {
      kind: 'breath', element: 'frost', power: 26, interval: 2.8, windup: 0.4, range: 3.6, lanes: 'row', hitsAir: true,
      status: [{ id: 'freeze', duration: 1.1 }, { id: 'chill', duration: 3.5, power: 0.4 }],
    },
    mastery: { interval: 2.2, status: [{ id: 'freeze', duration: 1.5 }, { id: 'chill', duration: 4, power: 0.5 }] },
    visual: { sprite: 'dragon_frost', scale: 1.3, hover: 40 },
  },
  phoenix: {
    id: 'phoenix', role: 'elemental', element: 'fire', traits: ['spirit'],
    cost: 250, cooldown: 16, hp: 300, armor: 0, rebirth: 0.6,
    attack: {
      kind: 'projectile', element: 'fire', power: 62, interval: 2.2, windup: 0.5, range: 9, lanes: 'row', hitsAir: true,
      projectileSpeed: 8, splash: 1.1, status: [{ id: 'burn', duration: 3, power: 10 }],
    },
    mastery: { splash: 1.7, interval: 1.7 },
    visual: { sprite: 'phoenix', scale: 1.8 },
  },
  umbra: {
    id: 'umbra', role: 'assassin', element: 'shadow', traits: ['dragon'],
    cost: 250, cooldown: 14, hp: 210, armor: 0,
    attack: { kind: 'strike', element: 'shadow', power: 110, interval: 2.8, windup: 0.4, range: 9, lanes: 'any', hitsAir: true, execute: 1 },
    mastery: { execute: 2.5, interval: 2.2 },
    visual: { sprite: 'dragon_umbra', scale: 1.3, hover: 40 },
  },
  aurum: {
    id: 'aurum', role: 'support', element: 'light', traits: ['dragon'],
    cost: 225, cooldown: 16, hp: 320, armor: 0.1, aura: 0.25,
    attack: { kind: 'projectile', element: 'light', power: 40, interval: 1.7, windup: 0.4, range: 9, lanes: 'near', hitsAir: true, projectileSpeed: 9 },
    mastery: { status: [{ id: 'sunder', duration: 3, power: 0.25 }], power: 60 },
    visual: { sprite: 'dragon_aurum', scale: 1.3, hover: 40 },
  },
};

export const MINION_ORDER = Object.keys(MINIONS) as MinionId[];
export const STARTER_MINIONS: MinionId[] = ['wisp', 'goblin', 'kitsune'];

/** Damage/health multiplier for in-battle stars (index = star). */
export const STAR_MULTIPLIER = [0, 1, 1.65, 2.5];
/** Mana needed to go from star N to N+1, as a fraction of the summon cost. */
export const STAR_COST = [0, 0.9, 1.4];
/** Crystals needed to go from permanent level N to N+1. */
export const LEVEL_COST = [0, 30, 50, 80, 120];
export const LEVEL_BONUS = 0.12;

export const starCost = (def: MinionDef, star: number): number => Math.round((def.cost * (STAR_COST[star] ?? 0)) / 5) * 5;
export const levelMultiplier = (level: number): number => 1 + LEVEL_BONUS * (level - 1);
