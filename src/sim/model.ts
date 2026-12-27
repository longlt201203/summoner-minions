import type {
  AttackDef, ElementId, EnemyDef, EnemyId, MinionDef, MinionId, MutationId, ReactionId, SpellId, StatusApplication, StatusId, TargetPriority,
} from '../core/types';

export interface StatusState {
  time: number;
  power: number;
}

export type StatusMap = Map<StatusId, StatusState>;

export interface Unit {
  id: number;
  def: MinionDef;
  row: number;
  col: number;
  /** Center in tile space. */
  x: number;
  hp: number;
  maxHp: number;
  attack: AttackDef;
  priority: TargetPriority;
  cooldown: number;
  /** Seconds until the attack in progress lands; 0 when not attacking. */
  windup: number;
  statuses: StatusMap;
  /** Field bonuses, refreshed whenever the formation changes. */
  bonus: { power: number; haste: number; armor: number };
  reborn: boolean;
  /** Seconds left inside the rebirth egg (invulnerable, inactive). */
  egg: number;
  dead: boolean;
}

export interface Enemy {
  id: number;
  def: EnemyDef;
  row: number;
  x: number;
  hp: number;
  maxHp: number;
  cooldown: number;
  windup: number;
  targetId: number;
  hits: number;
  statuses: StatusMap;
  /** Current element: natural, infused, or the latest one a boss attuned to. */
  element: ElementId | null;
  /** True when the element was added by the wave rather than being its own. */
  infused: boolean;
  /** Damage multiplier per attacking element, kept in step with `element`. */
  affinity: Record<ElementId, number>;
  /** Elemental shield; absorbs everything until it breaks. */
  ward: { element: ElementId; hp: number; max: number } | null;
  armor: number;
  mutation: MutationId | null;
  /** Minion attacks aimed at it so far; counts toward the next dodge. */
  aimedAt: number;
  revived: boolean;
  mark: { element: ElementId; time: number } | null;
  reactionCooldown: number;
  /** Seconds until its own element can take part in a reaction again. */
  innateCooldown: number;
  controlImmunity: number;
  charging: boolean;
  enraged: boolean;
  moving: boolean;
  mendTimer: number;
  summonTimer: number;
  shockTimer: number;
  bestowTimer: number;
  attuneTimer: number;
  dead: boolean;
}

export interface Projectile {
  id: number;
  element: ElementId;
  hostile: boolean;
  arc: boolean;
  /** A homing shadow blade: it slashes on arrival instead of bursting. */
  blade: boolean;
  startX: number;
  startRow: number;
  x: number;
  row: number;
  targetX: number;
  targetRow: number;
  targetId: number;
  progress: number;
  duration: number;
  power: number;
  splash: number;
  execute: number;
  status: StatusApplication[];
}

/** `true` is spell damage that ignores elements and armor. */
export type HitTone = 'normal' | 'weak' | 'resist' | 'dot' | 'true';

export type SimEvents = {
  summon: { unit: Unit };
  unitAttack: { unit: Unit; windup: number };
  unitHit: { unit: Unit; amount: number; tone: HitTone };
  unitHeal: { unit: Unit; amount: number };
  unitDied: { unit: Unit; recalled: boolean };
  rebirth: { unit: Unit };
  enemySpawn: { enemy: Enemy };
  enemyAttack: { enemy: Enemy };
  enemyHit: { enemy: Enemy; amount: number; element: ElementId | null; tone: HitTone };
  enemyHeal: { enemy: Enemy; amount: number };
  enemyDied: { enemy: Enemy };
  enraged: { enemy: Enemy };
  dodged: { enemy: Enemy };
  revived: { enemy: Enemy };
  wardRaised: { enemy: Enemy };
  wardBroken: { enemy: Enemy; element: ElementId };
  attuned: { enemy: Enemy; element: ElementId };
  breach: { enemy: Enemy; damage: number };
  breath: { unit: Unit; length: number };
  chain: { points: { x: number; row: number }[]; element: ElementId };
  strike: { x: number; row: number; element: ElementId };
  tidal: { unit: Unit };
  impact: { x: number; row: number; radius: number; element: ElementId };
  spores: { x: number; row: number; radius: number };
  shockwave: { enemy: Enemy; radius: number };
  reaction: { x: number; row: number; reaction: ReactionId };
  manaGain: { x: number; row: number; amount: number };
  spell: { spell: SpellId; x: number; row: number };
  waveStart: { index: number; total: number; bosses: EnemyId[] };
  ended: { won: boolean };
};

export interface BattleStats {
  kills: number;
  /** Kills landed with an element the enemy is weak to. */
  counterKills: number;
  wardsBroken: number;
  spellsCast: number;
  /** Minions defeated; recalls do not count. */
  unitsLost: number;
  kinds: Set<MinionId>;
  summons: number;
  reactions: number;
  manaSpent: number;
  damage: Partial<Record<MinionId, number>>;
}
