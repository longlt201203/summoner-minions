import { useState } from 'preact/hooks';
import { openMenu } from '../game';
import { isLevelOpen } from '../core/save';
import type { LevelDef } from '../core/types';
import { ENEMIES } from '../data/enemies';
import { actOf, ACTS, ENDLESS_LEVEL, ENDLESS_REQUIRES, LEVELS } from '../data/levels';
import { missionKey } from '../data/missions';
import { ACT_TEXT, BIOME_TEXT, LEVEL_TEXT } from '../i18n/content';
import { T } from '../i18n/ui';
import { save, screen, showToast } from '../state/store';
import { playSfx } from '../audio/sfx';
import { Art, Button, Page, Stars } from './common';
import { Icon } from './icons';

/** Smooth trail through an act's level nodes, in the map's 0-100 coordinate space. */
const trail = (levels: LevelDef[]) => levels.map(({ map }, i) => {
  const previous = levels[i - 1]?.map;
  if (!previous) return `M${map.x} ${map.y}`;
  const middle = (previous.x + map.x) / 2;
  return `C${middle} ${previous.y} ${middle} ${map.y} ${map.x} ${map.y}`;
}).join(' ');
const ACT_LEVELS = ACTS.map((_, act) => LEVELS.filter((level) => actOf(level) === act));
const TRAILS = ACT_LEVELS.map(trail);

export function MapScreen() {
  const data = save.value;
  const frontier = LEVELS.findIndex((level) => !(data.stars[level.id] ?? 0));
  const [act, setAct] = useState(() => actOf(LEVELS[frontier] ?? LEVELS.at(-1)!));
  const actOpen = (index: number) => isLevelOpen(data, LEVELS.indexOf(ACT_LEVELS[index]![0]!));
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
      <nav class="tabs acts">
        {ACTS.map(({ id }, index) => (
          <button
            key={id}
            type="button"
            aria-pressed={act === index}
            aria-disabled={!actOpen(index)}
            onClick={() => {
              if (!actOpen(index)) {
                playSfx('deny');
                showToast(T.clearForAct);
                return;
              }
              playSfx('tap');
              setAct(index);
            }}
          >
            {!actOpen(index) && <Icon name="padlock" label={T.locked} />}{ACT_TEXT[id]}
          </button>
        ))}
      </nav>
      <div key={act} class={`map map-${ACTS[act]!.id}`}>
        <svg class="map-trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={TRAILS[act]} vector-effect="non-scaling-stroke" />
        </svg>
        {ACTS[act]!.biomes.map(({ id, x }) => (
          <h2 key={id} class={`biome biome-${id}`} style={{ left: `${x}%` }}>{BIOME_TEXT[id]}</h2>
        ))}
        <ol>
          {ACT_LEVELS[act]!.map((level) => {
            const i = LEVELS.indexOf(level);
            const open = isLevelOpen(data, i);
            const stars = data.stars[level.id] ?? 0;
            const boss = level.waves.some((w) => w.groups.some((group) => ENEMIES[group.enemy].boss));
            const missionsDone = level.missions.filter((mission) => data.missions.includes(missionKey(level.id, mission))).length;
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
                {open && (
                  <span class="node-marks">
                    <Stars count={stars} />
                    <span role="img" aria-label={`${T.missions}: ${missionsDone}/${level.missions.length}`}>
                      <Icon name="scroll" />{missionsDone}/{level.missions.length}
                    </span>
                  </span>
                )}
              </li>
            );
          })}
          {act === 0 && <li class="endless" style={{ left: `${ENDLESS_LEVEL.map.x}%`, top: `${ENDLESS_LEVEL.map.y}%` }}>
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
          </li>}
        </ol>
      </div>
      <footer class="map-foot">
        <Button icon="castle" onClick={() => openMenu('tower')}>{T.tower}</Button>
        <Button icon="book" onClick={() => openMenu('codex')}>{T.codex}</Button>
      </footer>
    </Page>
  );
}
