import mitt from 'mitt';
import { COLS, MAX_MANA, ROWS, SPAWN_X } from '../core/constants';
import { createRng, shuffled, type Rng } from '../core/rng';
import type {
  AttackDef, ElementId, EnemyId, LevelDef, MinionId, MutationId, SpellId, StatusApplication, TalentId, TargetPriority, TraitId, WaveDef,
} from '../core/types';
import {
  ENEMY_MATCHUP_DAMAGE, findReaction, INFUSIONS, INNATE_REACTION_COOLDOWN, MARK_DURATION, matchup, REACTION_COOLDOWN,
  RESONANCE_BONUS, TRAITS, WARD_BREAK_STUN, WARD_DAMAGE, type InfusionDef, type ReactionDef,
} from '../data/elements';
import { affinityOf, ENEMIES, isResisted, isWeak } from '../data/enemies';
import { endlessHpScale, endlessWave } from '../data/levels';
import { MINIONS } from '../data/minions';
import {
  endlessMutants, MUTANT_BOUNTY, MUTANT_HEALTH, MUTATIONS, planMutants, type Mutant, type MutationDef,
} from '../data/mutations';
import type { MissionTally } from '../data/missions';
import {
  BASE_BARRIER, BLESSING_BARRIER, BLIZZARD_FREEZE, MANA_PULSE, MANA_PULSE_INTERVAL, SPELLS, TALENTS,
} from '../data/spells';
import type { BattleStats, Enemy, HitTone, Projectile, SimEvents, StatusMap, Unit } from './model';

const STEP = 1 / 60;
const MAX_STEPS_PER_FRAME = 12;
const FIRST_WAVE_DELAY = 18;
const WAVE_TIMEOUT = 24;
const WAVE_CLEAR_DELAY = 4;
const DOT_TICK = 0.5;
const EGG_DURATION = 1.6;
const CONTROL_IMMUNITY = 1.6;
const RECALL_REFUND = 0.5;
const EXECUTE_THRESHOLD = 0.35;
/** Enemies become targetable once this far onto the board. */
const TARGETABLE_X = COLS + 0.25;

export interface BattleOptions {
  level: LevelDef;
  loadout: MinionId[];
  spells: SpellId[];
  talents: Record<TalentId, number>;
  seed: number;
}

export type SummonResult = 'ok' | 'occupied' | 'mana' | 'cooldown' | 'invalid';

interface QueuedSpawn {
  time: number;
  enemy: EnemyId;
  element: ElementId | null;
  mutation: MutationId | null;
  row: number;
}

/**
 * Renderer-agnostic battle simulation on a fixed timestep. Positions are in tile
 * space; the view reads `units`, `enemies` and `projectiles` and reacts to `events`.
 */
export class BattleSim {
  readonly events = mitt<SimEvents>();
  readonly units = new Map<number, Unit>();
  readonly enemies = new Map<number, Enemy>();
  readonly projectiles = new Map<number, Projectile>();
  readonly stats: BattleStats = {
    kills: 0, counterKills: 0, wardsBroken: 0, spellsCast: 0, unitsLost: 0, kinds: new Set(),
    summons: 0, reactions: 0, manaSpent: 0, damage: {},
  };

  readonly level: LevelDef;
  readonly loadout: MinionId[];
  readonly spells: SpellId[];
  readonly maxBarrier: number;
  /** Mana granted by each periodic pulse. */
  readonly manaPulse: number;

  mana: number;
  barrier: number;
  time = 0;
  waveIndex = -1;
  /** Seconds to the next wave. */
  waveTimer = FIRST_WAVE_DELAY;
  /** Seconds to the next mana pulse. */
  manaTimer = MANA_PULSE_INTERVAL;
  outcome: 'running' | 'won' | 'lost' = 'running';
  readonly cardCooldowns = new Map<MinionId, number>();
  readonly spellCooldowns = new Map<SpellId, number>();
  /** Distinct minion kinds on the field, per trait. */
  traitCounts: Record<TraitId, number> = { dragon: 0, spirit: 0, guardian: 0 };

  private readonly grid: (Unit | null)[][] = Array.from({ length: ROWS }, () => Array<Unit | null>(COLS).fill(null));
  private readonly rng: Rng;
  private readonly options: BattleOptions;
  private readonly spellPower: number;
  private readonly counterPower: number;
  private readonly mutants: Mutant[][];
  private queue: QueuedSpawn[] = [];
  private waveClock = 0;
  private waveSettled = false;
  private rowBag: number[] = [];
  private accumulator = 0;
  private dotClock = 0;
  private nextId = 1;

  constructor(options: BattleOptions) {
    this.options = options;
    this.level = options.level;
    this.loadout = options.loadout;
    this.spells = options.spells;
    this.rng = createRng(options.seed);
    this.mutants = planMutants(options.level, options.seed);
    const { talents } = options;
    this.maxBarrier = BASE_BARRIER + talents.barrier * TALENTS.barrier.step;
    this.barrier = this.maxBarrier;
    this.mana = options.level.startMana + talents.startMana * TALENTS.startMana.step;
    this.manaPulse = MANA_PULSE + talents.manaRegen * TALENTS.manaRegen.step;
    this.spellPower = 1 + talents.spellPower * TALENTS.spellPower.step;
    this.counterPower = 1 + talents.affinity * TALENTS.affinity.step;
  }

  get totalWaves(): number {
    return this.level.endless ? Infinity : this.level.waves.length;
  }

  get canCallWave(): boolean {
    return this.outcome === 'running' && this.queue.length === 0 && this.waveIndex + 1 < this.totalWaves;
  }

