import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { playSfx, type SoundName } from '../audio/sfx';
import { hexCss } from '../core/constants';
import type { ElementId, EnemyId, Foe, MinionId, MissionDef, MutationId, SpellId } from '../core/types';
import { ELEMENTS } from '../data/elements';
import { ENEMIES } from '../data/enemies';
import { MINIONS } from '../data/minions';
import { MUTATIONS } from '../data/mutations';
import { sceneryUrl, type SceneryId } from '../data/scenery';
import { spriteDef } from '../data/sprites';
import { ELEMENT_TEXT, MISSION_TEXT, MUTATION_TEXT, SPEAKER_TEXT } from '../i18n/content';
import type { Speaker } from '../i18n/dialogues';
import { T } from '../i18n/ui';
import { save } from '../state/store';
import { ELEMENT_ICON, Icon, MUTATION_ICON, SPELL_ICON, type IconName } from './icons';

export function Button({
  children, onClick, icon, art, kind = 'plain', disabled, sound = 'tap', class: className = '', title,
}: {
  children?: ComponentChildren;
  onClick: () => void;
  icon?: IconName;
  /** Painted icon; takes the place of `icon`. */
  art?: ArtName;
  /** `primary`/`plain` use the ornate kit frame; `small`/`accent` are its compact counterparts for tight rows. */
  kind?: 'primary' | 'plain' | 'small' | 'accent' | 'quiet' | 'round' | 'close';
  disabled?: boolean;
  sound?: SoundName | null;
  class?: string;
  /** Accessible name for icon-only buttons. */
  title?: string;
}) {
  return (
    <button
      type="button"
      class={`btn btn-${kind} ${className}`}
      disabled={disabled}
      title={title}
      aria-label={title}
      onClick={() => {
        if (sound) playSfx(sound);
        onClick();
      }}
    >
      {art ? <Art name={art} /> : icon && <Icon name={icon} />}
      {children !== undefined && <span>{children}</span>}
    </button>
  );
}

export type ArtName = 'fireball' | 'heal' | 'haste' | 'sword' | 'quest_available';

/** Full-color icon from the Golden Kingdom kit. Always decorative. */
export const Art = ({ name, class: className = '' }: { name: ArtName; class?: string }) => (
  <img class={`art ${className}`} src={`${import.meta.env.BASE_URL}gui/${name}.png`} alt="" draggable={false} />
);

const SPELL_ART: Partial<Record<SpellId, ArtName>> = { meteor: 'fireball', blessing: 'heal' };

/** Spell tile. The kit has no ice art, so that spell gets a drawn tile in the same style. */
export function SpellArt({ id }: { id: SpellId }) {
  const art = SPELL_ART[id];
  return art ? <Art name={art} class="spell-art" /> : <span class="spell-art spell-art-drawn"><Icon name={SPELL_ICON[id]} /></span>;
}

/** Crops one creature frame out of its sprite sheet to its opaque bounds. */
export function SpriteIcon({ sprite, size, face, dim }: { sprite: string; size: number; face: 'left' | 'right'; dim?: boolean }) {
  const def = spriteDef(sprite);
  const anim = Object.values(def.anims)[0]!;
  const columns = Math.floor(def.sheet.w / def.frameWidth);
  const { bounds } = def;
  const k = Math.min(size / bounds.w, size / bounds.h);
  const x = (anim.start % columns) * def.frameWidth + bounds.x;
  const y = Math.floor(anim.start / columns) * def.frameHeight + bounds.y;
  return (
    <span class={`sprite ${dim ? 'sprite-dim' : ''}`} style={{ width: `${size}px`, height: `${size}px` }} aria-hidden>
      <span
        style={{
          width: `${bounds.w * k}px`,
          height: `${bounds.h * k}px`,
          backgroundImage: `url("${import.meta.env.BASE_URL}${anim.file}")`,
          backgroundSize: `${def.sheet.w * k}px ${def.sheet.h * k}px`,
          backgroundPosition: `${-x * k}px ${-y * k}px`,
          imageRendering: def.smooth ? 'auto' : 'pixelated',
          transform: def.facing === face ? undefined : 'scaleX(-1)',
        }}
      />
    </span>
  );
}

