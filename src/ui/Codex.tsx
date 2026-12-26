import { signal } from '@preact/signals';
import type { JSX } from 'preact';
import type { ElementId, EnemyId, MinionId } from '../core/types';
import { ELEMENTS, REACTIONS, TRAITS } from '../data/elements';
import { ENEMIES, ENEMY_ORDER } from '../data/enemies';
import { MINION_ORDER, MINIONS } from '../data/minions';
import { SPELL_ORDER, SPELLS } from '../data/spells';
import { openMenu } from '../game';
import {
  CAT, ELEMENT_TEXT, ENEMY_TEXT, HERO, MINION_TEXT, REACTION_TEXT, ROLE_TEXT, SPELL_TEXT, TRAIT_TEXT,
} from '../i18n/content';
import { CHARACTER_LORE, ENEMY_LORE, MINION_STORY, type CharacterId } from '../i18n/lore';
import { T } from '../i18n/ui';
import { bondLevel } from '../state/bond';
import { minions, save } from '../state/store';
import { playSfx } from '../audio/sfx';
import { ElementTag, EnemyIcon, MinionIcon, Page, SpellArt } from './common';
import { ELEMENT_ICON, Icon, ROLE_ICON, TRAIT_ICON } from './icons';

type Tab = 'characters' | 'minions' | 'enemies' | 'reactions' | 'synergies' | 'spells';
const TABS: Tab[] = ['characters', 'minions', 'enemies', 'reactions', 'synergies', 'spells'];

const tab = signal<Tab>('minions');
const minionId = signal<MinionId>('kitsune');
const enemyId = signal<EnemyId>('slime');
const characterId = signal<CharacterId>('hero');

const CHARACTER_NAME: Record<CharacterId, string> = { hero: HERO, cat: CAT };

export function openCharacterLore(): void {
  tab.value = 'characters';
  openMenu('codex');
}

