import anvil from '~icons/game-icons/anvil';
import aura from '~icons/game-icons/aura';
import back from '~icons/game-icons/return-arrow';
import book from '~icons/game-icons/spell-book';
import broadsword from '~icons/game-icons/broadsword';
import cancel from '~icons/game-icons/cancel';
import castle from '~icons/game-icons/tower-flag';
import check from '~icons/game-icons/check-mark';
import checkedShield from '~icons/game-icons/checked-shield';
import cog from '~icons/game-icons/cog';
import crossedSwords from '~icons/game-icons/crossed-swords';
import crystal from '~icons/game-icons/crystal-shine';
import darkSquad from '~icons/game-icons/dark-squad';
import dragonHead from '~icons/game-icons/dragon-head';
import eclipse from '~icons/game-icons/evil-moon';
import exit from '~icons/game-icons/exit-door';
import fallingStar from '~icons/game-icons/meteor-impact';
import fastForward from '~icons/game-icons/fast-forward-button';
import fangs from '~icons/game-icons/fangs';
import flame from '~icons/game-icons/flame';
import bomb from '~icons/game-icons/unlit-bomb';
import heart from '~icons/game-icons/hearts';
import heartPlus from '~icons/game-icons/heart-plus';
import hornedHelm from '~icons/game-icons/horned-helm';
import healing from '~icons/game-icons/healing';
import hourglass from '~icons/game-icons/hourglass';
import infinity from '~icons/game-icons/infinity';
import leaf from '~icons/game-icons/oak-leaf';
import lightning from '~icons/game-icons/power-lightning';
import magicShield from '~icons/game-icons/magic-shield';
import map from '~icons/game-icons/treasure-map';
import moon from '~icons/game-icons/moon';
import padlock from '~icons/game-icons/padlock';
import pause from '~icons/game-icons/pause-button';
import play from '~icons/game-icons/play-button';
import retry from '~icons/game-icons/clockwise-rotation';
import shield from '~icons/game-icons/bordered-shield';
import skull from '~icons/game-icons/death-skull';
import snow from '~icons/game-icons/snowflake-2';
import scroll from '~icons/game-icons/scroll-unfurled';
import spectre from '~icons/game-icons/spectre';
import sprint from '~icons/game-icons/sprint';
import star from '~icons/game-icons/round-star';
import swirl from '~icons/game-icons/magic-swirl';
import sun from '~icons/game-icons/sun';
import talk from '~icons/game-icons/conversation';
import target from '~icons/game-icons/archery-target';
import trophy from '~icons/game-icons/laurels';
import upgrade from '~icons/game-icons/upgrade';
import wave from '~icons/game-icons/wave-crest';
import wing from '~icons/game-icons/feathered-wing';
import wolf from '~icons/game-icons/wolf-head';
import yinYang from '~icons/game-icons/yin-yang';
import type { ElementId, MutationId, RoleId, SpellId, TalentId, TraitId } from '../core/types';

const ICONS = {
  anvil, aura, back, bomb, book, broadsword, cancel, castle, check, checkedShield, cog, crossedSwords, crystal, darkSquad, dragonHead, eclipse, exit,
  fallingStar, fangs, fastForward, flame, healing, heart, heartPlus, hornedHelm, hourglass, infinity, leaf, lightning, magicShield, map, moon, padlock, pause, play,
  retry, scroll, shield, skull, snow, spectre, sprint, star, swirl, sun, talk, target, trophy, upgrade, wave, wing, wolf, yinYang,
};
export type IconName = keyof typeof ICONS;
/** Raw SVG markup, for the canvas painter. */
export const iconSvg = (name: IconName): string => ICONS[name];

export const ELEMENT_ICON: Record<ElementId, IconName> = {
  fire: 'flame', frost: 'snow', nature: 'leaf', storm: 'lightning', light: 'sun', shadow: 'eclipse',
};
export const MUTATION_ICON: Record<MutationId, IconName> = {
  swift: 'sprint', steadfast: 'anvil', vampiric: 'fangs', volatile: 'bomb', evasive: 'spectre', commander: 'hornedHelm',
  undying: 'heartPlus',
};
export const ROLE_ICON: Record<RoleId, IconName> = {
  melee: 'broadsword', ranged: 'target', tank: 'shield', healer: 'healing', mana: 'swirl', elemental: 'aura',
  control: 'wave', support: 'star', assassin: 'skull',
};
export const TRAIT_ICON: Record<TraitId, IconName> = { dragon: 'dragonHead', spirit: 'wolf', guardian: 'shield' };
export const SPELL_ICON: Record<SpellId, IconName> = { meteor: 'fallingStar', blessing: 'moon', blizzard: 'snow' };
export const TALENT_ICON: Record<TalentId, IconName> = {
  startMana: 'swirl', manaRegen: 'wave', barrier: 'magicShield', spellPower: 'star', affinity: 'yinYang',
};

/** Decorative by default; pass a label when the icon carries meaning on its own. */
export function Icon({ name, label, class: className = '' }: { name: IconName; label?: string; class?: string }) {
  return (
    <span
      class={`icon ${className}`}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      // Icons are bundled at build time from @iconify-json/game-icons.
      dangerouslySetInnerHTML={{ __html: ICONS[name] }}
    />
  );
}
