import type { TargetedMouseEvent, TargetedPointerEvent } from 'preact';
import { playSfx } from '../audio/sfx';
import { STAGE_H, stageToTile } from '../core/constants';
import type { MinionId, SpellId, TargetPriority } from '../core/types';
import { ELEMENT_ORDER, matchup, TRAITS, WARD_DAMAGE } from '../data/elements';
import { affinityOf, ENEMIES, isResisted, isWeak } from '../data/enemies';
import { foeKey } from '../data/levels';
import { MINIONS } from '../data/minions';
import { isLimit } from '../data/missions';
import { SPELLS } from '../data/spells';
import { battle, battleScene, clientToStage, openMenu, setPaused, startBattle } from '../game';
import { ENEMY_TEXT, INFUSION_TEXT, MINION_TEXT, MUTATION_TEXT, PRIORITY_TEXT, SPELL_TEXT, TRAIT_TEXT } from '../i18n/content';
import { T } from '../i18n/ui';
import { hud, loadout, screen, settingsOpen, spells } from '../state/store';
import { Button, ElementTag, FoeIcon, MinionIcon, Mission, Modal, MutationChip, SpellArt } from './common';
import { Icon, TRAIT_ICON } from './icons';
import { Tutorial, tutorialOpen, tutorialTarget } from './Tutorial';
import { chooseCard, chooseSpell, cycleSpeed } from './commands';

const DRAG_THRESHOLD = 12;
const PRIORITIES: TargetPriority[] = ['first', 'strongest', 'weakest', 'counter'];