function Characters() {
  const id = characterId.value;
  const lore = CHARACTER_LORE[id];
  return (
    <div class="entry-layout">
      <ul class="cast">
        {(Object.keys(CHARACTER_LORE) as CharacterId[]).map((other) => (
          <li key={other}>
            <button type="button" aria-pressed={other === id} onClick={() => (characterId.value = other)}>
              <span class={`face face-${other}`} aria-hidden="true" />
              <b>{CHARACTER_NAME[other]}</b>
            </button>
          </li>
        ))}
      </ul>
      <article key={id} class="entry">
        <div class={`portrait portrait-${id}`} />
        <div>
          <h2>{CHARACTER_NAME[id]}</h2>
          <p class="epithet">{lore.title}</p>
          <dl class="facts">
            {lore.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
          {lore.chapters.map((chapter) => (bondLevel.value >= chapter.bond ? (
            <section key={chapter.title} class="chapter"><h3>{chapter.title}</h3><p>{chapter.text}</p></section>
          ) : (
            <p key={chapter.title} class="chapter chapter-locked"><Icon name="padlock" />{T.needBond(chapter.bond)}</p>
          )))}
        </div>
      </article>
    </div>
  );
}

function Minions() {
  const id = minionId.value;
  const def = MINIONS[id];
  const text = MINION_TEXT[id];
  const { attack } = def;
  return (
    <div class="entry-layout">
      <ul class="entry-list">
        {MINION_ORDER.map((other) => (
          <li key={other}>
            <button type="button" class={`pick ${other === id ? 'pick-on' : ''}`} aria-pressed={other === id} aria-label={MINION_TEXT[other].name} onClick={() => (minionId.value = other)}>
              <MinionIcon id={other} size={40} dim={!minions.value.includes(other)} />
            </button>
          </li>
        ))}
      </ul>
      <article key={id} class="entry">
        <div class="portrait" style={{ '--element': ELEMENTS[def.element].css }}><MinionIcon id={id} size={170} /></div>
        <div>
          <h2>{text.name}</h2>
          <p class="epithet">{text.title}{!minions.value.includes(id) && <em> ({T.locked.toLocaleLowerCase('vi')})</em>}</p>
          <p class="tags">
            <ElementTag id={def.element} />
            <span class="role"><Icon name={ROLE_ICON[def.role]} />{ROLE_TEXT[def.role]}</span>
            {def.traits.map((trait) => <span key={trait} class="role"><Icon name={TRAIT_ICON[trait]} />{TRAIT_TEXT[trait].name}</span>)}
          </p>
          <p>{text.ability}</p>
          <p class="mastery"><b>{T.star3}</b> {text.mastery}</p>
          <dl class="stats">
            <div><dt>{T.cost}</dt><dd>{def.cost}</dd></div>
            <div><dt>{T.rest}</dt><dd>{T.seconds(def.cooldown)}</dd></div>
            <div><dt>{T.hp}</dt><dd>{def.hp}</dd></div>
            <div><dt>{attack.kind === 'heal' ? T.healing : attack.kind === 'mana' ? T.manaOut : T.power}</dt><dd>{attack.power}</dd></div>
            <div><dt>{T.interval}</dt><dd>{T.seconds(attack.interval)}</dd></div>
            {attack.kind !== 'mana' && <div><dt>{T.range}</dt><dd>{attack.lanes === 'any' ? T.rangeAny : T.tiles(attack.range)}</dd></div>}
          </dl>
          <p class="lore">{text.lore}</p>
          {minions.value.includes(id) && <p class="lore">{MINION_STORY[id]}</p>}
        </div>
      </article>
    </div>
  );
}

function Enemies() {
  const id = enemyId.value;
  const def = ENEMIES[id];
  const seen = (other: EnemyId) => save.value.seenEnemies.includes(other);
  const listed = (test: (multiplier: number) => boolean) =>
    (Object.entries(def.resist) as [ElementId, number][]).filter(([, m]) => test(m)).map(([element]) => element);
  const weak = listed((m) => m > 1.05);
  const strong = listed((m) => m < 0.95);
  return (
    <div class="entry-layout">
      <ul class="entry-list">
        {ENEMY_ORDER.map((other) => (
          <li key={other}>
            <button type="button" class={`pick ${other === id ? 'pick-on' : ''}`} aria-pressed={other === id} aria-label={seen(other) ? ENEMY_TEXT[other].name : T.unseen} onClick={() => (enemyId.value = other)}>
              <EnemyIcon id={other} size={40} dim={!seen(other)} />
            </button>
          </li>
        ))}
      </ul>
      <article key={id} class="entry">
        <div class="portrait portrait-enemy"><EnemyIcon id={id} size={170} dim={!seen(id)} /></div>
        {seen(id) ? (
          <div>
            <h2>{ENEMY_TEXT[id].name}</h2>
            <p class="tags">
              {def.boss && <span class="role"><Icon name="skull" />{T.boss}</span>}
              {def.flying && <span class="role"><Icon name="wing" />{T.flying}</span>}
            </p>
            <p>{ENEMY_TEXT[id].ability}</p>
            <dl class="stats">
              <div><dt>{T.hp}</dt><dd>{def.hp}</dd></div>
              <div><dt>{T.power}</dt><dd>{def.damage || T.none}</dd></div>
              <div><dt>{T.barrier}</dt><dd>-{def.breach}</dd></div>
            </dl>
            <p class="affinity">{T.weakTo}: {weak.length ? weak.map((e) => <ElementTag key={e} id={e} />) : T.none}</p>
            <p class="affinity">{T.resists}: {strong.length ? strong.map((e) => <ElementTag key={e} id={e} />) : T.none}</p>
            <p class="lore">{ENEMY_LORE[id]}</p>
          </div>
        ) : (
          <div><h2>{T.unseen}</h2></div>
        )}
      </article>
    </div>
  );
}

const Reactions = () => (
  <div class="scroll">
    <p class="intro">{T.reactionsIntro}</p>
    <ul class="reactions">
      {REACTIONS.map(({ id, pair }) => (
        <li key={id}>
          <span class="pair">
            {pair.map((element) => (
              <span key={element} style={{ '--element': ELEMENTS[element].css }}><Icon name={ELEMENT_ICON[element]} label={ELEMENT_TEXT[element]} /></span>
            ))}
          </span>
          <div><h3>{REACTION_TEXT[id].name}</h3><p>{REACTION_TEXT[id].effect}</p></div>
        </li>
      ))}
    </ul>
  </div>
);

const Synergies = () => (
  <div class="scroll">
    <p class="intro">{T.traitsIntro}</p>
    <ul class="synergies">
      {(Object.keys(TRAITS) as (keyof typeof TRAITS)[]).map((id) => (
        <li key={id}>
          <h3><Icon name={TRAIT_ICON[id]} />{TRAIT_TEXT[id].name}</h3>
          <p class="members">
            {MINION_ORDER.filter((m) => MINIONS[m].traits.includes(id)).map((m) => <MinionIcon key={m} id={m} size={40} dim={!minions.value.includes(m)} />)}
          </p>
          {TRAIT_TEXT[id].tiers.map((tier) => <p key={tier}>{tier}</p>)}
        </li>
      ))}
      <li>
        <h3><Icon name="aura" />{T.resonance}</h3>
        <p>{T.resonanceEffect}</p>
      </li>
    </ul>
  </div>
);

const Spells = () => (
  <div class="scroll">
    <ul class="reactions">
      {SPELL_ORDER.map((id) => (
        <li key={id}>
          <SpellArt id={id} />
          <div>
            <h3>{SPELL_TEXT[id].name}</h3>
            <p>{SPELL_TEXT[id].effect}</p>
            <p class="hint">{T.mana}: {SPELLS[id].cost}. {T.rest}: {T.seconds(SPELLS[id].cooldown)}.</p>
          </div>
        </li>
      ))}
    </ul>
  </div>
);

const VIEWS: Record<Tab, () => JSX.Element> = {
  characters: Characters, minions: Minions, enemies: Enemies, reactions: Reactions, synergies: Synergies, spells: Spells,
};

export function Codex() {
  const View = VIEWS[tab.value];
  return (
    <Page title={T.codex} onBack={() => openMenu('title')} class="codex" scenery="ancientTree">
      <nav class="tabs">
        {TABS.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab.value === id}
            onClick={() => {
              playSfx('tap');
              tab.value = id;
            }}
          >
            {T[id]}
          </button>
        ))}
      </nav>
      <section class="sheet"><View /></section>
    </Page>
  );
}
