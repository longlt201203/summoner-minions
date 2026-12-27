import { signal } from '@preact/signals';
import { playSfx } from '../audio/sfx';
import { MAX_LOADOUT } from '../core/constants';
import type { ElementId, Foe, MinionId } from '../core/types';
import { countersOf } from '../data/elements';
import { foeKey, foesIn, getLevel, LEVELS } from '../data/levels';
import { MISSION_REWARD, missionKey } from '../data/missions';
import { MINIONS, MINION_ORDER } from '../data/minions';
import { mutantCount } from '../data/mutations';
import { startBattle } from '../game';
import { ELEMENT_TEXT, ENEMY_TEXT, LEVEL_TEXT, MINION_TEXT, ROLE_TEXT, SPELL_TEXT } from '../i18n/content';
import { T } from '../i18n/ui';
import { loadout, minions, save, screen, showToast, toggleLoadout } from '../state/store';
import { Button, Crystals, ElementTag, FoeIcon, MinionIcon, Mission, Page, Stars } from './common';
import { Icon, ROLE_ICON } from './icons';

const focused = signal<MinionId>('wisp');

/** Elements that overcome the level's enemies, the most useful first. */
function goodAgainst(foes: Foe[]): ElementId[] {
  const votes = new Map<ElementId, number>();
  for (const { element } of foes) {
    for (const counter of element ? countersOf(element) : []) votes.set(counter, (votes.get(counter) ?? 0) + 1);
  }
  return [...votes].sort((a, b) => b[1] - a[1]).map(([element]) => element);
}

const dealsDamage = (id: MinionId): boolean => MINIONS[id].attack.kind !== 'mana';

export function Prep({ levelId }: { levelId: string }) {
  const level = getLevel(levelId);
  const text = LEVEL_TEXT[level.id]!;
  const foes = foesIn(level.waves);
  const advice = goodAgainst(foes);
  const cleared = (save.value.stars[level.id] ?? 0) > 0;
  const chosen = loadout.value;
  const info = MINIONS[focused.value];

  const toggle = (id: MinionId) => {
    focused.value = id;
    if (toggleLoadout(id)) {
      playSfx('select');
      return;
    }
    playSfx('deny');
    showToast(chosen.includes(id) ? T.loadoutEmpty : T.loadoutFull);
  };

  return (
    <Page title={text.name} onBack={() => (screen.value = { name: 'map' })} class="prep" scenery={level.scenery}>
      <div class="prep-body">
        <section class="sheet brief">
          <p class="blurb">{text.blurb}</p>
          {!level.endless && <Stars count={save.value.stars[level.id] ?? 0} />}
          <p class="fact"><Icon name="hourglass" />{level.endless ? T.endlessWaves : T.waves(level.waves.length)}</p>
          <p class="fact"><Icon name="skull" />{level.endless ? T.mutantsEndless : T.mutants(mutantCount(LEVELS.indexOf(level)))}</p>
          {foes.length > 0 && (
            <>
              <h2>{T.enemiesHere}</h2>
              <ul class="enemy-row">
                {foes.map((foe) => (
                  <li key={foeKey(foe)} title={ENEMY_TEXT[foe.enemy].ability}>
                    <FoeIcon foe={foe} size={36} />
                    <span>{ENEMY_TEXT[foe.enemy].name}{foe.infused && foe.element && ` ${ELEMENT_TEXT[foe.element]}`}</span>
                  </li>
                ))}
              </ul>
              {advice.length > 0 && (
                <p class="advice"><b>{T.bring}</b>{advice.map((id) => <ElementTag key={id} id={id} />)}</p>
              )}
            </>
          )}
          {level.missions.length > 0 && (
            <>
              <h2>{T.missions} <small>{T.missionReward(MISSION_REWARD)}</small></h2>
              <ul class="missions">
                {level.missions.map((mission) => (
                  <Mission key={mission.kind} mission={mission} done={save.value.missions.includes(missionKey(level.id, mission))} />
                ))}
              </ul>
            </>
          )}
          {!level.endless && !cleared && (
            <>
              <h2>{T.reward}</h2>
              <p class="rewards">
                <Crystals amount={level.crystals} />
                {level.unlocks && <span><MinionIcon id={level.unlocks} size={34} />{MINION_TEXT[level.unlocks].name}</span>}
                {level.unlocksSpell && <span><Icon name="book" />{SPELL_TEXT[level.unlocksSpell].name}</span>}
              </p>
            </>
          )}
          <p class="hint">{level.endless ? T.bestWave(save.value.endlessBest) : T.starRules}</p>
        </section>

        <section class="sheet roster">
          <header><h2>{T.loadout(chosen.length, MAX_LOADOUT)}</h2><span class="hint">{T.loadoutHint}</span></header>
          <ul class="roster-grid">
            {MINION_ORDER.map((id) => {
              const owned = minions.value.includes(id);
              const picked = chosen.includes(id);
              return (
                <li key={id}>
                  <button
                    type="button"
                    class={`pick ${picked ? 'pick-on' : ''}`}
                    disabled={!owned}
                    aria-pressed={picked}
                    aria-label={owned ? MINION_TEXT[id].name : T.locked}
                    onClick={() => toggle(id)}
                    onPointerEnter={() => owned && (focused.value = id)}
                    onFocus={() => (focused.value = id)}
                  >
                    <MinionIcon id={id} size={50} dim={!owned} />
                    {owned ? <span class="cost">{MINIONS[id].cost}</span> : <Icon name="padlock" />}
                    {picked && <Icon name="check" class="tick" />}
                    {owned && dealsDamage(id) && advice.includes(MINIONS[id].attack.element) && <Icon name="upgrade" class="edge" label={T.goodHere} />}
                  </button>
                </li>
              );
            })}
          </ul>
          <div class="pick-info">
            <div>
              <h3>{MINION_TEXT[info.id].name}</h3>
              <p class="tags"><ElementTag id={info.element} /><span class="role"><Icon name={ROLE_ICON[info.role]} />{ROLE_TEXT[info.role]}</span></p>
            </div>
            <p>{MINION_TEXT[info.id].ability}</p>
          </div>
          <Button kind="primary" class="go" art="sword" sound="select" onClick={() => startBattle(level.id)}>{T.start}</Button>
        </section>
      </div>
    </Page>
  );
}