  /** Progress toward the level's missions. */
  get tally(): MissionTally {
    const { stats } = this;
    return {
      reactions: stats.reactions, counterKills: stats.counterKills, wards: stats.wardsBroken, spells: stats.spellsCast,
      losses: stats.unitsLost, kinds: stats.kinds.size, barrier: Math.floor((this.barrier / this.maxBarrier) * 100),
    };
  }

  /** The wave at `index`, or null past the last one. Endless waves are generated from the battle's seed. */
  waveAt(index: number): WaveDef | null {
    return this.level.endless ? endlessWave(index, this.options.seed) : this.level.waves[index] ?? null;
  }

  /** Which spawns of the wave at `index` carry a mutation. */
  mutantsAt(index: number): Mutant[] {
    if (!this.level.endless) return this.mutants[index] ?? [];
    return endlessMutants(endlessWave(index, this.options.seed), index, this.options.seed);
  }

  /** How much of an element's damage gets through right now; an active shield answers for its bearer. */
  affinityTo(enemy: Enemy, element: ElementId): number {
    return enemy.ward ? WARD_DAMAGE[matchup(element, enemy.ward.element)] : enemy.affinity[element];
  }

  /** Advances by real seconds, already scaled by the chosen game speed. */
  advance(seconds: number): void {
    this.accumulator = Math.min(this.accumulator + seconds, STEP * MAX_STEPS_PER_FRAME);
    while (this.accumulator >= STEP && this.outcome === 'running') {
      this.accumulator -= STEP;
      this.step(STEP);
    }
  }

  unitAt(row: number, col: number): Unit | null {
    return this.grid[row]?.[col] ?? null;
  }

  // ───────────────────────────── Player commands ─────────────────────────────

  checkSummon(id: MinionId, row: number, col: number): SummonResult {
    if (this.outcome !== 'running' || row < 0 || row >= ROWS || col < 0 || col >= COLS) return 'invalid';
    if (this.unitAt(row, col)) return 'occupied';
    if ((this.cardCooldowns.get(id) ?? 0) > 0) return 'cooldown';
    if (this.mana < MINIONS[id].cost) return 'mana';
    return 'ok';
  }

  summon(id: MinionId, row: number, col: number): SummonResult {
    const result = this.checkSummon(id, row, col);
    if (result !== 'ok') return result;
    const def = MINIONS[id];
    const unit: Unit = {
      id: this.nextId++, def, row, col, x: col + 0.5,
      hp: def.hp, maxHp: def.hp, attack: def.attack, priority: 'first',
      cooldown: def.attack.kind === 'mana' ? def.attack.interval * 0.6 : 0.5,
      windup: 0, statuses: new Map(), bonus: { power: 0, haste: 0, armor: 0 },
      reborn: false, egg: 0, dead: false,
    };
    this.spend(def.cost);
    this.cardCooldowns.set(id, def.cooldown);
    this.grid[row]![col] = unit;
    this.units.set(unit.id, unit);
    this.stats.summons++;
    this.stats.kinds.add(id);
    this.refreshFormation();
    this.events.emit('summon', { unit });
    return 'ok';
  }

  recallRefund(unit: Unit): number {
    return Math.floor(unit.def.cost * RECALL_REFUND * (0.4 + 0.6 * (unit.hp / unit.maxHp)));
  }

  recall(unitId: number): void {
    const unit = this.units.get(unitId);
    if (!unit || this.outcome !== 'running') return;
    this.gainMana(this.recallRefund(unit), unit.x, unit.row);
    this.removeUnit(unit, true);
  }

  setPriority(unitId: number, priority: TargetPriority): void {
    const unit = this.units.get(unitId);
    if (unit) unit.priority = priority;
  }

  canCast(id: SpellId): boolean {
    return this.outcome === 'running' && this.mana >= SPELLS[id].cost && (this.spellCooldowns.get(id) ?? 0) <= 0;
  }

  cast(id: SpellId, row = 2, x = COLS / 2): boolean {
    if (!this.canCast(id)) return false;
    const def = SPELLS[id];
    this.spend(def.cost);
    this.spellCooldowns.set(id, def.cooldown);
    this.stats.spellsCast++;
    this.events.emit('spell', { spell: id, x, row });
    const power = def.power * this.spellPower;
    if (id === 'meteor') {
      this.splash(x, row, def.radius ?? 1, power, def.element, [{ id: 'burn', duration: 4, power: 14 }]);
    } else if (id === 'blizzard') {
      for (const enemy of [...this.enemies.values()]) {
        this.hitEnemy(enemy, power, def.element, null, [
          { id: 'freeze', duration: BLIZZARD_FREEZE },
          { id: 'chill', duration: BLIZZARD_FREEZE + 3, power: 0.35 },
        ]);
      }
    } else {
      for (const unit of this.units.values()) {
        unit.statuses.clear();
        this.healUnit(unit, unit.maxHp * Math.min(1, power));
      }
      this.barrier = Math.min(this.maxBarrier, this.barrier + BLESSING_BARRIER * this.spellPower);
    }
    return true;
  }

  /** Starts the next wave early; the remaining countdown is paid out as mana. */
  callNextWave(): boolean {
    if (!this.canCallWave) return false;
    const bonus = Math.max(0, Math.round(this.waveTimer));
    if (this.waveIndex >= 0 && bonus > 0) this.gainMana(bonus, COLS - 0.5, 2);
    this.startWave();
    return true;
  }

  // ─────────────────────────────── Simulation ────────────────────────────────

