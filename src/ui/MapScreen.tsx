import { openMenu } from '../game';
import { isLevelOpen } from '../core/save';
import type { BiomeId } from '../core/types';
import { ENDLESS_LEVEL, ENDLESS_REQUIRES, LEVELS } from '../data/levels';
import { BIOME_TEXT, LEVEL_TEXT } from '../i18n/content';
import { T } from '../i18n/ui';
import { save, screen, showToast } from '../state/store';
import { playSfx } from '../audio/sfx';
import { Art, Button, Page, Stars } from './common';
import { Icon } from './icons';

const BIOME_LABELS: { id: BiomeId; x: number }[] = [{ id: 'meadow', x: 22 }, { id: 'marsh', x: 58 }, { id: 'abyss', x: 86 }];

/** Smooth trail through every level node, in the map's 0-100 coordinate space. */
const TRAIL = LEVELS.map(({ map }, i) => {
  const previous = LEVELS[i - 1]?.map;
  if (!previous) return `M${map.x} ${map.y}`;
  const middle = (previous.x + map.x) / 2;
  return `C${middle} ${previous.y} ${middle} ${map.y} ${map.x} ${map.y}`;
}).join(' ');

export function MapScreen() {
  const data = save.value;
  const frontier = LEVELS.findIndex((level) => !(data.stars[level.id] ?? 0));
  const endlessOpen = (data.stars[ENDLESS_REQUIRES] ?? 0) > 0;

  const enter = (levelId: string, open: boolean, reason: string) => {
    if (!open) {
      playSfx('deny');
      showToast(reason);
      return;
    }
    playSfx('select');
    screen.value = { name: 'prep', levelId };
  };

  return (
    <Page title={T.campaign} onBack={() => openMenu('title')} class="map-page">
      <div class="map">
        <svg class="map-trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={TRAIL} vector-effect="non-scaling-stroke" />
        </svg>
        {BIOME_LABELS.map(({ id, x }) => (
          <h2 key={id} class={`biome biome-${id}`} style={{ left: `${x}%` }}>{BIOME_TEXT[id]}</h2>
        ))}
        <ol>
          {LEVELS.map((level, i) => {
            const open = isLevelOpen(data, i);
            const stars = data.stars[level.id] ?? 0;
            const boss = level.waves.some((w) => w.groups.some((group) => group.enemy.startsWith('boss')));
            return (
              <li key={level.id} style={{ left: `${level.map.x}%`, top: `${level.map.y}%` }}>
                {i === frontier && <Art name="quest_available" class="quest" />}
                <button
                  type="button"
                  class={`node node-${level.biome} ${open ? '' : 'node-locked'} ${i === frontier ? 'node-next' : ''} ${boss ? 'node-boss' : ''}`}
                  aria-disabled={!open}
                  onClick={() => enter(level.id, open, T.clearPrevious)}
                >
                  {open ? (boss ? <Icon name="skull" /> : <b>{i + 1}</b>) : <Icon name="padlock" label={T.locked} />}
                </button>
                <span class="node-name">{LEVEL_TEXT[level.id]!.name}</span>
                {open && <Stars count={stars} />}
              </li>
            );
          })}
          <li class="endless" style={{ left: `${ENDLESS_LEVEL.map.x}%`, top: `${ENDLESS_LEVEL.map.y}%` }}>
            <button
              type="button"
              class={`node node-endless ${endlessOpen ? '' : 'node-locked'}`}
              aria-disabled={!endlessOpen}
              onClick={() => enter(ENDLESS_LEVEL.id, endlessOpen, T.clearForEndless)}
            >
              <Icon name={endlessOpen ? 'infinity' : 'padlock'} label={endlessOpen ? undefined : T.locked} />
            </button>
            <span class="node-name">{LEVEL_TEXT.endless!.name}</span>
            <small>{endlessOpen ? T.bestWave(data.endlessBest) : T.clearForEndless}</small>
          </li>
        </ol>
      </div>
      <footer class="map-foot">
        <Button icon="castle" onClick={() => openMenu('tower')}>{T.tower}</Button>
        <Button icon="book" onClick={() => openMenu('codex')}>{T.codex}</Button>
      </footer>
    </Page>
  );
}