export const MinionIcon = ({ id, size, dim }: { id: MinionId; size: number; dim?: boolean }) => (
  <SpriteIcon sprite={MINIONS[id].visual.sprite} size={size} face="right" dim={dim} />
);
export const EnemyIcon = ({ id, size, dim }: { id: EnemyId; size: number; dim?: boolean }) => (
  <SpriteIcon sprite={ENEMIES[id].visual.sprite} size={size} face="left" dim={dim} />
);

export const ElementTag = ({ id, compact }: { id: ElementId; compact?: boolean }) => (
  <span class="element" style={{ '--element': ELEMENTS[id].css }}>
    <Icon name={ELEMENT_ICON[id]} label={compact ? ELEMENT_TEXT[id] : undefined} />
    {!compact && ELEMENT_TEXT[id]}
  </span>
);

/** Round glyph of an enemy mutation, optionally with how many carry it. */
export const MutationChip = ({ id, count = 1 }: { id: MutationId; count?: number }) => (
  <span class="mutation" style={{ '--mutation': hexCss(MUTATIONS[id].color) }}>
    <Icon name={MUTATION_ICON[id]} label={MUTATION_TEXT[id].name} />
    {count > 1 && <b>×{count}</b>}
  </span>
);

/** Enemy portrait with the element it arrives with; infused ones get a colored halo. */
export const FoeIcon = ({ foe, size }: { foe: Foe; size: number }) => (
  <span class={`foe ${foe.infused ? 'foe-infused' : ''}`} style={foe.element ? { '--element': ELEMENTS[foe.element].css } : undefined}>
    <EnemyIcon id={foe.enemy} size={size} />
    {foe.element && <ElementTag id={foe.element} compact />}
  </span>
);

/** Round face of a story character. Bống has no painting, so her creature sprite stands in. */
export const Face = ({ id }: { id: Speaker }) =>
  id === 'bong'
    ? <span class="face face-bong" aria-hidden="true"><EnemyIcon id="bossVoid" size={42} /></span>
    : <span class={`face face-${id}`} aria-hidden="true" />;

/** Name line above spoken text. The witch needs no face there: her portrait is already on screen. */
export const SpeakerName = ({ id }: { id: Speaker }) => (
  <span class="speaker">{id !== 'hero' && <Face id={id} />}{SPEAKER_TEXT[id]}</span>
);

export const Mission = ({ mission, done, note }: { mission: MissionDef; done: boolean; note?: string }) => (
  <li class={done ? 'mission-done' : ''}>
    <Icon name={done ? 'check' : 'scroll'} label={done ? T.missionDone : T.missionOpen} />
    <span>{MISSION_TEXT[mission.kind](mission.count)}</span>
    {note && <b>{note}</b>}
  </li>
);

export const Stars = ({ count, max = 3 }: { count: number; max?: number }) => (
  <span class="stars" role="img" aria-label={`${count}/${max} sao`}>
    {Array.from({ length: max }, (_, i) => <Icon key={i} name="star" class={i < count ? 'on' : ''} />)}
  </span>
);

export const Crystals = ({ amount }: { amount: number }) => (
  <span class="crystals"><Icon name="crystal" label={T.crystals} />{amount.toLocaleString('vi-VN')}</span>
);

/** Page chrome shared by the map, tower, codex and preparation screens. */
export function Page({ title, onBack, children, scenery, bright, class: className = '' }: {
  /** Painting behind the page; without one the living title scene shows through. */
  scenery?: SceneryId;
  /** Shows the painting undimmed. */
  bright?: boolean;
  title: string; onBack: () => void; children: ComponentChildren; class?: string;
}) {
  return (
    <main
      class={`page ${className}`}
      style={scenery ? { backgroundImage: `${bright ? '' : 'linear-gradient(#0d123f70, #0d123fa6), '}url("${sceneryUrl(scenery)}")` } : undefined}
    >
      <header class="page-head">
        <Button kind="round" icon="back" title={T.back} onClick={onBack} />
        <h1>{title}</h1>
        <Crystals amount={save.value.crystals} />
      </header>
      {children}
    </main>
  );
}

/** Focus-trapping modal built on the native dialog element. */
export function Modal({ label, onClose, children, class: className = '' }: {
  label: string; onClose?: () => void; children: ComponentChildren; class?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      class={`modal ${className}`}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose?.();
      }}
      // Browsers force-close on a second Escape; mandatory modals must come back.
      onClose={() => (onClose ? onClose() : ref.current?.showModal())}
    >
      {children}
    </dialog>
  );
}