  private step(dt: number): void {
    this.time += dt;
    this.manaTimer -= dt;
    if (this.manaTimer <= 0) {
      this.manaTimer += MANA_PULSE_INTERVAL;
      this.gainMana(this.manaPulse, 0.5, 2);
    }
    tickCooldowns(this.cardCooldowns, dt);
    tickCooldowns(this.spellCooldowns, dt);
    this.stepWaves(dt);

    this.dotClock += dt;
    const dotTick = this.dotClock >= DOT_TICK;
    if (dotTick) this.dotClock -= DOT_TICK;

    for (const unit of [...this.units.values()]) if (!unit.dead) this.stepUnit(unit, dt, dotTick);
    for (const enemy of [...this.enemies.values()]) if (!enemy.dead) this.stepEnemy(enemy, dt, dotTick);
    for (const projectile of [...this.projectiles.values()]) this.stepProjectile(projectile, dt);

    if (this.outcome === 'running' && this.waveIndex + 1 >= this.totalWaves && !this.queue.length && !this.enemies.size) {
      this.finish(true);
    }
  }

  private stepWaves(dt: number): void {
    if (this.queue.length) {
      this.waveClock += dt;
      while (this.queue.length && this.queue[0]!.time <= this.waveClock) {
        const spawn = this.queue.shift()!;
        this.spawnEnemy(spawn.enemy, spawn.row, SPAWN_X, spawn.element, spawn.mutation);
      }
      return;
    }
    if (this.waveIndex + 1 >= this.totalWaves) return;
    if (this.waveIndex >= 0 && !this.enemies.size && !this.waveSettled) {
      this.waveSettled = true;
      this.waveTimer = Math.min(this.waveTimer, WAVE_CLEAR_DELAY);
    }
    this.waveTimer -= dt;
    if (this.waveTimer <= 0) this.startWave();
  }

  private startWave(): void {
    this.waveIndex++;
    this.waveClock = 0;
    this.waveTimer = WAVE_TIMEOUT;
    this.waveSettled = false;
    const wave = this.waveAt(this.waveIndex)!;
    const mutants = this.mutantsAt(this.waveIndex);
    this.queue = wave.groups
      .flatMap((group, at) =>
        Array.from({ length: group.count }, (_, i) => ({
          time: group.delay + i * group.interval,
          enemy: group.enemy,
          element: group.element ?? null,
          mutation: mutants.find((mutant) => mutant.group === at && mutant.nth === i)?.mutation ?? null,
          row: group.rows ? group.rows[Math.floor(this.rng() * group.rows.length)]! : this.drawRow(),
        })),
      )
      .sort((a, b) => a.time - b.time);
    const bosses = wave.groups.filter((group) => ENEMIES[group.enemy].boss).map((group) => group.enemy);
    this.events.emit('waveStart', { index: this.waveIndex, total: this.totalWaves, bosses });
  }

  /** Shuffled-bag row choice keeps lanes evenly pressured without being predictable. */
  private drawRow(): number {
    if (!this.rowBag.length) this.rowBag = shuffled([0, 1, 2, 3, 4], this.rng);
    return this.rowBag.pop()!;
  }

  private spawnEnemy(
    id: EnemyId, row: number, x: number, infusion: ElementId | null = null, mutation: MutationId | null = null,
  ): void {
    const def = ENEMIES[id];
    const element = infusion ?? def.element ?? null;
    const perk: InfusionDef = infusion ? INFUSIONS[infusion] : {};
    const ward = Math.max(def.ward ?? 0, perk.ward ?? 0);
    const scale = this.level.endless ? endlessHpScale(this.waveIndex) : this.level.hpScale;
    const maxHp = Math.round(def.hp * scale * (mutation ? MUTANT_HEALTH : 1));
    const enemy: Enemy = {
      id: this.nextId++, def, row, x, hp: maxHp, maxHp, cooldown: 0.2, windup: 0, targetId: 0, hits: 0,
      statuses: new Map(), element, infused: infusion !== null, affinity: affinityOf(def, element), ward: null,
      armor: Math.min(0.6, def.armor + (perk.armor ?? 0)),
      mutation, aimedAt: 0, revived: false,
      mark: null, reactionCooldown: 0, innateCooldown: 0, controlImmunity: 0,
      charging: def.charge !== undefined, enraged: false, moving: true,
      mendTimer: def.mend?.interval ?? 0, summonTimer: def.summon?.interval ?? 0, shockTimer: def.shockwave?.interval ?? 0,
      // The first shields go up early, so a sealer matters even in a short fight.
      bestowTimer: (def.bestow?.interval ?? 0) * 0.3, attuneTimer: def.attune?.interval ?? 0,
      dead: false,
    };
    this.enemies.set(enemy.id, enemy);
    this.events.emit('enemySpawn', { enemy });
    if (ward) this.raiseWard(enemy, ward, element);
  }

  private raiseWard(enemy: Enemy, share: number, element: ElementId | null): void {
    if (!element || enemy.dead) return;
    const max = enemy.maxHp * share;
    enemy.ward = { element, hp: max, max };
    this.events.emit('wardRaised', { enemy });
  }

  private breakWard(enemy: Enemy): void {
    const { ward } = enemy;
    if (!ward) return;
    enemy.ward = null;
    this.stats.wardsBroken++;
    this.events.emit('wardBroken', { enemy, element: ward.element });
    enemy.controlImmunity = 0;
    this.afflict(enemy, { id: 'stun', duration: WARD_BREAK_STUN });
  }

  // ───────────────────────────────── Units ───────────────────────────────────

  private stepUnit(unit: Unit, dt: number, dotTick: boolean): void {
    if (unit.egg > 0) {
      unit.egg -= dt;
      return;
    }
    tickStatuses(unit.statuses, dt);
    if (dotTick) {
      const dot = (unit.statuses.get('burn')?.power ?? 0) + (unit.statuses.get('poison')?.power ?? 0);
      if (dot > 0) this.hitUnit(unit, dot * DOT_TICK, null);
      if (unit.dead || unit.egg > 0) return;
    }
    if (unit.statuses.has('stun')) {
      unit.windup = 0;
      return;
    }
    const haste = (1 + unit.bonus.haste) * (1 - (unit.statuses.get('weaken')?.power ?? 0));
    if (unit.windup > 0) {
      unit.windup -= dt * haste;
      if (unit.windup <= 0) {
        unit.windup = 0;
        this.resolveAttack(unit);
      }
      return;
    }
    unit.cooldown -= dt * haste;
    if (unit.cooldown > 0 || !this.hasTarget(unit)) return;
    unit.windup = unit.attack.windup;
    unit.cooldown = unit.attack.interval - unit.attack.windup;
    this.events.emit('unitAttack', { unit, windup: unit.attack.windup / haste });
  }

