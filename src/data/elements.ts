import type { ElementId, ReactionId, TraitId } from '../core/types';

export const ELEMENTS: Record<ElementId, { color: number; css: string }> = {
  fire: { color: 0xff7a3c, css: '#ff8a4f' },
  frost: { color: 0x7fd8ff, css: '#86dcff' },
  nature: { color: 0x8edb4f, css: '#9be05e' },
  storm: { color: 0xffe45c, css: '#ffe566' },
  light: { color: 0xfff1c0, css: '#fff0bd' },
  shadow: { color: 0xb478ff, css: '#c08cff' },
};

export interface ReactionDef {
  id: ReactionId;
  pair: [ElementId, ElementId];
  color: number;
  /** Extra damage to the target, as a fraction of the triggering hit. */
  bonus?: number;
  splash?: { radius: number; fraction: number };
  knockback?: number;
  stun?: number;
  root?: number;
  sunder?: { power: number; duration: number };
  chain?: { jumps: number; fraction: number };
  /** Fraction of the target's max health (a third of it on bosses). */
  maxHp?: number;
  mana?: number;
}

export const REACTIONS: ReactionDef[] = [
  { id: 'melt', pair: ['fire', 'frost'], color: 0xffb07a, bonus: 1 },
  { id: 'blaze', pair: ['fire', 'nature'], color: 0xff9238, splash: { radius: 1.2, fraction: 0.9 } },
  { id: 'overload', pair: ['fire', 'storm'], color: 0xff6a5c, splash: { radius: 1, fraction: 0.7 }, knockback: 0.5 },
  { id: 'superconduct', pair: ['frost', 'storm'], color: 0xb9c8ff, stun: 0.9, sunder: { power: 0.25, duration: 5 } },
  { id: 'rimeroot', pair: ['frost', 'nature'], color: 0x9ff0c8, root: 1.8, bonus: 0.3 },
  { id: 'conduct', pair: ['nature', 'storm'], color: 0xd8f05a, chain: { jumps: 3, fraction: 0.7 } },
  { id: 'eclipse', pair: ['light', 'shadow'], color: 0xe0a4ff, maxHp: 0.09, bonus: 0.5 },
  { id: 'refraction', pair: ['light', 'frost'], color: 0xe6fbff, mana: 5, bonus: 0.3 },
];

/** Seconds an elemental mark lingers on an enemy. */
export const MARK_DURATION = 4;
/** Minimum seconds between two reactions on the same enemy. */
export const REACTION_COOLDOWN = 0.8;

const reactionByPair = new Map<string, ReactionDef>();
for (const reaction of REACTIONS) {
  const [a, b] = reaction.pair;
  reactionByPair.set(`${a}+${b}`, reaction);
  reactionByPair.set(`${b}+${a}`, reaction);
}

export const findReaction = (a: ElementId, b: ElementId): ReactionDef | undefined =>
  reactionByPair.get(`${a}+${b}`);

export interface TraitTier {
  /** Distinct minion kinds with this trait on the field. */
  count: number;
  power?: number;
  haste?: number;
  armor?: number;
}

export const TRAITS: Record<TraitId, { color: string; tiers: TraitTier[] }> = {
  dragon: { color: '#ff9d6b', tiers: [{ count: 2, power: 0.12 }, { count: 4, power: 0.28 }] },
  spirit: { color: '#9fd8ff', tiers: [{ count: 2, haste: 0.1 }, { count: 4, haste: 0.24 }] },
  guardian: { color: '#b8d977', tiers: [{ count: 2, armor: 0.12 }, { count: 3, armor: 0.25 }] },
};

/** Bonus damage per orthogonal neighbour sharing the unit's element. */
export const RESONANCE_BONUS = 0.1;
