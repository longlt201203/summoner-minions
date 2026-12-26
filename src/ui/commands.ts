import { playSfx } from '../audio/sfx';
import type { MinionId, SpellId } from '../core/types';
import { MINIONS } from '../data/minions';
import { SPELLS } from '../data/spells';
import { battle, battleScene } from '../game';
import { T } from '../i18n/ui';
import { hud, showToast } from '../state/store';

const SPEEDS = [1, 1.5, 2];

/** Toggles a card. Returns whether it is now selected. */
export function chooseCard(id: MinionId): boolean {
  const sim = battle();
  if (!sim || sim.outcome !== 'running' || hud.paused.value) return false;
  if (hud.selectedCard.value === id) {
    hud.selectedCard.value = null;
    return false;
  }
  if (sim.cardCooldowns.has(id) || sim.mana < MINIONS[id].cost) {
    playSfx('deny');
    showToast(sim.cardCooldowns.has(id) ? T.cardCooling : T.notEnoughMana);
    return false;
  }
  playSfx('select');
  hud.selectedSpell.value = null;
  hud.selectedCard.value = id;
  battleScene()?.selectUnit(null);
  return true;
}

/** Instant spells fire immediately; targeted ones wait for a tile. Returns whether aiming started. */
export function chooseSpell(id: SpellId): boolean {
  const sim = battle();
  if (!sim || sim.outcome !== 'running' || hud.paused.value) return false;
  if (hud.selectedSpell.value === id) {
    hud.selectedSpell.value = null;
    return false;
  }
  if (!sim.canCast(id)) {
    playSfx('deny');
    showToast(sim.spellCooldowns.has(id) ? T.spellCooling : T.notEnoughMana);
    return false;
  }
  hud.selectedCard.value = null;
  if (!SPELLS[id].targeted) {
    battleScene()?.castInstant(id);
    return false;
  }
  playSfx('select');
  hud.selectedSpell.value = id;
  battleScene()?.selectUnit(null);
  return true;
}

export function cycleSpeed(): void {
  hud.speed.value = SPEEDS[(SPEEDS.indexOf(hud.speed.value) + 1) % SPEEDS.length]!;
}