  private hasTarget(unit: Unit): boolean {
    if (unit.attack.kind === 'mana') return this.mana < MAX_MANA;
    if (unit.attack.kind === 'heal') return this.pickWounded(unit) !== null;
    return this.pickTarget(unit) !== null;
  }

  private inReach(unit: Unit, enemy: Enemy): boolean {
    const { range, lanes, hitsAir } = unit.attack;
    if (enemy.dead || enemy.x > TARGETABLE_X || (enemy.def.flying && !hitsAir)) return false;
    const rowGap = Math.abs(enemy.row - unit.row);
    if (lanes === 'row' ? rowGap > 0 : lanes === 'near' ? rowGap > 1 : false) return false;
    if (lanes === 'any') return true;
    const ahead = enemy.x - unit.x;
    return ahead >= -0.45 && ahead <= range;
  }

  private pickTarget(unit: Unit): Enemy | null {
    let best: Enemy | null = null;
    let bestScore = -Infinity;
    for (const enemy of this.enemies.values()) {
      if (!this.inReach(unit, enemy)) continue;
      const score =
        unit.priority === 'strongest' ? enemy.hp
        : unit.priority === 'weakest' ? -enemy.hp
        // Best matchup first, nearest to the barrier among equals.
        : unit.priority === 'counter' ? this.affinityTo(enemy, unit.attack.element) * 100 - enemy.x
        : -enemy.x;
      if (score > bestScore) {
        best = enemy;
        bestScore = score;
      }
    }
    return best;
  }

  private pickWounded(healer: Unit): Unit | null {
    let best: Unit | null = null;
    let lowest = 0.995;
    for (const unit of this.units.values()) {
      if (unit.egg > 0 || Math.abs(unit.row - healer.row) > healer.attack.range) continue;
      if (Math.abs(unit.col - healer.col) > healer.attack.range) continue;
      const ratio = unit.hp / unit.maxHp;
      if (ratio < lowest) {
        lowest = ratio;
        best = unit;
      }
    }
    return best;
  }

  /** What one attack deals, heals or brews. Field bonuses do not speed up the mana economy. */
  powerOf(unit: Unit): number {
    return unit.attack.kind === 'mana' ? unit.attack.power : unit.attack.power * (1 + unit.bonus.power);
  }

  private resolveAttack(unit: Unit): void {
    const { attack } = unit;
    const power = this.powerOf(unit);
    const status = attack.status ?? [];

    if (attack.kind === 'mana') {
      this.gainMana(power, unit.x, unit.row);
      return;
    }
    if (attack.kind === 'heal') {
      const wounded = this.pickWounded(unit);
      if (wounded) this.healUnit(wounded, power);
      return;
    }

    const target = this.pickTarget(unit);
    if (!target) {
      // The target died mid-swing; let the unit react again quickly.
      unit.cooldown = Math.min(unit.cooldown, 0.2);
      return;
    }

    switch (attack.kind) {
      case 'melee':
        this.hitEnemy(target, power, attack.element, unit, status);
        if (attack.knockback) this.push(target, attack.knockback);
        if (attack.splash) this.splash(target.x, target.row, attack.splash, power * 0.6, attack.element, status, unit, target.id);
        break;
      case 'projectile':
      case 'strike':
        this.launch(unit, target, attack, power);
        break;
      case 'breath':
        this.events.emit('breath', { unit, length: attack.range });
        for (const enemy of [...this.enemies.values()]) {
          if (this.inReach(unit, enemy)) this.hitEnemy(enemy, power, attack.element, unit, status);
        }
        break;
      case 'wave':
        this.events.emit('tidal', { unit });
        for (const enemy of [...this.enemies.values()]) {
          if (!this.inReach(unit, enemy)) continue;
          this.hitEnemy(enemy, power, attack.element, unit, status);
          this.push(enemy, attack.knockback ?? 0);
        }
        break;
      case 'chain':
        this.chain(target, attack.jumps ?? 0, power, attack.element, unit, { x: unit.x + 0.35, row: unit.row });
        break;
    }
  }

  private launch(unit: Unit, target: Enemy, attack: AttackDef, power: number): void {
    const startX = unit.x + 0.35;
    const distance = Math.hypot(target.x - startX, target.row - unit.row);
    this.addProjectile({
      element: attack.element, hostile: false, arc: attack.arc ?? false, blade: attack.kind === 'strike',
      startX, startRow: unit.row, targetX: target.x, targetRow: target.row, targetId: target.id,
      duration: Math.max(0.12, distance / (attack.projectileSpeed ?? 8)),
      power, splash: attack.splash ?? 0, execute: attack.execute ?? 0, status: attack.status ?? [],
    }, unit);
  }

  private readonly projectileOwners = new Map<number, Unit | Enemy>();

  private addProjectile(init: Omit<Projectile, 'id' | 'x' | 'row' | 'progress'>, owner: Unit | Enemy): void {
    const projectile: Projectile = { ...init, id: this.nextId++, x: init.startX, row: init.startRow, progress: 0 };
    this.projectiles.set(projectile.id, projectile);
    this.projectileOwners.set(projectile.id, owner);
  }

