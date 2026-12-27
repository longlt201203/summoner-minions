import { battle, battleScene, setPaused } from '../game';
import { dialogue, hud, loadout, screen, settingsOpen, spells } from '../state/store';
import { chooseCard, chooseSpell, cycleSpeed } from './commands';

const SPELL_KEYS = ['KeyQ', 'KeyW', 'KeyE'];
const ARROWS: Record<string, [number, number]> = {
  ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1],
};

export function bindKeyboard(): void {
  window.addEventListener('keydown', (event) => {
    if (screen.value.name !== 'battle' || dialogue.value || settingsOpen.value || hud.paused.value || hud.result.value) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const onButton = event.target instanceof HTMLButtonElement;
    const { code } = event;

    const arrow = ARROWS[code];
    if (arrow) battleScene()?.nudge(...arrow);
    else if (event.repeat) return;
    else if (/^(Digit|Numpad)[1-8]$/.test(code)) {
      const id = loadout.value[Number(code.at(-1)) - 1];
      if (id) chooseCard(id);
    } else if (SPELL_KEYS.includes(code)) {
      const id = spells.value[SPELL_KEYS.indexOf(code)];
      if (id) chooseSpell(id);
    } else if (code === 'Enter' && !onButton) battleScene()?.confirm();
    else if (code === 'Space' && !onButton) setPaused(true);
    else if (code === 'KeyF') cycleSpeed();
    else if (code === 'KeyN') battle()?.callNextWave();
    else if (code === 'Escape') {
      if (hud.selectedCard.value || hud.selectedSpell.value || hud.unit.value || hud.enemy.value) {
        hud.selectedCard.value = null;
        hud.selectedSpell.value = null;
        battleScene()?.selectUnit(null);
      } else setPaused(true);
    } else return;
    event.preventDefault();
  });

  // Never let a wave run while the player is looking elsewhere.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen.value.name === 'battle') setPaused(true);
  });
}
