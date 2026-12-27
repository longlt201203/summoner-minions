import type { ElementId, ReactionId, StatusApplication, TraitId } from '../core/types';

export const ELEMENTS: Record<ElementId, { color: number; css: string }> = {
  fire: { color: 0xff7a3c, css: '#ff8a4f' },
  water: { color: 0x3f86ff, css: '#6098ff' },
  frost: { color: 0x7fd8ff, css: '#86dcff' },
  nature: { color: 0x8edb4f, css: '#9be05e' },
  storm: { color: 0xffe45c, css: '#ffe566' },
  light: { color: 0xfff1c0, css: '#fff0bd' },
  shadow: { color: 0xb478ff, css: '#c08cff' },
};

export const ELEMENT_ORDER = Object.keys(ELEMENTS) as ElementId[];

/**
 * The counter wheel: fire > nature > storm > frost > fire. Water stands beside frost: it overcomes fire and falls to
 * storm. Light and shadow overcome each other.
 */
export const OVERCOMES: Record<ElementId, ElementId[]> = {
  fire: ['nature'], water: ['fire'], frost: ['fire'], nature: ['storm'], storm: ['frost', 'water'], light: ['shadow'], shadow: ['light'],
};
export const countersOf = (element: ElementId): ElementId[] => ELEMENT_ORDER.filter((id) => OVERCOMES[id].includes(element));

export type Matchup = 'counter' | 'same' | 'countered' | 'neutral';

export function matchup(attack: ElementId | null, defender: ElementId | null): Matchup {
  if (!attack || !defender) return 'neutral';
  if (OVERCOMES[attack].includes(defender)) return 'counter';
  if (attack === defender) return 'same';
  return OVERCOMES[defender].includes(attack) ? 'countered' : 'neutral';
}

/** Damage dealt to an enemy's health. */
export const MATCHUP_DAMAGE: Record<Matchup, number> = { counter: 1.5, same: 0.5, countered: 0.75, neutral: 1 };
/** Damage dealt to an elemental shield. Never zero, so every loadout can get through. */
export const WARD_DAMAGE: Record<Matchup, number> = { counter: 2.4, same: 0.2, countered: 0.5, neutral: 0.6 };
/** Damage enemies deal to minions. */
export const ENEMY_MATCHUP_DAMAGE: Record<Matchup, number> = { counter: 1.3, same: 0.7, countered: 0.85, neutral: 1 };

/** Seconds an enemy reels after its shield breaks. */
export const WARD_BREAK_STUN = 1.6;
/** An enemy's own element also works as a mark, but only this often. */
export const INNATE_REACTION_COOLDOWN = 5;

export interface InfusionDef {
  /** Multipliers. */
  speed?: number;
  damage?: number;
  /** Added to the enemy's own armor. */
  armor?: number;
  /** Fraction of max health restored per second. */
  regen?: number;
  /** Starting shield as a fraction of max health. */
  ward?: number;
  onHit?: StatusApplication & { everyNth: number };
}

/** What an infused enemy gains on top of the element itself. No enemy carries water. */
export const INFUSIONS: Partial<Record<ElementId, InfusionDef>> = {
  fire: { onHit: { id: 'burn', duration: 3, power: 8, everyNth: 2 } },
  frost: { ward: 0.3 },
  nature: { regen: 0.012 },
  storm: { speed: 1.3 },
  light: { armor: 0.2 },
  shadow: { damage: 1.3 },
};

export const INFUSION_ORDER = Object.keys(INFUSIONS) as ElementId[];

export interface ReactionDef {
  id: ReactionId;
  pair: [ElementId, ElementId];
  color: number;
  /** Extra damage to the target, as a fraction of the triggering hit. */
  bonus?: number;
  splash?: { radius: number; fraction: number };
  knockback?: number;
  stun?: number;
  freeze?: number;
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
  { id: 'vaporize', pair: ['water', 'fire'], color: 0xd6e4ff, bonus: 0.8 },
  { id: 'deepfreeze', pair: ['water', 'frost'], color: 0x9fd0ff, freeze: 1.6 },
  { id: 'electrocharge', pair: ['water', 'storm'], color: 0xa9a4ff, chain: { jumps: 2, fraction: 0.6 }, stun: 0.5 },
  { id: 'overgrowth', pair: ['water', 'nature'], color: 0x6fe0a0, root: 1.5, bonus: 0.3 },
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