  private stepProjectile(p: Projectile, dt: number): void {
    const target = p.hostile ? this.units.get(p.targetId) : this.enemies.get(p.targetId);
    if (target && !target.dead) {
      p.targetX = target.x;
      p.targetRow = target.row;
    }
    p.progress = Math.min(1, p.progress + dt / p.duration);
    p.x = p.startX + (p.targetX - p.startX) * p.progress;
    p.row = p.startRow + (p.targetRow - p.startRow) * p.progress;
    if (p.progress < 1) return;

    const owner = this.projectileOwners.get(p.id);
    this.projectiles.delete(p.id);
    this.projectileOwners.delete(p.id);
    if (p.blade) this.events.emit('strike', { x: p.x, row: p.row, element: p.element });
    else this.events.emit('impact', { x: p.x, row: p.row, radius: p.splash, element: p.element });

    if (p.hostile) {
      const unit = this.units.get(p.targetId);
      if (unit) {
        this.hitUnit(unit, p.power, owner as Enemy);
        for (const s of p.status) applyStatus(unit.statuses, s);
      }
      return;
    }
    const source = owner as Unit;
    if (p.splash > 0) {
      this.splash(p.x, p.row, p.splash, p.power, p.element, p.status, source);
      return;
    }
    const enemy = this.enemies.get(p.targetId) ?? this.nearestEnemy(p.x, p.row, 0.6);
    if (enemy) this.hitEnemy(enemy, p.power * executeMultiplier(enemy, p.execute), p.element, source, p.status);
  }

  private nearestEnemy(x: number, row: number, radius: number, exclude?: Set<number>): Enemy | null {
    let best: Enemy | null = null;
    let bestDistance = radius;
    for (const enemy of this.enemies.values()) {
      if (enemy.dead || exclude?.has(enemy.id) || enemy.x > TARGETABLE_X) continue;
      const distance = Math.hypot(enemy.x - x, enemy.row - row);
      if (distance <= bestDistance) {
        best = enemy;
        bestDistance = distance;
      }
    }
    return best;
  }

  private splash(
    x: number, row: number, radius: number, power: number, element: ElementId,
    status: StatusApplication[] = [], source: Unit | null = null, excludeId = 0, reactive = true,
  ): void {
    for (const enemy of [...this.enemies.values()]) {
      if (enemy.id === excludeId || Math.hypot(enemy.x - x, enemy.row - row) > radius) continue;
      this.hitEnemy(enemy, power, element, source, status, reactive);
    }
  }

  private chain(
    first: Enemy, jumps: number, power: number, element: ElementId, source: Unit | null,
    origin: { x: number; row: number } | null, reactive = true,
  ): void {
    const seen = new Set<number>();
    const points = origin ? [origin] : [];
    const targets: Enemy[] = [];
    let current: Enemy | null = first;
    while (current && targets.length <= jumps) {
      seen.add(current.id);
      targets.push(current);
      points.push({ x: current.x, row: current.row });
      current = this.nearestEnemy(current.x, current.row, 2.3, seen);
    }
    this.events.emit('chain', { points, element });
    targets.forEach((enemy, i) => this.hitEnemy(enemy, power * 0.82 ** i, element, source, [], reactive));
  }

  private push(enemy: Enemy, tiles: number): void {
    if (enemy.dead || mutationOf(enemy).unmoved) return;
    enemy.x = Math.min(SPAWN_X, enemy.x + tiles * (1 - enemy.def.weight));
    enemy.windup = 0;
  }

  /** `reactive: false` is used by damage that itself came from a reaction, to prevent loops. */
  private hitEnemy(
    enemy: Enemy, power: number, element: ElementId, source: Unit | null, status: StatusApplication[] = [], reactive = true,
  ): void {
    if (enemy.dead) return;
    // Only minion attacks can be slipped: spells and reactions always connect, and a shield leaves no need to dodge.
    const { dodgeEvery } = mutationOf(enemy);
    if (dodgeEvery && source && reactive && !enemy.ward && ++enemy.aimedAt % dodgeEvery === 0) {
      this.events.emit('dodged', { enemy });
      return;
    }
    const affinity = this.affinityTo(enemy, element);
    const sunder = enemy.statuses.get('sunder')?.power ?? 0;
    let amount = power * affinity * (1 - enemy.armor) * (1 + sunder);
    if (isWeak(affinity)) amount *= this.counterPower;

    let reaction: ReactionDef | undefined;
    if (reactive) {
      if (enemy.reactionCooldown <= 0) {
        if (enemy.mark) reaction = findReaction(enemy.mark.element, element);
        if (!reaction && enemy.element && enemy.innateCooldown <= 0) {
          reaction = findReaction(enemy.element, element);
          if (reaction) enemy.innateCooldown = INNATE_REACTION_COOLDOWN;
        }
      }
      if (reaction) {
        enemy.mark = null;
        enemy.reactionCooldown = REACTION_COOLDOWN;
        amount *= 1 + (reaction.bonus ?? 0);
        if (reaction.maxHp) amount += enemy.maxHp * reaction.maxHp * (enemy.def.boss ? 1 / 3 : 1);
      } else {
        enemy.mark = { element, time: MARK_DURATION };
      }
    }

    for (const s of status) this.afflict(enemy, s);
    this.damageEnemy(enemy, amount, element, source, isWeak(affinity) ? 'weak' : isResisted(affinity) ? 'resist' : 'normal');
    if (reaction) this.triggerReaction(reaction, enemy, power, element, source);
  }