/** Press selects; dragging onto the board and releasing places in one gesture. */
function beginDrag(event: TargetedPointerEvent<HTMLElement>, activate: () => boolean): void {
  if (event.button !== 0) return;
  // Keep focus off the card so Space and Enter stay battle shortcuts.
  event.preventDefault();
  if (!activate()) return;
  const { clientX, clientY, pointerId } = event;
  let dragging = false;
  const move = (e: PointerEvent) => {
    if (e.pointerId !== pointerId) return;
    dragging ||= Math.hypot(e.clientX - clientX, e.clientY - clientY) > DRAG_THRESHOLD;
    if (!dragging) return;
    const point = clientToStage(e.clientX, e.clientY);
    battleScene()?.aim(point.x, point.y);
  };
  const stop = (e: PointerEvent) => {
    if (e.pointerId !== pointerId) return;
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', stop);
    window.removeEventListener('pointercancel', stop);
    if (!dragging || e.type === 'pointercancel') return;
    const point = clientToStage(e.clientX, e.clientY);
    if (stageToTile(point.x, point.y)) {
      battleScene()?.aim(point.x, point.y);
      battleScene()?.confirm();
    } else {
      hud.selectedCard.value = null;
      hud.selectedSpell.value = null;
    }
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', stop);
  window.addEventListener('pointercancel', stop);
}

/** Keyboard and assistive-tech activation; pointer input is handled by `beginDrag`. */
const onKeyClick = (activate: () => unknown) => (event: TargetedMouseEvent<HTMLElement>) => {
  if (event.detail === 0) activate();
};

function Card({ id, index }: { id: MinionId; index: number }) {
  const def = MINIONS[id];
  const cooldown = hud.cooldowns.value[id] ?? 0;
  const affordable = hud.mana.value >= def.cost;
  const selected = hud.selectedCard.value === id;
  return (
    <button
      type="button"
      class={`card ${selected ? 'card-on' : ''} ${affordable && !cooldown ? '' : 'card-off'} ${tutorialTarget.value === id ? 'card-hint' : ''}`}
      title={`${MINION_TEXT[id].name}: ${MINION_TEXT[id].ability}`}
      aria-label={`${MINION_TEXT[id].name}, ${def.cost} ${T.mana}`}
      aria-pressed={selected}
      onPointerDown={(e) => beginDrag(e, () => chooseCard(id))}
      onClick={onKeyClick(() => chooseCard(id))}
    >
      <kbd>{index + 1}</kbd>
      <ElementTag id={def.element} compact />
      <span class="slot">
        <MinionIcon id={id} size={46} />
        {cooldown > 0 && <i class="veil" style={{ transform: `scaleY(${cooldown})` }} />}
      </span>
      <span class="card-name">{MINION_TEXT[id].name}</span>
      <span class={`cost ${affordable ? '' : 'cost-short'}`}>{def.cost}</span>
    </button>
  );
}

function SpellButton({ id, hotkey }: { id: SpellId; hotkey: string }) {
  const def = SPELLS[id];
  const cooldown = hud.cooldowns.value[id] ?? 0;
  const affordable = hud.mana.value >= def.cost;
  const activate = () => chooseSpell(id);
  return (
    <button
      type="button"
      class={`spell ${hud.selectedSpell.value === id ? 'spell-on' : ''} ${affordable && !cooldown ? '' : 'card-off'}`}
      title={`${SPELL_TEXT[id].name}: ${SPELL_TEXT[id].effect}`}
      aria-label={`${SPELL_TEXT[id].name}, ${def.cost} ${T.mana}`}
      onPointerDown={(e) => beginDrag(e, activate)}
      onClick={onKeyClick(activate)}
    >
      <kbd>{hotkey}</kbd>
      <span class="slot">
        <SpellArt id={id} />
        {cooldown > 0 && <i class="veil" style={{ transform: `scaleY(${cooldown})` }} />}
      </span>
      <span class="card-name">{SPELL_TEXT[id].name}</span>
      <span class={`cost ${affordable ? '' : 'cost-short'}`}>{def.cost}</span>
    </button>
  );
}

function TopBar() {
  const ratio = hud.barrier.value / hud.maxBarrier.value;
  const { value: countdown } = hud.countdown;
  const { value: wave } = hud.wave;
  const lastWave = wave >= hud.totalWaves.value;
  return (
    <header class="topbar">
      <div class={`barrier ${ratio < 0.35 ? 'barrier-low' : ''}`}>
        <Icon name="magicShield" />
        <div>
          <span>{T.barrier} <b>{hud.barrier.value}/{hud.maxBarrier.value}</b></span>
          <div class="meter"><i style={{ transform: `scaleX(${ratio})` }} /></div>
        </div>
      </div>
      <div class="wave-info">
        <b>{T.wave(wave, hud.totalWaves.value)}</b>
        <span>{countdown !== null ? T.nextWaveIn(countdown) : lastWave ? T.finalWaveHold : T.waveIncoming}</span>
      </div>
      <div class="controls">
        {hud.canCallWave.value && (
          <Button kind="small" art="sword" sound={null} onClick={() => battle()?.callNextWave()}>
            {T.callWave}{wave > 0 && countdown ? <small> {T.callWaveBonus(countdown)}</small> : null}
          </Button>
        )}
        <Button kind="small" art="haste" title={T.speed} onClick={cycleSpeed}>{`×${hud.speed.value}`}</Button>
        <Button kind="round" icon="pause" title={T.pause} onClick={() => setPaused(true)} />
      </div>
    </header>
  );
}

function Traits() {
  const counts = hud.traits.value;
  const active = (Object.keys(counts) as (keyof typeof counts)[]).filter((id) => counts[id] > 0);
  if (!active.length) return null;
  return (
    <ul class="traits">
      {active.map((id) => {
        const { tiers, color } = TRAITS[id];
        const next = tiers.find((tier) => counts[id] < tier.count) ?? tiers.at(-1)!;
        return (
          <li key={id} class={counts[id] >= tiers[0]!.count ? 'trait-on' : ''} style={{ '--trait': color }} title={TRAIT_TEXT[id].tiers.join('\n')}>
            <Icon name={TRAIT_ICON[id]} />{TRAIT_TEXT[id].name} <b>{counts[id]}/{next.count}</b>
          </li>
        );
      })}
    </ul>
  );
}

function UnitPanel() {
  const unit = hud.unit.value;
  if (!unit) return null;
  const text = MINION_TEXT[unit.minion];
  const { kind } = MINIONS[unit.minion].attack;
  // Priority only matters for attacks that choose one target.
  const choosesTarget = kind === 'projectile' || kind === 'strike' || kind === 'chain';
  const left = unit.x > 780 ? unit.x - 60 - 280 : unit.x + 60;
  const top = Math.min(Math.max(76, unit.y - 60), STAGE_H - 120 - 290);
  const nextPriority = PRIORITIES[(PRIORITIES.indexOf(unit.priority) + 1) % PRIORITIES.length]!;
  return (
    <aside class="unit-panel" style={{ left: `${left}px`, top: `${top}px` }} aria-label={text.name}>
      <header>
        <h2>{text.name}</h2>
        <Button kind="close" title={T.close} onClick={() => battleScene()?.selectUnit(null)} />
      </header>
      <div class="meter meter-hp"><i style={{ transform: `scaleX(${unit.hp / unit.maxHp})` }} /></div>
      <dl>
        <dt>{T.hp}</dt><dd>{unit.hp}/{unit.maxHp}</dd>
        <dt>{kind === 'heal' ? T.healing : kind === 'mana' ? T.manaOut : T.power}</dt>
        <dd>{unit.power}{unit.bonusPercent > 0 && kind !== 'mana' && <em> (+{unit.bonusPercent}%)</em>}</dd>
      </dl>
      <p>{text.ability}</p>
      {choosesTarget && (
        <button
          type="button"
          class="priority"
          onClick={() => {
            playSfx('tap');
            battle()?.setPriority(unit.id, nextPriority);
          }}
        >
          <Icon name="target" />{T.priority}: <b>{PRIORITY_TEXT[unit.priority]}</b>
        </button>
      )}
      <Button kind="quiet" sound={null} onClick={() => battle()?.recall(unit.id)}>{`${T.recall} · +${unit.refund}`}</Button>
    </aside>
  );
}

/** Scouting report, so counters can be placed before the wave lands. */
function NextFoes() {
  const foes = hud.nextFoes.value;
  if (!foes.length || tutorialOpen.value) return null;
  return (
    <div class="next-foes">
      <span>{T.nextFoes}</span>
      <ul>
        {foes.map((foe) => (
          <li key={foeKey(foe)} title={ENEMY_TEXT[foe.enemy].name}><FoeIcon foe={foe} size={26} /></li>
        ))}
        {hud.nextMutants.value.map(({ id, count }) => (
          <li key={id} title={`${MUTATION_TEXT[id].name}: ${MUTATION_TEXT[id].effect}`}><MutationChip id={id} count={count} /></li>
        ))}
      </ul>
    </div>
  );
}

function EnemyPanel() {
  const target = hud.enemy.value;
  if (!target) return null;
  const { name, ability } = ENEMY_TEXT[target.enemy];
  const { ward } = target;
  // While a shield is up, only its element decides what gets through.
  const table = affinityOf(ENEMIES[target.enemy], target.element);
  const through = (id: (typeof ELEMENT_ORDER)[number]) => (ward ? WARD_DAMAGE[matchup(id, ward)] : table[id]);
  const weak = ELEMENT_ORDER.filter((id) => isWeak(through(id)));
  const strong = ELEMENT_ORDER.filter((id) => (ward ? id === ward : isResisted(through(id))));
  const perk = target.infused && target.element ? target.element : null;
  return (
    <aside class="unit-panel enemy-panel" aria-label={name}>
      <header>
        <h2>{name}</h2>
        <Button kind="close" title={T.close} onClick={() => battleScene()?.selectUnit(null)} />
      </header>
      {target.element ? <ElementTag id={target.element} /> : <span class="hint">{T.noElement}</span>}
      <div class="meter meter-hp meter-foe"><i style={{ transform: `scaleX(${target.hp / target.maxHp})` }} /></div>
      <dl>
        <dt>{T.hp}</dt><dd>{target.hp}/{target.maxHp}</dd>
        {ward && <><dt>{T.ward}</dt><dd>{target.wardHp}</dd></>}
      </dl>
      <p class="affinity">{T.weakTo}: {weak.length ? weak.map((id) => <ElementTag key={id} id={id} compact />) : T.none}</p>
      <p class="affinity">{T.resists}: {strong.length ? strong.map((id) => <ElementTag key={id} id={id} compact />) : T.none}</p>
      <p>{perk ? INFUSION_TEXT[perk] : ability}</p>
      {target.mutation && (
        <p class="mutation-note">
          <MutationChip id={target.mutation} />
          <span><b>{MUTATION_TEXT[target.mutation].name}:</b> {MUTATION_TEXT[target.mutation].effect}</span>
        </p>
      )}
    </aside>
  );
}

function PauseMenu({ levelId }: { levelId: string }) {
  return (
    <Modal label={T.paused} onClose={() => setPaused(false)} class="pause">
      <h2>{T.paused}</h2>
      {hud.missions.value.length > 0 && (
        <ul class="missions" aria-label={T.missions}>
          {hud.missions.value.map(({ mission, value, met, claimed }) => (
            // A limit is only met once the battle is won, so it never shows a tick here.
            <Mission
              key={mission.kind} mission={mission} done={claimed || (met && !isLimit(mission) && mission.kind !== 'barrier')}
              note={claimed ? undefined : mission.kind === 'barrier' ? `${value}%` : `${value}/${mission.count}`}
            />
          ))}
        </ul>
      )}
      <Button kind="primary" icon="play" onClick={() => setPaused(false)}>{T.resume}</Button>
      <Button icon="retry" onClick={() => startBattle(levelId)}>{T.retry}</Button>
      <Button icon="cog" onClick={() => (settingsOpen.value = true)}>{T.settings}</Button>
      <Button icon="exit" onClick={() => openMenu('map')}>{T.leave}</Button>
      <p class="hint">{T.leaveHint}</p>
    </Modal>
  );
}

export function BattleHud() {
  const current = screen.value;
  if (current.name !== 'battle') return null;
  const aiming = hud.selectedCard.value ? T.chooseTile : hud.selectedSpell.value ? T.chooseSpellTile : null;
  return (
    <div class="battle">
      <TopBar />
      <Traits />
      <NextFoes />
      <UnitPanel />
      <EnemyPanel />
      <Tutorial levelId={current.levelId} />
      {aiming && <p class="aiming">{aiming}</p>}
      <div class="tray">
        <div class="mana" role="status" aria-label={`${T.mana}: ${hud.mana.value}`}>
          <Icon name="swirl" />
          <b>{hud.mana.value}</b>
          <span aria-hidden="true">{T.manaPulse(hud.manaPulse.value, hud.manaCountdown.value)}</span>
        </div>
        <div class="cards">{loadout.value.map((id, i) => <Card key={id} id={id} index={i} />)}</div>
        {spells.value.length > 0 && (
          <div class="spells">{spells.value.map((id, i) => <SpellButton key={id} id={id} hotkey={'QWE'[i]!} />)}</div>
        )}
      </div>
      {hud.paused.value && <PauseMenu levelId={current.levelId} />}
    </div>
  );
}
