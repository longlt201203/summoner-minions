import type { SpellDef, SpellId, TalentId } from '../core/types';

/** Spell damage is true damage: it ignores elements, resistances and armor, and never triggers reactions. */
export const SPELLS: Record<SpellId, SpellDef> = {
  meteor: { id: 'meteor', cost: 110, cooldown: 50, targeted: true, radius: 1.5, power: 350 },
  /** `power` heals this fraction of every unit's health; the barrier regains a flat 10. */
  blessing: { id: 'blessing', cost: 100, cooldown: 70, targeted: false, power: 0.5 },
  blizzard: { id: 'blizzard', cost: 150, cooldown: 90, targeted: false, power: 350 },
};
export const SPELL_ORDER = Object.keys(SPELLS) as SpellId[];
export const BLIZZARD_FREEZE = 3;
export const BLESSING_BARRIER = 10;

export interface TalentDef {
  id: TalentId;
  max: number;
  /** Bonus per level. */
  step: number;
  /** Crystals per level, indexed by current level. */
  cost: number[];
}

export const TALENTS: Record<TalentId, TalentDef> = {
  startMana: { id: 'startMana', max: 4, step: 25, cost: [30, 45, 65, 90] },
  /** Extra mana in every periodic pulse. */
  manaRegen: { id: 'manaRegen', max: 5, step: 2, cost: [35, 50, 70, 95, 125] },
  barrier: { id: 'barrier', max: 4, step: 15, cost: [25, 40, 60, 85] },
  spellPower: { id: 'spellPower', max: 4, step: 0.2, cost: [30, 45, 65, 90] },
  /** Extra damage on hits an enemy or its shield is weak to. */
  affinity: { id: 'affinity', max: 4, step: 0.08, cost: [40, 60, 80, 110] },
};
export const TALENT_ORDER = Object.keys(TALENTS) as TalentId[];

export const BASE_BARRIER = 100;
/** Mana arrives in pulses: this much before talents, once per interval in seconds. */
export const MANA_PULSE = 25;
export const MANA_PULSE_INTERVAL = 8;