  private triggerReaction(reaction: ReactionDef, enemy: Enemy, power: number, element: ElementId, source: Unit | null): void {
    this.stats.reactions++;
    const { x, row } = enemy;
    this.events.emit('reaction', { x, row, reaction: reaction.id });
    if (reaction.stun) this.afflict(enemy, { id: 'stun', duration: reaction.stun });
    if (reaction.root) this.afflict(enemy, { id: 'root', duration: reaction.root });
    if (reaction.sunder) this.afflict(enemy, { id: 'sunder', ...reaction.sunder });
    if (reaction.knockback) this.push(enemy, reaction.knockback);
    if (reaction.mana) this.gainMana(reaction.mana, x, row);
    if (reaction.splash) {
      this.events.emit('impact', { x, row, radius: reaction.splash.radius, element });
      this.splash(x, row, reaction.splash.radius, power * reaction.splash.fraction, element, [], source, enemy.id, false);
    }
    if (reaction.chain) {
      const next = this.nearestEnemy(x, row, 2.3, new Set([enemy.id]));
      if (next) this.chain(next, reaction.chain.jumps - 1, power * reaction.chain.fraction, element, source, { x, row }, false);
    }
  }

  private afflict(enemy: Enemy, s: StatusApplication): void {
    if (enemy.dead || mutationOf(enemy).blocks?.includes(s.id)) return;
    const hardControl = s.id === 'freeze' || s.id === 'stun';
    if (hardControl && (enemy.controlImmunity > 0 || enemy.ward)) return;
    const isControl = hardControl || s.id === 'root';
    const duration = isControl ? s.duration * (1 - enemy.def.weight * 0.7) : s.duration;
    applyStatus(enemy.statuses, { ...s, duration });
    if (hardControl) {
      enemy.controlImmunity = duration + CONTROL_IMMUNITY;
      enemy.windup = 0;
    }
  }

  private damageEnemy(enemy: Enemy, amount: number, element: ElementId, source: Unit | null, tone: HitTone): void {
    // Whatever is left over when a shield breaks is lost.
    const pool = enemy.ward ?? enemy;
    const dealt = Math.min(pool.hp, amount);
    pool.hp -= amount;
    if (source) this.stats.damage[source.def.id] = (this.stats.damage[source.def.id] ?? 0) + dealt;
    this.events.emit('enemyHit', { enemy, amount, element, tone });
    if (enemy.ward) {
      if (enemy.ward.hp <= 0) this.breakWard(enemy);
      return;
    }
    if (enemy.hp <= 0) {
      if (this.revive(enemy)) return;
      if (tone === 'weak') this.stats.counterKills++;
      this.killEnemy(enemy);
      return;
    }
    const { enrage } = enemy.def;
    if (enrage && !enemy.enraged && enemy.hp / enemy.maxHp < enrage.below) {
      enemy.enraged = true;
      this.events.emit('enraged', { enemy });
    }
  }

  private revive(enemy: Enemy): boolean {
    const { revive } = mutationOf(enemy);
    if (!revive || enemy.revived) return false;
    enemy.revived = true;
    enemy.hp = Math.round(enemy.maxHp * revive);
    enemy.statuses.clear();
    enemy.mark = null;
    enemy.windup = 0;
    this.events.emit('revived', { enemy });
    return true;
  }

  private killEnemy(enemy: Enemy): void {
    enemy.dead = true;
    this.enemies.delete(enemy.id);
    this.stats.kills++;
    this.events.emit('enemyDied', { enemy });
    const { bounty, split, spores } = enemy.def;
    if (bounty) this.gainMana(bounty * (enemy.mutation ? MUTANT_BOUNTY : 1), enemy.x, enemy.row);
    const { blast } = mutationOf(enemy);
    if (blast) {
      this.events.emit('impact', { x: enemy.x, row: enemy.row, radius: blast.radius, element: enemy.element ?? 'fire' });
      this.eachUnitWithin(enemy.x, enemy.row, blast.radius, (unit) => this.hitUnit(unit, blast.damage, enemy));
    }
    if (split) {
      for (let i = 0; i < split.count; i++) {
        const x = Math.min(SPAWN_X, enemy.x + (i - (split.count - 1) / 2) * 0.5);
        this.spawnEnemy(split.id, enemy.row, x, enemy.infused ? enemy.element : null);
      }
    }
    if (spores) {
      this.events.emit('spores', { x: enemy.x, row: enemy.row, radius: spores.radius });
      this.eachUnitWithin(enemy.x, enemy.row, spores.radius, (unit) => applyStatus(unit.statuses, spores.status));
    }
  }

  // ──────────────────────────────── Enemies ──────────────────────────────────

  private stepEnemy(enemy: Enemy, dt: number, dotTick: boolean): void {
    const { def } = enemy;
    const perk = infusionOf(enemy);
    tickStatuses(enemy.statuses, dt);
    enemy.reactionCooldown -= dt;
    enemy.innateCooldown -= dt;
    enemy.controlImmunity -= dt;
    if (enemy.mark && (enemy.mark.time -= dt) <= 0) enemy.mark = null;

    if (dotTick) {
      const burn = enemy.statuses.get('burn');
      const poison = enemy.statuses.get('poison');
      if (burn) this.damageEnemy(enemy, burn.power * DOT_TICK * this.affinityTo(enemy, 'fire'), 'fire', null, 'dot');
      if (poison && !enemy.dead) {
        this.damageEnemy(enemy, poison.power * DOT_TICK * this.affinityTo(enemy, 'nature'), 'nature', null, 'dot');
      }
      if (enemy.dead) return;
    }

    enemy.moving = false;
    if (enemy.statuses.has('freeze') || enemy.statuses.has('stun')) return;
    const haste = enemy.enraged ? (def.enrage?.haste ?? 1) : 1;
    this.stepEnemyPowers(enemy, dt * haste);

    if (enemy.windup > 0) {
      enemy.windup -= dt * haste;
      if (enemy.windup <= 0) {
        enemy.windup = 0;
        this.resolveEnemyAttack(enemy);
      }
      return;
    }
    enemy.cooldown -= dt * haste;

    const prey = def.flying ? null : this.findPrey(enemy);
    if (prey) {
      enemy.charging = false;
      if (enemy.cooldown <= 0) {
        enemy.targetId = prey.id;
        enemy.windup = def.attackWindup;
        enemy.cooldown = def.attackInterval - def.attackWindup;
        this.events.emit('enemyAttack', { enemy });
      }
      return;
    }

    if (enemy.statuses.has('root')) return;
    enemy.moving = true;
    const chill = enemy.statuses.get('chill')?.power ?? 0;
    const pace = (perk?.speed ?? 1) * (mutationOf(enemy).speed ?? 1) * (this.rallyFor(enemy)?.speed ?? 1);
    enemy.x -= def.speed * pace * haste * (enemy.charging ? (def.charge ?? 1) : 1) * (1 - chill) * dt;
    if (enemy.x <= -0.15) this.breach(enemy);
  }

