import type { ElementId, EnemyDef, EnemyId } from '../core/types';
import { ELEMENT_ORDER, matchup, MATCHUP_DAMAGE } from './elements';

export const ENEMIES: Record<EnemyId, EnemyDef> = {
  slime: {
    id: 'slime', hp: 80, armor: 0, speed: 0.27, damage: 16, attackInterval: 1.3, attackWindup: 0.45, range: 0.6,
    breach: 6, bounty: 4, threat: 1, weight: 0, resist: { nature: 0.7, fire: 1.3 },
    visual: { sprite: 'slime', scale: 2.3 },
  },
  leafSlime: {
    id: 'leafSlime', hp: 190, armor: 0, speed: 0.22, damage: 24, attackInterval: 1.5, attackWindup: 0.6, range: 0.6,
    breach: 10, bounty: 6, threat: 2.4, weight: 0.1, element: 'nature', resist: {},
    split: { id: 'slime', count: 2 },
    visual: { sprite: 'leaf_slime', scale: 0.62 },
  },
  mushroom: {
    id: 'mushroom', hp: 280, armor: 0.1, speed: 0.19, damage: 30, attackInterval: 1.7, attackWindup: 0.55, range: 0.65,
    breach: 12, bounty: 8, threat: 3, weight: 0.2, element: 'nature', resist: {},
    spores: { radius: 1.2, status: { id: 'weaken', duration: 5, power: 0.45 } },
    visual: { sprite: 'mushroom', scale: 0.5 },
  },
  bat: {
    id: 'bat', hp: 95, armor: 0, speed: 0.5, damage: 0, attackInterval: 99, attackWindup: 0.4, range: 0,
    breach: 8, bounty: 5, threat: 2, weight: 0, flying: true, element: 'shadow', resist: { storm: 1.3 },
    visual: { sprite: 'dire_bat', scale: 2 },
  },
  spider: {
    id: 'spider', hp: 230, armor: 0, speed: 0.36, damage: 22, attackInterval: 1.1, attackWindup: 0.4, range: 0.65,
    breach: 10, bounty: 7, threat: 3, weight: 0.1, resist: { fire: 1.4, shadow: 0.7 },
    onHit: { id: 'weaken', duration: 2.5, power: 0.4, everyNth: 2 },
    visual: { sprite: 'giant_spider', scale: 2 },
  },
  hellhound: {
    id: 'hellhound', hp: 360, armor: 0, speed: 0.34, damage: 38, attackInterval: 1, attackWindup: 0.4, range: 0.75,
    breach: 14, bounty: 10, threat: 4.5, weight: 0.2, element: 'fire', resist: { fire: 0.3 },
    charge: 2, enrage: { below: 0.5, haste: 1.5 },
    visual: { sprite: 'hellhound', scale: 1.9 },
  },
  owlbear: {
    id: 'owlbear', hp: 900, armor: 0.25, speed: 0.15, damage: 75, attackInterval: 2, attackWindup: 0.5, range: 0.8,
    breach: 22, bounty: 16, threat: 8, weight: 0.6, resist: { nature: 0.8, shadow: 1.3 },
    visual: { sprite: 'owlbear', scale: 2.1 },
  },
  basilisk: {
    id: 'basilisk', hp: 620, armor: 0.15, speed: 0.2, damage: 48, attackInterval: 1.6, attackWindup: 0.5, range: 0.8,
    breach: 18, bounty: 14, threat: 7, weight: 0.4, element: 'nature', resist: { nature: 0.3, frost: 1.3 },
    onHit: { id: 'stun', duration: 2.2, everyNth: 3 },
    visual: { sprite: 'basilisk', scale: 1.7 },
  },
  griffin: {
    id: 'griffin', hp: 480, armor: 0.1, speed: 0.36, damage: 0, attackInterval: 99, attackWindup: 0.4, range: 0,
    breach: 18, bounty: 14, threat: 7, weight: 0.4, flying: true, element: 'storm', resist: {},
    visual: { sprite: 'griffin', scale: 1.7 },
  },
  jellyAether: {
    id: 'jellyAether', hp: 420, armor: 0, speed: 0.17, damage: 24, attackInterval: 2, attackWindup: 0.45, range: 0.7,
    breach: 12, bounty: 12, threat: 6, weight: 0.3, element: 'frost', resist: {},
    mend: { interval: 3, radius: 1.6, amount: 45 },
    visual: { sprite: 'jelly_aether', scale: 0.6, hover: 8 },
  },
  jellyEmber: {
    id: 'jellyEmber', hp: 380, armor: 0, speed: 0.19, damage: 34, attackInterval: 2.1, attackWindup: 0.45, range: 3.2,
    breach: 12, bounty: 12, threat: 6, weight: 0.3, element: 'fire', resist: { fire: 0.2 },
    onHit: { id: 'burn', duration: 3, power: 8, everyNth: 1 },
    visual: { sprite: 'jelly_ember', scale: 0.6, hover: 8 },
  },
  jellyToxic: {
    id: 'jellyToxic', hp: 440, armor: 0, speed: 0.18, damage: 22, attackInterval: 2.2, attackWindup: 0.45, range: 2.6,
    breach: 12, bounty: 12, threat: 6, weight: 0.3, element: 'nature', resist: { nature: 0.2, light: 1.3 },
    onHit: { id: 'poison', duration: 5, power: 9, everyNth: 1 },
    visual: { sprite: 'jelly_toxic', scale: 0.6, hover: 8 },
  },
  jellySeal: {
    id: 'jellySeal', hp: 460, armor: 0, speed: 0.17, damage: 26, attackInterval: 2.2, attackWindup: 0.45, range: 2.4,
    breach: 12, bounty: 14, threat: 7, weight: 0.3, element: 'shadow', resist: {},
    bestow: { interval: 8, radius: 1.8, share: 0.2 },
    visual: { sprite: 'jelly_void', scale: 0.55, hover: 8 },
  },
  bossOwlbear: {
    id: 'bossOwlbear', hp: 3200, armor: 0.25, speed: 0.1, damage: 130, attackInterval: 2.2, attackWindup: 0.5, range: 1,
    breach: 100, bounty: 60, threat: 28, boss: true, weight: 0.85, resist: { nature: 0.8, shadow: 1.2 },
    enrage: { below: 0.4, haste: 1.4 },
    shockwave: { interval: 9, radius: 1.6, damage: 60, status: { id: 'stun', duration: 1.2 } },
    visual: { sprite: 'owlbear', scale: 3.3, tint: 0xffc9a8 },
  },
  bossBasilisk: {
    id: 'bossBasilisk', hp: 5800, armor: 0.2, speed: 0.1, damage: 110, attackInterval: 1.8, attackWindup: 0.5, range: 1.1,
    breach: 100, bounty: 80, threat: 40, boss: true, weight: 0.85, element: 'nature', resist: { nature: 0.2, frost: 1.3 },
    onHit: { id: 'stun', duration: 2.5, everyNth: 2 },
    summon: { id: 'spider', count: 2, interval: 12 },
    visual: { sprite: 'basilisk', scale: 2.8, tint: 0xd8c0ff },
  },
  bossVoid: {
    id: 'bossVoid', hp: 8500, armor: 0.15, speed: 0.075, damage: 120, attackInterval: 2.4, attackWindup: 0.45, range: 2.6,
    breach: 100, bounty: 0, threat: 60, boss: true, weight: 0.95, element: 'shadow', resist: { shadow: 0.2 },
    enrage: { below: 0.35, haste: 1.5 },
    shockwave: { interval: 10, radius: 2.2, damage: 80, status: { id: 'weaken', duration: 4, power: 0.5 } },
    summon: { id: 'bat', count: 3, interval: 14 },
    visual: { sprite: 'jelly_void', scale: 1.15, hover: 10 },
  },
  bossHellhound: {
    id: 'bossHellhound', hp: 6000, armor: 0.15, speed: 0.12, damage: 105, attackInterval: 1.5, attackWindup: 0.4, range: 1.1,
    breach: 100, bounty: 80, threat: 42, boss: true, weight: 0.85, element: 'fire', resist: { fire: 0.2 }, ward: 0.15,
    onHit: { id: 'burn', duration: 4, power: 16, everyNth: 1 },
    charge: 1.6, enrage: { below: 0.45, haste: 1.5 },
    summon: { id: 'hellhound', count: 1, interval: 13 },
    visual: { sprite: 'hellhound', scale: 3.1, tint: 0xffb48c },
  },
  bossGriffin: {
    id: 'bossGriffin', hp: 6500, armor: 0.1, speed: 0.065, damage: 0, attackInterval: 99, attackWindup: 0.4, range: 0,
    breach: 100, bounty: 80, threat: 46, boss: true, weight: 0.9, flying: true, element: 'storm', resist: { storm: 0.2 }, ward: 0.15,
    shockwave: { interval: 9, radius: 1.9, damage: 70, status: { id: 'stun', duration: 1.4 } },
    summon: { id: 'bat', count: 2, interval: 11 },
    visual: { sprite: 'griffin', scale: 2.9, tint: 0xfff0a8 },
  },
  bossPrism: {
    id: 'bossPrism', hp: 9500, armor: 0.15, speed: 0.07, damage: 120, attackInterval: 2.4, attackWindup: 0.45, range: 2.6,
    breach: 100, bounty: 0, threat: 70, boss: true, weight: 0.95, element: 'fire', resist: {}, ward: 0.05,
    attune: { interval: 18, elements: ['fire', 'frost', 'nature', 'storm', 'light', 'shadow'], ward: 0.05 },
    enrage: { below: 0.3, haste: 1.35 },
    shockwave: { interval: 11, radius: 2.2, damage: 80, status: { id: 'weaken', duration: 4, power: 0.4 } },
    visual: { sprite: 'jelly_aether', scale: 1.3, hover: 10 },
  },
};

export const ENEMY_ORDER = Object.keys(ENEMIES) as EnemyId[];

/** Damage multiplier per attacking element. A borrowed element hides the species' own quirks. */
export function affinityOf(def: EnemyDef, element: ElementId | null = def.element ?? null): Record<ElementId, number> {
  const quirks = element === (def.element ?? null) ? def.resist : {};
  return Object.fromEntries(
    ELEMENT_ORDER.map((attack) => [attack, quirks[attack] ?? MATCHUP_DAMAGE[matchup(attack, element)]]),
  ) as Record<ElementId, number>;
}

export const isWeak = (multiplier: number): boolean => multiplier > 1.05;
export const isResisted = (multiplier: number): boolean => multiplier < 0.95;
