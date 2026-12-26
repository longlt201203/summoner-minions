import type {
  AttackDef, ElementId, EnemyDef, EnemyId, MinionDef, MinionId, ReactionId, SpellId, StatusApplication, StatusId, TargetPriority,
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
  star: number;
  level: number;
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
  /** Mana spent on it, used for the recall refund. */
  invested: number;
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
  mark: { element: ElementId; time: number } | null;
  reactionCooldown: number;
  controlImmunity: number;
  charging: boolean;
  enraged: boolean;
  moving: boolean;
  mendTimer: number;
  summonTimer: number;
  shockTimer: number;
  dead: boolean;
}

export interface Projectile {
  id: number;
  element: ElementId;
  hostile: boolean;
  arc: boolean;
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

export type HitTone = 'normal' | 'weak' | 'resist' | 'dot';

export type SimEvents = {
  summon: { unit: Unit };
  unitAttack: { unit: Unit; windup: number };
  unitHit: { unit: Unit; amount: number };
  unitHeal: { unit: Unit; amount: number };
  unitDied: { unit: Unit; recalled: boolean };
  starUp: { unit: Unit };
  rebirth: { unit: Unit };
  enemySpawn: { enemy: Enemy };
  enemyAttack: { enemy: Enemy };
  enemyHit: { enemy: Enemy; amount: number; element: ElementId; tone: HitTone };
  enemyHeal: { enemy: Enemy; amount: number };
  enemyDied: { enemy: Enemy };
  enraged: { enemy: Enemy };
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
  summons: number;
  reactions: number;
  manaSpent: number;
  damage: Partial<Record<MinionId, number>>;
}