  /** The boost from a commander close by, if any. Commanders do not lead themselves. */
  private rallyFor(enemy: Enemy): MutationDef['rally'] {
    for (const other of this.enemies.values()) {
      const { rally } = mutationOf(other);
      if (rally && other !== enemy && !other.dead && Math.hypot(other.x - enemy.x, other.row - enemy.row) <= rally.radius) return rally;
    }
    return undefined;
  }

  private stepEnemyPowers(enemy: Enemy, dt: number): void {
    // Powers wait until the enemy is actually on the board.
    if (enemy.x > TARGETABLE_X) return;
    const { mend, summon, shockwave, bestow, attune } = enemy.def;
    const regen = infusionOf(enemy)?.regen;
    if (regen) enemy.hp = Math.min(enemy.maxHp, enemy.hp + enemy.maxHp * regen * dt);
    if (bestow && (enemy.bestowTimer -= dt) <= 0) {
      enemy.bestowTimer = bestow.interval;
      for (const other of this.enemies.values()) {
        if (other === enemy || other.dead || other.ward || other.def.boss) continue;
        if (Math.hypot(other.x - enemy.x, other.row - enemy.row) <= bestow.radius) this.raiseWard(other, bestow.share, enemy.element);
      }
    }
    if (attune && (enemy.attuneTimer -= dt) <= 0) {
      enemy.attuneTimer = attune.interval;
      const at = enemy.element ? attune.elements.indexOf(enemy.element) : -1;
      const element = attune.elements[(at + 1) % attune.elements.length]!;
      enemy.element = element;
      enemy.affinity = affinityOf(enemy.def, element);
      enemy.mark = null;
      this.events.emit('attuned', { enemy, element });
      this.raiseWard(enemy, attune.ward, element);
    }
    if (mend && (enemy.mendTimer -= dt) <= 0) {
      enemy.mendTimer = mend.interval;
      for (const other of this.enemies.values()) {
        if (other.dead || other.hp >= other.maxHp) continue;
        if (Math.hypot(other.x - enemy.x, other.row - enemy.row) > mend.radius) continue;
        const amount = Math.min(mend.amount, other.maxHp - other.hp);
        other.hp += amount;
        this.events.emit('enemyHeal', { enemy: other, amount });
      }
    }
    if (summon && (enemy.summonTimer -= dt) <= 0) {
      enemy.summonTimer = summon.interval;
      for (let i = 0; i < summon.count; i++) this.spawnEnemy(summon.id, this.drawRow(), SPAWN_X);
    }
    if (shockwave && (enemy.shockTimer -= dt) <= 0) {
      enemy.shockTimer = shockwave.interval;
      this.events.emit('shockwave', { enemy, radius: shockwave.radius });
      this.eachUnitWithin(enemy.x, enemy.row, shockwave.radius, (unit) => {
        this.hitUnit(unit, shockwave.damage, enemy);
        if (shockwave.status) applyStatus(unit.statuses, shockwave.status);
      });
    }
  }

  /** Closest unit ahead of the enemy in its row, within attack range. */
  private findPrey(enemy: Enemy): Unit | null {
    const row = this.grid[enemy.row]!;
    for (let col = COLS - 1; col >= 0; col--) {
      const unit = row[col];
      if (!unit) continue;
      const gap = enemy.x - unit.x;
      if (gap >= -0.4 && gap <= enemy.def.range) return unit;
    }
    return null;
  }

  private resolveEnemyAttack(enemy: Enemy): void {
    const { def } = enemy;
    const unit = this.units.get(enemy.targetId);
    if (!unit || unit.dead) return;
    enemy.hits++;
    const perk = infusionOf(enemy);
    const status = [def.onHit, perk?.onHit].filter((s) => s !== undefined).filter((s) => enemy.hits % s.everyNth === 0);
    const damage = def.damage * (perk?.damage ?? 1) * (this.rallyFor(enemy)?.damage ?? 1);
    if (def.range > 1.5) {
      const element: ElementId = enemy.element ?? 'shadow';
      const startX = enemy.x - 0.3;
      this.addProjectile({
        element, hostile: true, arc: false, blade: false, startX, startRow: enemy.row, targetX: unit.x, targetRow: unit.row, targetId: unit.id,
        duration: Math.max(0.15, Math.abs(startX - unit.x) / 5), power: damage, splash: 0, execute: 0, status,
      }, enemy);
      return;
    }
    for (const s of status) applyStatus(unit.statuses, s);
    this.hitUnit(unit, damage, enemy);
  }

  private breach(enemy: Enemy): void {
    enemy.dead = true;
    this.enemies.delete(enemy.id);
    const damage = enemy.def.breach;
    this.barrier = Math.max(0, this.barrier - damage);
    this.events.emit('breach', { enemy, damage });
    if (this.barrier <= 0) this.finish(false);
  }

