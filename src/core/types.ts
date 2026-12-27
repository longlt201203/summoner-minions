import type { SceneryId } from '../data/scenery';

export type ElementId = 'fire' | 'frost' | 'nature' | 'storm' | 'light' | 'shadow';

export type RoleId = 'melee' | 'ranged' | 'tank' | 'healer' | 'mana' | 'elemental' | 'control' | 'support' | 'assassin';

export type TraitId = 'dragon' | 'spirit' | 'guardian';

export type MinionId =
  | 'wisp' | 'goblin' | 'kitsune' | 'golem' | 'unicorn' | 'phoenix' | 'wyrm'
  | 'ember' | 'frost' | 'thorn' | 'storm' | 'umbra' | 'aurum';

export type EnemyId =
  | 'slime' | 'leafSlime' | 'mushroom' | 'bat' | 'spider' | 'hellhound' | 'owlbear' | 'basilisk' | 'griffin'
  | 'jellyAether' | 'jellyEmber' | 'jellyToxic' | 'jellySeal'
  | 'bossOwlbear' | 'bossBasilisk' | 'bossVoid' | 'bossHellhound' | 'bossGriffin' | 'bossPrism';

export type SpellId = 'meteor' | 'blessing' | 'blizzard';

export type TalentId = 'startMana' | 'manaRegen' | 'barrier' | 'spellPower' | 'affinity';

/** Special powers carried by a few random enemies. */
export type MutationId = 'swift' | 'steadfast' | 'vampiric' | 'volatile' | 'evasive' | 'commander' | 'undying';

export type StatusId = 'burn' | 'poison' | 'chill' | 'freeze' | 'stun' | 'root' | 'sunder' | 'weaken';

export type ReactionId =
  | 'melt' | 'blaze' | 'superconduct' | 'overload' | 'conduct' | 'eclipse' | 'rimeroot' | 'refraction';

export type TargetPriority = 'first' | 'strongest' | 'weakest' | 'counter';

export interface StatusApplication {
  id: StatusId;
  /** Seconds. */
  duration: number;
  /** burn/poison: damage per second. chill/weaken: slow fraction. sunder: extra damage fraction. */
  power?: number;
}

export type AttackKind = 'melee' | 'projectile' | 'breath' | 'chain' | 'strike' | 'wave' | 'heal' | 'mana';

/** Which rows an attack may pick targets from, relative to the attacker. */
export type LaneReach = 'row' | 'near' | 'any';

export interface AttackDef {
  kind: AttackKind;
  element: ElementId;
  /** Damage, healing, or mana produced, depending on `kind`. */
  power: number;
  /** Seconds between attacks. */
  interval: number;
  /** Seconds between the animation starting and the effect landing. */
  windup: number;
  /** Tiles. */
  range: number;
  lanes: LaneReach;
  hitsAir: boolean;
  /** Radius in tiles of damage around the main target. */
  splash?: number;
  jumps?: number;
  /** Tiles pushed back. */
  knockback?: number;
  /** Tiles per second. */
  projectileSpeed?: number;
  /** Lobbed projectiles travel in an arc. */
  arc?: boolean;
  /** Extra damage multiplier against targets under 35% health. */
  execute?: number;
  status?: StatusApplication[];
}

export interface VisualDef {
  sprite: string;
  scale: number;
  /** Pixels the body floats above its ground shadow. */
  hover?: number;
  tint?: number;
}

export interface MinionDef {
  id: MinionId;
  role: RoleId;
  element: ElementId;
  traits: TraitId[];
  cost: number;
  /** Seconds before the same card can be summoned again. */
  cooldown: number;
  hp: number;
  /** Fraction of incoming damage ignored. */
  armor: number;
  attack: AttackDef;
  /** Bonus damage fraction granted to units in the eight surrounding tiles. */
  aura?: number;
  /** Fraction of damage taken returned to the attacker. */
  thorns?: number;
  /** Revives once with this fraction of health, scorching nearby enemies. */
  rebirth?: number;
  visual: VisualDef;
}

export interface EnemyDef {
  id: EnemyId;
  hp: number;
  armor: number;
  /** Tiles per second. */
  speed: number;
  damage: number;
  attackInterval: number;
  attackWindup: number;
  /** Tiles; anything above 1 makes it a ranged attacker. */
  range: number;
  /** Barrier points lost when it gets through. */
  breach: number;
  /** Mana granted on defeat. */
  bounty: number;
  /** Cost in the endless-mode wave budget. */
  threat: number;
  boss?: boolean;
  flying?: boolean;
  /** 0 = always pushed, 1 = immovable. Also shortens crowd control. */
  weight: number;
  /** Natural element; without one the counter wheel does not apply. An infusion replaces it. */
  element?: ElementId;
  /** Species quirks: damage multipliers that override the counter wheel. Lost while infused. */
  resist: Partial<Record<ElementId, number>>;
  /** Elemental shield it arrives with, as a fraction of max health. Needs an element. */
  ward?: number;
  /** Shields unprotected allies nearby with its own element. */
  bestow?: { interval: number; radius: number; share: number };
  /** Cycles through these elements, raising a fresh shield each time. */
  attune?: { interval: number; elements: ElementId[]; ward: number };
  onHit?: StatusApplication & { everyNth: number };
  /** Moves faster until first blocked. */
  charge?: number;
  enrage?: { below: number; haste: number };
  split?: { id: EnemyId; count: number };
  spores?: { radius: number; status: StatusApplication };
  mend?: { interval: number; radius: number; amount: number };
  summon?: { id: EnemyId; count: number; interval: number };
  shockwave?: { interval: number; radius: number; damage: number; status?: StatusApplication };
  visual: VisualDef;
}

export interface SpawnGroup {
  enemy: EnemyId;
  count: number;
  /** Seconds between spawns. */
  interval: number;
  /** Seconds after the wave starts. */
  delay: number;
  /** Restricts spawning to these rows. */
  rows?: number[];
  /** Infuses the whole group: replaces its natural element and adds that element's perk. */
  element?: ElementId;
}

export type MissionKind = 'reactions' | 'counterKills' | 'wards' | 'spells' | 'losses' | 'kinds' | 'barrier';

/** Optional goal on a level, paid once. `count` is a target or a limit depending on the kind. */
export interface MissionDef {
  kind: MissionKind;
  count: number;
}

export interface WaveDef {
  groups: SpawnGroup[];
}

/** One kind of enemy as a wave delivers it. */
export interface Foe {
  enemy: EnemyId;
  /** Natural or infused. */
  element: ElementId | null;
  infused: boolean;
}

export type BiomeId = 'meadow' | 'marsh' | 'abyss' | 'ember' | 'glacier' | 'sky';

export interface LevelDef {
  id: string;
  /** Region on the map; also picks the battlefield turf colors. */
  biome: BiomeId;
  scenery: SceneryId;
  /** Map position in percent. */
  map: { x: number; y: number };
  hpScale: number;
  startMana: number;
  waves: WaveDef[];
  missions: MissionDef[];
  endless?: boolean;
  unlocks?: MinionId;
  unlocksSpell?: SpellId;
  /** First-clear crystals on top of star rewards. */
  crystals: number;
}

export interface SpellDef {
  id: SpellId;
  cost: number;
  cooldown: number;
  targeted: boolean;
  /** Tiles. */
  radius?: number;
  power: number;
  element: ElementId;
}
