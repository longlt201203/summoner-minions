import './styles/fonts.css';
import './styles/main.css';

import { h, render } from 'preact';
import { startMusic } from './audio/music';
import { unlockAudio } from './audio/sfx';
import { STAGE_H, STAGE_W } from './core/constants';
import { createGame, refreshScale } from './game';
import { App } from './ui/App';
import { bindKeyboard } from './ui/keyboard';

/** Letterboxes the stage and publishes its scale to CSS as `--s`. */
function fitStage(): void {
  const scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
  document.documentElement.style.setProperty('--s', String(scale));
  refreshScale();
}

render(h(App, null), document.getElementById('ui')!);
fitStage();
window.addEventListener('resize', fitStage);
bindKeyboard();

const wakeAudio = () => {
  unlockAudio();
  startMusic();
};
window.addEventListener('pointerdown', wakeAudio, { once: true });
window.addEventListener('keydown', wakeAudio, { once: true });

// Canvas text needs the font before the first damage number is drawn.
void Promise.allSettled([document.fonts.load('700 18px "Philosopher"')]).then(() => createGame('game'));