  private hitUnit(unit: Unit, raw: number, attacker: Enemy | null): void {
    if (unit.dead || unit.egg > 0) return;
    const armor = Math.min(0.65, unit.def.armor + unit.bonus.armor);
    const edge = matchup(attacker?.element ?? null, unit.def.element);
    const amount = raw * ENEMY_MATCHUP_DAMAGE[edge] * (1 - armor);
    unit.hp -= amount;
    this.events.emit('unitHit', {
      unit, amount, tone: !attacker ? 'dot' : edge === 'counter' ? 'weak' : edge === 'neutral' ? 'normal' : 'resist',
    });
    const leech = attacker && !attacker.dead ? mutationOf(attacker).leech : undefined;
    if (attacker && leech && attacker.hp < attacker.maxHp) {
      const healed = Math.min(attacker.maxHp * leech, attacker.maxHp - attacker.hp);
      attacker.hp += healed;
      this.events.emit('enemyHeal', { enemy: attacker, amount: healed });
    }
    if (attacker && !attacker.dead && unit.def.thorns) {
      this.hitEnemy(attacker, amount * unit.def.thorns, unit.def.element, unit, [], false);
    }
    if (unit.hp > 0) return;
    if (unit.def.rebirth && !unit.reborn) {
      unit.reborn = true;
      unit.egg = EGG_DURATION;
      unit.hp = Math.round(unit.maxHp * unit.def.rebirth);
      unit.windup = 0;
      unit.statuses.clear();
      this.events.emit('rebirth', { unit });
      this.events.emit('impact', { x: unit.x, row: unit.row, radius: 1.5, element: unit.def.element });
      this.splash(unit.x, unit.row, 1.5, this.powerOf(unit) * 1.5, unit.def.element, [{ id: 'burn', duration: 4, power: 12 }], unit);
      return;
    }
    this.removeUnit(unit, false);
  }

  private healUnit(unit: Unit, power: number): void {
    const amount = Math.min(power, unit.maxHp - unit.hp);
    if (amount <= 0 || unit.dead) return;
    unit.hp += amount;
    this.events.emit('unitHeal', { unit, amount });
  }

  private removeUnit(unit: Unit, recalled: boolean): void {
    unit.dead = true;
    this.units.delete(unit.id);
    this.grid[unit.row]![unit.col] = null;
    if (!recalled) this.stats.unitsLost++;
    this.refreshFormation();
    this.events.emit('unitDied', { unit, recalled });
  }

  private eachUnitWithin(x: number, row: number, radius: number, fn: (unit: Unit) => void): void {
    for (const unit of [...this.units.values()]) {
      if (Math.hypot(unit.x - x, unit.row - row) <= radius) fn(unit);
    }
  }

  /** Recomputes trait tiers, elemental resonance and auras. Called when the formation changes. */
  private refreshFormation(): void {
    const kinds: Record<TraitId, Set<MinionId>> = { dragon: new Set(), spirit: new Set(), guardian: new Set() };
    for (const unit of this.units.values()) for (const trait of unit.def.traits) kinds[trait].add(unit.def.id);
    this.traitCounts = { dragon: kinds.dragon.size, spirit: kinds.spirit.size, guardian: kinds.guardian.size };

    for (const unit of this.units.values()) {
      const bonus = { power: 0, haste: 0, armor: 0 };
      for (const trait of unit.def.traits) {
        const tier = TRAITS[trait].tiers.findLast((t) => this.traitCounts[trait] >= t.count);
        bonus.power += tier?.power ?? 0;
        bonus.haste += tier?.haste ?? 0;
        bonus.armor += tier?.armor ?? 0;
      }
      let aura = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const other = dr || dc ? this.unitAt(unit.row + dr, unit.col + dc) : null;
          if (!other) continue;
          if ((dr === 0 || dc === 0) && other.def.element === unit.def.element) bonus.power += RESONANCE_BONUS;
          aura = Math.max(aura, other.def.aura ?? 0);
        }
      }
      bonus.power += aura;
      unit.bonus = bonus;
    }
  }

  private spend(amount: number): void {
    this.mana -= amount;
    this.stats.manaSpent += amount;
  }

  private gainMana(amount: number, x: number, row: number): void {
    this.mana = Math.min(MAX_MANA, this.mana + amount);
    this.events.emit('manaGain', { x, row, amount });
  }

  private finish(won: boolean): void {
    if (this.outcome !== 'running') return;
    this.outcome = won ? 'won' : 'lost';
    this.events.emit('ended', { won });
  }
}

/** The perk an infused enemy carries. A natural element grants none. */
const infusionOf = (enemy: Enemy): InfusionDef | null => (enemy.infused && enemy.element ? INFUSIONS[enemy.element] : null);

const UNCHANGED: Partial<MutationDef> = {};
const mutationOf = (enemy: Enemy): Partial<MutationDef> => (enemy.mutation ? MUTATIONS[enemy.mutation] : UNCHANGED);

function executeMultiplier(enemy: Enemy, execute: number): number {
  return enemy.hp / enemy.maxHp < EXECUTE_THRESHOLD ? 1 + execute : 1;
}

function tickCooldowns<K>(map: Map<K, number>, dt: number): void {
  for (const [key, value] of map) {
    if (value <= dt) map.delete(key);
    else map.set(key, value - dt);
  }
}

function tickStatuses(statuses: StatusMap, dt: number): void {
  for (const [id, state] of statuses) if ((state.time -= dt) <= 0) statuses.delete(id);
}

/** Re-applying refreshes duration and keeps the stronger power, except poison, which stacks up to 4x. */
function applyStatus(statuses: StatusMap, s: StatusApplication): void {
  const power = s.power ?? 0;
  const current = statuses.get(s.id);
  if (!current) {
    statuses.set(s.id, { time: s.duration, power });
    return;
  }
  current.time = Math.max(current.time, s.duration);
  current.power = s.id === 'poison' ? Math.min(power * 4, current.power + power) : Math.max(current.power, power);
}
