import type { MinionDef, MinionId } from '../core/types';

export const MINIONS: Record<MinionId, MinionDef> = {
  wisp: {
    id: 'wisp', role: 'mana', element: 'light', traits: ['spirit'],
    cost: 50, cooldown: 5, hp: 90, armor: 0,
    attack: { kind: 'mana', element: 'light', power: 25, interval: 10, windup: 0.45, range: 0, lanes: 'row', hitsAir: false },
    visual: { sprite: 'wisp', scale: 2 },
  },
  goblin: {
    id: 'goblin', role: 'melee', element: 'nature', traits: ['guardian'],
    cost: 75, cooldown: 6, hp: 340, armor: 0.1,
    attack: { kind: 'melee', element: 'nature', power: 42, interval: 1.35, windup: 0.5, range: 2.25, lanes: 'row', hitsAir: false },
    visual: { sprite: 'goblin', scale: 0.46 },
  },
  kitsune: {
    id: 'kitsune', role: 'ranged', element: 'frost', traits: ['spirit'],
    cost: 100, cooldown: 5, hp: 150, armor: 0,
    attack: {
      kind: 'projectile', element: 'frost', power: 24, interval: 1.3, windup: 0.4, range: 9, lanes: 'row', hitsAir: true,
      projectileSpeed: 7.5, status: [{ id: 'chill', duration: 1.5, power: 0.18 }],
    },
    visual: { sprite: 'kitsune', scale: 2 },
  },
  golem: {
    id: 'golem', role: 'tank', element: 'nature', traits: ['guardian'],
    cost: 125, cooldown: 14, hp: 1100, armor: 0.2, thorns: 0.18,
    attack: { kind: 'melee', element: 'nature', power: 30, interval: 2.6, windup: 0.7, range: 1.2, lanes: 'row', hitsAir: false, status: [{ id: 'stun', duration: 0.4 }] },
    visual: { sprite: 'golem', scale: 0.4 },
  },
  unicorn: {
    id: 'unicorn', role: 'ranged', element: 'light', traits: ['spirit'],
    cost: 125, cooldown: 10, hp: 220, armor: 0,
    attack: {
      kind: 'projectile', element: 'light', power: 34, interval: 1.9, windup: 0.5, range: 9, lanes: 'row', hitsAir: true,
      projectileSpeed: 8, splash: 0.7,
    },
    visual: { sprite: 'unicorn', scale: 1.6 },
  },
  ember: {
    id: 'ember', role: 'elemental', element: 'fire', traits: ['dragon'],
    cost: 175, cooldown: 8, hp: 240, armor: 0,
    attack: {
      kind: 'breath', element: 'fire', power: 38, interval: 1.8, windup: 0.4, range: 1.9, lanes: 'near', hitsAir: true,
      status: [{ id: 'burn', duration: 3, power: 9 }],
    },
    visual: { sprite: 'dragon_ember', scale: 1.3, hover: 40 },
  },
  thorn: {
    id: 'thorn', role: 'elemental', element: 'nature', traits: ['dragon'],
    cost: 150, cooldown: 8, hp: 230, armor: 0,
    attack: {
      kind: 'projectile', element: 'nature', power: 30, interval: 2.1, windup: 0.4, range: 9, lanes: 'near', hitsAir: true,
      projectileSpeed: 6, arc: true, splash: 0.8, status: [{ id: 'poison', duration: 5, power: 7 }],
    },
    visual: { sprite: 'dragon_thorn', scale: 1.4, hover: 40 },
  },
  wyrm: {
    id: 'wyrm', role: 'control', element: 'frost', traits: ['guardian'],
    cost: 150, cooldown: 12, hp: 420, armor: 0.1,
    attack: {
      kind: 'wave', element: 'frost', power: 26, interval: 4.2, windup: 0.45, range: 3, lanes: 'near', hitsAir: false,
      knockback: 0.9, status: [{ id: 'chill', duration: 2.5, power: 0.35 }],
    },
    visual: { sprite: 'wyrm', scale: 1.6 },
  },
  storm: {
    id: 'storm', role: 'elemental', element: 'storm', traits: ['dragon'],
    cost: 300, cooldown: 10, hp: 220, armor: 0,
    attack: { kind: 'chain', element: 'storm', power: 44, interval: 1.9, windup: 0.4, range: 6, lanes: 'near', hitsAir: true, jumps: 2 },
    visual: { sprite: 'dragon_storm', scale: 1.3, hover: 40 },
  },
  frost: {
    id: 'frost', role: 'control', element: 'frost', traits: ['dragon'],
    cost: 175, cooldown: 11, hp: 250, armor: 0,
    attack: {
      kind: 'breath', element: 'frost', power: 26, interval: 2.8, windup: 0.4, range: 1.9, lanes: 'near', hitsAir: true,
      status: [{ id: 'freeze', duration: 1.1 }, { id: 'chill', duration: 3.5, power: 0.4 }],
    },
    visual: { sprite: 'dragon_frost', scale: 1.3, hover: 40 },
  },
  phoenix: {
    id: 'phoenix', role: 'elemental', element: 'fire', traits: ['spirit'],
    cost: 250, cooldown: 16, hp: 300, armor: 0, rebirth: 0.6,
    attack: {
      kind: 'projectile', element: 'fire', power: 62, interval: 2.2, windup: 0.5, range: 9, lanes: 'row', hitsAir: true,
      projectileSpeed: 8, splash: 1.1, status: [{ id: 'burn', duration: 3, power: 10 }],
    },
    visual: { sprite: 'phoenix', scale: 1.8 },
  },
  umbra: {
    id: 'umbra', role: 'assassin', element: 'shadow', traits: ['dragon'],
    cost: 250, cooldown: 14, hp: 210, armor: 0,
    attack: { kind: 'strike', element: 'shadow', power: 110, interval: 2.8, windup: 0.4, range: 9, lanes: 'any', hitsAir: true, projectileSpeed: 10, execute: 1 },
    visual: { sprite: 'dragon_umbra', scale: 1.3, hover: 40 },
  },
  aurum: {
    id: 'aurum', role: 'support', element: 'light', traits: ['dragon'],
    cost: 225, cooldown: 16, hp: 320, armor: 0.1, aura: 0.25,
    attack: { kind: 'projectile', element: 'light', power: 40, interval: 1.7, windup: 0.4, range: 9, lanes: 'near', hitsAir: true, projectileSpeed: 9 },
    visual: { sprite: 'dragon_aurum', scale: 1.3, hover: 40 },
  },
};

export const MINION_ORDER = Object.keys(MINIONS) as MinionId[];
export const STARTER_MINIONS: MinionId[] = ['wisp', 'goblin', 'kitsune'];
