import { signal } from '@preact/signals';
import type { JSX } from 'preact';
import type { EnemyId, MinionId } from '../core/types';
import { ELEMENT_ORDER, ELEMENTS, OVERCOMES, REACTIONS, TRAITS } from '../data/elements';
import { affinityOf, ENEMIES, ENEMY_ORDER, isResisted, isWeak } from '../data/enemies';
import { actOf, ACTS, LEVELS } from '../data/levels';
import { MINION_ORDER, MINIONS } from '../data/minions';
import { MUTATION_ORDER } from '../data/mutations';
import { SPELL_ORDER, SPELLS } from '../data/spells';
import { openMenu, replayStory } from '../game';
import {
  ACT_TEXT, ELEMENT_TEXT, ENEMY_TEXT, INFUSION_TEXT, LEVEL_TEXT, MINION_TEXT, MUTATION_TEXT, REACTION_TEXT, ROLE_TEXT,
  SPEAKER_TEXT, SPELL_TEXT, TRAIT_TEXT,
} from '../i18n/content';
import { INTRO, OUTRO } from '../i18n/dialogues';
import { CHARACTER_LORE, ENEMY_LORE, MINION_STORY, type CharacterId } from '../i18n/lore';
import { T } from '../i18n/ui';
import { bondLevel } from '../state/bond';
import { minions, save } from '../state/store';
import { playSfx } from '../audio/sfx';
import { Button, ElementTag, EnemyIcon, Face, MinionIcon, MutationChip, Page, SpellArt } from './common';
import { ELEMENT_ICON, Icon, ROLE_ICON, TRAIT_ICON } from './icons';

type Tab = 'characters' | 'journal' | 'minions' | 'enemies' | 'mutations' | 'elements' | 'reactions' | 'synergies' | 'spells';
const TABS: Tab[] = ['characters', 'journal', 'minions', 'enemies', 'mutations', 'elements', 'reactions', 'synergies', 'spells'];

const tab = signal<Tab>('minions');
const minionId = signal<MinionId>('kitsune');
const enemyId = signal<EnemyId>('slime');
const characterId = signal<CharacterId>('hero');


export function openCharacterLore(): void {
  tab.value = 'characters';
  openMenu('codex');
}

function Characters() {
  // Characters met later in the story stay hidden until then.
  const met = (Object.keys(CHARACTER_LORE) as CharacterId[]).filter((other) => {
    const { after } = CHARACTER_LORE[other];
    return !after || (save.value.stars[after] ?? 0) > 0;
  });
  const id = met.includes(characterId.value) ? characterId.value : 'hero';
  const lore = CHARACTER_LORE[id];
  return (
    <div class="entry-layout">
      <ul class="cast">
        {met.map((other) => (
          <li key={other}>
            <button type="button" aria-pressed={other === id} onClick={() => (characterId.value = other)}>
              <Face id={other} />
              <b>{SPEAKER_TEXT[other]}</b>
            </button>
          </li>
        ))}
      </ul>
      <article key={id} class="entry">
        <div class={`portrait portrait-${id}`}>{id === 'bong' && <EnemyIcon id="bossVoid" size={130} />}</div>
        <div>
          <h2>{SPEAKER_TEXT[id]}</h2>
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
          <dl class="stats">
            <div><dt>{T.cost}</dt><dd>{def.cost}</dd></div>
            <div><dt>{T.rest}</dt><dd>{T.seconds(def.cooldown)}</dd></div>
            <div><dt>{T.hp}</dt><dd>{def.hp}</dd></div>
            <div><dt>{attack.kind === 'mana' ? T.manaOut : T.power}</dt><dd>{attack.power}</dd></div>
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
  const affinity = affinityOf(def);
  const weak = ELEMENT_ORDER.filter((element) => isWeak(affinity[element]));
  const strong = ELEMENT_ORDER.filter((element) => isResisted(affinity[element]));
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
              {def.element ? <ElementTag id={def.element} /> : <span class="role">{T.noElement}</span>}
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

/** Story scenes already seen or belonging to a cleared level, in campaign order. */
function Journal() {
  const scenes = LEVELS.map((level) => ({
    level,
    parts: ([['intro', INTRO, T.sceneBefore], ['outro', OUTRO, T.sceneAfter]] as const).flatMap(([key, source, label]) => {
      const lines = source[level.id];
      const known = (save.value.stars[level.id] ?? 0) > 0 || save.value.seenDialogues.includes(`${key}:${level.id}`);
      return lines && known ? [{ key, lines, label }] : [];
    }),
  })).filter(({ parts }) => parts.length);
  if (!scenes.length) return <p class="intro">{T.journalEmpty}</p>;
  return (
    <div class="scroll">
      <p class="intro">{T.journalIntro}</p>
      {ACTS.map((act, index) => {
        const told = scenes.filter(({ level }) => actOf(level) === index);
        return told.length > 0 && (
          <section key={act.id} class="journal">
            <h2>{ACT_TEXT[act.id]}</h2>
            <ul class="reactions">
              {told.map(({ level, parts }) => (
                <li key={level.id}>
                  <div><h3>{LEVEL_TEXT[level.id]!.name}</h3></div>
                  {parts.map(({ key, lines, label }) => (
                    <Button key={key} kind="small" icon="talk" onClick={() => replayStory(lines)}>{label}</Button>
                  ))}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

const Elements = () => (
  <div class="scroll">
    <p class="intro">{T.elementsIntro}</p>
    <ul class="reactions">
      {ELEMENT_ORDER.map((id) => (
        <li key={id}>
          <span class="pair pair-beats">
            {[id, ...OVERCOMES[id]].map((element) => (
              <span key={element} style={{ '--element': ELEMENTS[element].css }}><Icon name={ELEMENT_ICON[element]} /></span>
            ))}
          </span>
          <div>
            <h3>{T.overcomes(ELEMENT_TEXT[id], OVERCOMES[id].map((other) => ELEMENT_TEXT[other]).join(' và '))}</h3>
            {INFUSION_TEXT[id] && <p><b>{T.infused(ELEMENT_TEXT[id])}</b> {INFUSION_TEXT[id]}</p>}
          </div>
        </li>
      ))}
    </ul>
    <p class="intro wards">{T.wardsIntro}</p>
  </div>
);

const Mutations = () => (
  <div class="scroll">
    <p class="intro">{T.mutationsIntro}</p>
    <ul class="reactions">
      {MUTATION_ORDER.map((id) => (
        <li key={id}>
          <MutationChip id={id} />
          <div><h3>{MUTATION_TEXT[id].name}</h3><p>{MUTATION_TEXT[id].effect}</p></div>
        </li>
      ))}
    </ul>
  </div>
);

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
  characters: Characters, journal: Journal, minions: Minions, enemies: Enemies, mutations: Mutations, elements: Elements,
  reactions: Reactions, synergies: Synergies, spells: Spells,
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
