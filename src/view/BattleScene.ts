import Phaser from 'phaser';
import { playElement, playSfx } from '../audio/sfx';
import { setMood } from '../audio/music';
import {
  BOARD_X, BOARD_Y, COLS, hexCss, RENDER_SCALE, ROWS, STAGE_H, STAGE_W, stageToTile, TILE_H, TILE_W, toBodyY, toStageX, toStageY,
} from '../core/constants';
import type { AttackDef, ElementId, MinionId, MutationId, SpellId } from '../core/types';
import { ELEMENTS, REACTIONS } from '../data/elements';
import { foesIn } from '../data/levels';
import { MINIONS } from '../data/minions';
import { MUTATION_ORDER, MUTATIONS } from '../data/mutations';
import { sceneryFile, sceneryKey } from '../data/scenery';
import { SPELLS } from '../data/spells';
import { ELEMENT_TEXT, ENEMY_TEXT, MUTATION_TEXT, REACTION_TEXT } from '../i18n/content';
import type { Expression } from '../i18n/dialogues';
import { T } from '../i18n/ui';
import type { BattleSim } from '../sim/BattleSim';
import type { Enemy, HitTone, Projectile, Unit } from '../sim/model';
import { hud, markEnemySeen, save, showBanner, showToast } from '../state/store';
import { addMotes } from './ambience';
import { ActorView } from './ActorView';
import { soundKey, witchKey } from './BootScene';
import { setupCamera } from './camera';
import { DEPTH, Effects } from './Effects';
import { battlefieldKey, paintBattlefield } from './painter';

const WITCH_X = 112;
const WITCH_Y = 572;
const WITCH_SCALE = 0.3;
const BARRIER_X = BOARD_X - 10;
const VOICE_GAP_MS = 130;
/** Stage pixels around an enemy's body that count as tapping it. */
const ENEMY_TAP_RADIUS = 62;

/** Color and size of the damage number over an enemy. */
const HIT_NUMBER: Record<HitTone, [string, number]> = {
  normal: ['#ffffff', 18], weak: ['#ffe08a', 23], resist: ['#aab0cc', 14], dot: ['#ffffff', 13], true: ['#ffc4f0', 23],
};

export interface BattleSceneData {
  sim: BattleSim;
  onEnd: (won: boolean) => void;
}

/** Draws a BattleSim and turns board input into simulation commands. */
export class BattleScene extends Phaser.Scene {
  private sim!: BattleSim;
  private onEnd!: (won: boolean) => void;
  private effects!: Effects;
  private readonly unitViews = new Map<number, ActorView>();
  private readonly enemyViews = new Map<number, ActorView>();
  private readonly projectileViews = new Map<number, Phaser.GameObjects.Image>();
  private witch!: Phaser.GameObjects.Image;
  private barrier!: Phaser.GameObjects.Image;
  private reachOverlay!: Phaser.GameObjects.Graphics;
  private cursor!: Phaser.GameObjects.Rectangle;
  private spellCursor!: Phaser.GameObjects.Image;
  private enemyCursor!: Phaser.GameObjects.Image;
  private ghost: Phaser.GameObjects.Sprite | null = null;
  private ghostId: MinionId | null = null;
  private pointer = { x: -1, y: -1 };
  private overlayKey = '';
  private expressionUntil = 0;
  private lastVoice = 0;
  private selectedUnitId = 0;
  private selectedEnemyId = 0;
  /** Index of the wave last written to `hud.nextFoes`. */
  private previewed = -1;
  private ended = false;

  constructor() {
    super('battle');
  }

  init(data: BattleSceneData): void {
    this.sim = data.sim;
    this.onEnd = data.onEnd;
    this.unitViews.clear();
    this.enemyViews.clear();
    this.projectileViews.clear();
    this.ghost = null;
    this.ghostId = null;
    this.overlayKey = '';
    this.expressionUntil = 0;
    this.selectedUnitId = 0;
    this.selectedEnemyId = 0;
    this.previewed = -1;
    this.ended = false;
    this.pointer = { x: -1, y: -1 };
  }

  /** Level paintings load on demand; the preparation page has usually cached the file already. */
  preload(): void {
    const { scenery } = this.sim.level;
    if (!this.textures.exists(battlefieldKey(scenery))) this.load.image(sceneryKey(scenery), sceneryFile(scenery));
  }

  create(): void {
    setupCamera(this);
    this.add
      .image(STAGE_W / 2, STAGE_H / 2, paintBattlefield(this, this.sim.level.biome, this.sim.level.scenery))
      .setDisplaySize(STAGE_W, STAGE_H);

    if (!save.value.settings.reducedMotion) {
      addMotes(this, this.sim.level.scenery, { top: 60, depth: DEPTH.board, frequency: 320 });
    }
    this.effects = new Effects(this, {
      numbers: () => save.value.settings.damageNumbers,
      reduced: () => save.value.settings.reducedMotion,
    });
    this.reachOverlay = this.add.graphics().setDepth(DEPTH.board);
    this.cursor = this.add
      .rectangle(0, 0, TILE_W - 4, TILE_H - 4).setStrokeStyle(3, 0xffffff, 0.9).setDepth(DEPTH.cursor).setVisible(false);
    this.spellCursor = this.add
      .image(0, 0, 'fx/circle').setTint(ELEMENTS.fire.color).setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(DEPTH.cursor).setVisible(false);

    this.enemyCursor = this.add
      .image(0, 0, 'fx/circle').setTint(0xffdf95).setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(DEPTH.cursor).setDisplaySize(112, 42).setVisible(false);

    this.createWitch();
    this.barrier = this.add
      .image(BARRIER_X, BOARD_Y + (ROWS * TILE_H) / 2, 'fx/barrier')
      .setDisplaySize(58, ROWS * TILE_H + 70).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.effects - 2);

    this.bindSim();
    this.bindInput();
    setMood('battle');
    this.syncHud();
  }

  override update(time: number, delta: number): void {
    const speed = hud.speed.value;
    this.anims.globalTimeScale = speed;
    this.tweens.timeScale = speed;
    this.sim.advance((delta / 1000) * speed);

    this.updateUnits(time);
    this.updateEnemies(time);
    this.updateProjectiles();
    this.updateBarrier(time);
    this.updateCursor();
    if (this.expressionUntil && time > this.expressionUntil) {
      this.expressionUntil = 0;
      this.setExpression(this.restingExpression());
    }
    this.syncHud();
  }

  // ─────────────────────────────── Commands from UI ──────────────────────────────

  /** Aims with a pointer that lives outside the canvas, e.g. while dragging a card. */
  aim(x: number, y: number): void {
    this.pointer = { x, y };
  }

  /** Moves the keyboard cursor by whole tiles. */
  nudge(dRow: number, dCol: number): void {
    const tile = stageToTile(this.pointer.x, this.pointer.y) ?? { row: 2, col: 0 };
    const row = Phaser.Math.Clamp(tile.row + dRow, 0, ROWS - 1);
    const col = Phaser.Math.Clamp(tile.col + dCol, 0, COLS - 1);
    this.pointer = { x: toStageX(col + 0.5), y: BOARD_Y + (row + 0.5) * TILE_H };
  }

  /** Summons, casts or selects at the current aim. Returns whether something was placed. */
  confirm(): boolean {
    const tile = stageToTile(this.pointer.x, this.pointer.y);
    const spell = hud.selectedSpell.value;
    if (spell) {
      if (!tile) return false;
      const x = (this.pointer.x - BOARD_X) / TILE_W;
      const row = (this.pointer.y - BOARD_Y) / TILE_H - 0.5;
      if (this.sim.cast(spell, row, x)) hud.selectedSpell.value = null;
      return true;
    }
    const card = hud.selectedCard.value;
    if (card && tile) {
      const result = this.sim.summon(card, tile.row, tile.col);
      if (result === 'ok') {
        hud.selectedCard.value = null;
        this.selectUnit(null);
        return true;
      }
      if (result !== 'occupied') {
        playSfx('deny');
        showToast(result === 'mana' ? T.notEnoughMana : T.cardCooling);
        return false;
      }
      // Tapping an occupied tile switches to inspecting that minion.
      hud.selectedCard.value = null;
    }
    const unit = tile ? this.sim.unitAt(tile.row, tile.col) : null;
    // A tile can hold a minion and the enemy biting it, so the closer body wins.
    const enemy = this.enemyNear(this.pointer.x, this.pointer.y, unit);
    if (enemy) this.selectEnemy(enemy);
    else this.selectUnit(unit);
    return false;
  }

  private enemyNear(x: number, y: number, unit: Unit | null): Enemy | null {
    let best: Enemy | null = null;
    let reach = unit ? Math.min(ENEMY_TAP_RADIUS, Math.hypot(toStageX(unit.x) - x, toBodyY(unit.row) - y)) : ENEMY_TAP_RADIUS;
    for (const enemy of this.sim.enemies.values()) {
      const distance = Math.hypot(toStageX(enemy.x) - x, toBodyY(enemy.row) - y);
      if (distance >= reach) continue;
      best = enemy;
      reach = distance;
    }
    return best;
  }

  private selectEnemy(enemy: Enemy): void {
    if (enemy.id !== this.selectedEnemyId) playSfx('tap');
    this.selectedUnitId = 0;
    this.selectedEnemyId = enemy.id;
    this.syncHud();
  }

  castInstant(spell: SpellId): void {
    if (!this.sim.cast(spell)) playSfx('deny');
  }

  selectUnit(unit: Unit | null): void {
    if (unit && unit.id !== this.selectedUnitId) playSfx('tap');
    this.selectedUnitId = unit?.id ?? 0;
    this.selectedEnemyId = 0;
    this.syncHud();
  }

  // ───────────────────────────────── Setup ──────────────────────────────────

  private createWitch(): void {
    this.add.image(WITCH_X, WITCH_Y - 4, 'fx/shadow').setDisplaySize(150, 34).setAlpha(0.7).setDepth(DEPTH.actors);
    this.witch = this.add
      .image(WITCH_X, WITCH_Y, witchKey('smile')).setOrigin(0.5, 0.97).setScale(WITCH_SCALE).setDepth(DEPTH.actors + 5);
    if (save.value.settings.reducedMotion) return;
    // Breathing: stretch from the feet up.
    this.tweens.add({
      targets: this.witch, scaleY: WITCH_SCALE * 1.012, duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });
    const orb = this.add
      .image(WITCH_X - 58, WITCH_Y - 212, 'fx/glow').setTint(0xffdf95).setBlendMode(Phaser.BlendModes.ADD)
      .setDisplaySize(70, 70).setAlpha(0.35).setDepth(DEPTH.actors + 6);
    this.tweens.add({ targets: orb, alpha: 0.75, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  private restingExpression(): Expression {
    const ratio = this.sim.barrier / this.sim.maxBarrier;
    return ratio < 0.35 ? 'worried' : ratio < 0.7 ? 'serious' : 'smile';
  }

  private setExpression(expression: Expression, holdMs = 0): void {
    this.witch.setTexture(witchKey(expression));
    if (holdMs) this.expressionUntil = this.time.now + holdMs;
  }

  private bindInput(): void {
    const track = (pointer: Phaser.Input.Pointer) => {
      // The camera is static, so canvas space maps straight onto the stage (and ignores shake).
      this.pointer = { x: pointer.x / RENDER_SCALE, y: pointer.y / RENDER_SCALE };
    };
    this.input.on(Phaser.Input.Events.POINTER_MOVE, track);
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
      if (pointer.rightButtonDown()) {
        hud.selectedCard.value = null;
        hud.selectedSpell.value = null;
        this.selectUnit(null);
        return;
      }
      track(pointer);
      this.confirm();
    });
    this.input.on(Phaser.Input.Events.GAME_OUT, () => (this.pointer = { x: -1, y: -1 }));
  }

  private voice(sprite: string, sound: 'attack' | 'death'): void {
    const key = soundKey(sprite, sound);
    const volume = save.value.settings.sfx;
    const now = this.time.now;
    if (volume <= 0 || now - this.lastVoice < VOICE_GAP_MS || !this.cache.audio.exists(key)) return;
    this.lastVoice = now;
    this.sound.play(key, { volume: volume * 0.4, detune: Phaser.Math.Between(-120, 120) });
  }

  private shake(intensity: number, duration?: number): void {
    const { shake, reducedMotion } = save.value.settings;
    if (shake && !reducedMotion) this.effects.shake(intensity, duration);
  }

  private bindSim(): void {
    const { events } = this.sim;
    const fx = this.effects;

    events.on('summon', ({ unit }) => {
      const view = this.createUnitView(unit);
      const color = ELEMENTS[unit.def.element].color;
      const x = toStageX(unit.x);
      const y = toStageY(unit.row);
      fx.summonCircle(x, y, color);
      fx.burst(unit.def.element, x, y - 20, 16);
      view.container.setAlpha(0).setScale(0.6, 1.3);
      this.tweens.add({ targets: view.container, alpha: 1, scaleX: 1, scaleY: 1, duration: 300, ease: 'Back.easeOut' });
      playSfx('summon');
      hud.summonCount.value++;
      this.setExpression('happy', 900);
    });
    events.on('unitAttack', ({ unit, windup }) => this.unitViews.get(unit.id)?.act('attack', windup));
    events.on('unitHit', ({ unit, amount, tone }) => {
      this.unitViews.get(unit.id)?.flash(this.time.now);
      const [color, size] = tone === 'weak' ? ['#ff5f6e', 20] as const : tone === 'resist' ? ['#c9a9b4', 12] as const : ['#ff9a9a', 14] as const;
      fx.number(toStageX(unit.x), toBodyY(unit.row) - 10, amount, color, size);
      playSfx('hit', 90);
    });
    events.on('unitHeal', ({ unit, amount }) => {
      const x = toStageX(unit.x);
      fx.burst('light', x, toBodyY(unit.row), 6);
      fx.text(x, toBodyY(unit.row) - 16, `+${Math.round(amount)}`, '#a8f0b4', 16, 700);
      playSfx('heal', 160);
    });
    events.on('unitDied', ({ unit, recalled }) => {
      const view = this.unitViews.get(unit.id);
      this.unitViews.delete(unit.id);
      if (this.selectedUnitId === unit.id) this.selectedUnitId = 0;
      if (!view) return;
      if (recalled) {
        fx.summonCircle(toStageX(unit.x), toStageY(unit.row), 0xb9c8ff, 100);
        this.tweens.add({
          targets: view.container, alpha: 0, scaleX: 0.2, scaleY: 1.6, duration: 240,
          onComplete: () => view.container.destroy(),
        });
        playSfx('recall');
        return;
      }
      view.die(this);
      this.voice(unit.def.visual.sprite, 'death');
      this.setExpression('worried', 1200);
    });
    events.on('rebirth', ({ unit }) => {
      const view = this.unitViews.get(unit.id);
      view?.hold(true);
      view?.act('death');
      this.voice(unit.def.visual.sprite, 'death');
    });

    events.on('enemySpawn', ({ enemy }) => {
      this.createEnemyView(enemy);
      markEnemySeen(enemy.def.id);
      if (enemy.mutation) {
        // Enemies arrive just off stage, so the name is pulled back into view.
        const x = Math.min(toStageX(enemy.x), STAGE_W - 70);
        fx.text(x, toBodyY(enemy.row) - 34, MUTATION_TEXT[enemy.mutation].name, hexCss(MUTATIONS[enemy.mutation].color), 20, 1600);
      }
    });
    events.on('enemyAttack', ({ enemy }) => {
      this.enemyViews.get(enemy.id)?.act('attack', enemy.def.attackWindup);
      this.voice(enemy.def.visual.sprite, 'attack');
    });
    events.on('enemyHit', ({ enemy, amount, element, tone }) => {
      const x = toStageX(enemy.x);
      const y = toBodyY(enemy.row);
      if (tone === 'dot' && element) {
        fx.number(x, y - 6, amount, ELEMENTS[element].css, 13);
        return;
      }
      this.enemyViews.get(enemy.id)?.flash(this.time.now);
      fx.burst(element ?? 'light', x, y, 5);
      const [color, size] = HIT_NUMBER[tone];
      fx.number(x, y - 14, amount, color, size);
      playSfx('hit', 70);
    });
    events.on('enemyHeal', ({ enemy, amount }) =>
      fx.text(toStageX(enemy.x), toBodyY(enemy.row) - 14, `+${Math.round(amount)}`, '#8ff0d8', 14, 600));
    events.on('enemyDied', ({ enemy }) => {
      const view = this.enemyViews.get(enemy.id);
      this.enemyViews.delete(enemy.id);
      view?.die(this);
      this.voice(enemy.def.visual.sprite, 'death');
      if (enemy.def.boss) {
        fx.ring(toStageX(enemy.x), toBodyY(enemy.row), 260, 0xffe0a0, 800);
        this.shake(0.008, 400);
        this.setExpression('joy', 1600);
      }
    });
    events.on('enraged', ({ enemy }) => {
      fx.ring(toStageX(enemy.x), toBodyY(enemy.row), 70, 0xff5a4a);
      fx.burst('fire', toStageX(enemy.x), toBodyY(enemy.row), 14);
    });
    events.on('dodged', ({ enemy }) =>
      fx.text(toStageX(enemy.x), toBodyY(enemy.row) - 20, T.dodged, hexCss(MUTATIONS.evasive.color), 17, 600));
    events.on('revived', ({ enemy }) => {
      const x = toStageX(enemy.x);
      const y = toBodyY(enemy.row);
      fx.ring(x, y, 90, MUTATIONS.undying.color, 520);
      fx.burst('nature', x, y, 22);
      fx.text(x, y - 46, MUTATION_TEXT.undying.name, hexCss(MUTATIONS.undying.color), 20, 1000);
      playSfx('reaction', 120);
    });
    events.on('wardRaised', ({ enemy }) => {
      if (!enemy.ward) return;
      fx.ring(toStageX(enemy.x), toBodyY(enemy.row), 60, ELEMENTS[enemy.ward.element].color, 420);
    });
    events.on('wardBroken', ({ enemy, element }) => {
      const x = toStageX(enemy.x);
      const y = toBodyY(enemy.row);
      this.enemyViews.get(enemy.id)?.setWard(null);
      fx.ring(x, y, 92, ELEMENTS[element].color, 460);
      fx.burst(element, x, y, 20);
      fx.text(x, y - 50, T.wardBroken, ELEMENTS[element].css, 20, 900);
      playSfx('shatter', 90);
    });
    events.on('attuned', ({ enemy, element }) => {
      showBanner(T.attuned(ENEMY_TEXT[enemy.def.id].name, ELEMENT_TEXT[element]), 'boss');
      fx.ring(toStageX(enemy.x), toBodyY(enemy.row), 220, ELEMENTS[element].color, 760);
      fx.burst(element, toStageX(enemy.x), toBodyY(enemy.row), 34);
      playElement(element);
      this.setExpression('alert', 1400);
    });
    events.on('breach', ({ enemy, damage }) => {
      const view = this.enemyViews.get(enemy.id);
      this.enemyViews.delete(enemy.id);
      if (view) {
        this.tweens.add({
          targets: view.container, alpha: 0, scale: 0.4, duration: 260, onComplete: () => view.container.destroy(),
        });
      }
      const y = toBodyY(enemy.row);
      fx.ring(BARRIER_X, y, 110, 0xff6a7a, 520);
      fx.burst('shadow', BARRIER_X, y, 22);
      fx.text(BARRIER_X + 30, y - 20, `-${damage}`, '#ff8a94', 26, 1000);
      this.shake(0.006 + damage / 12000, 240);
      playSfx('breach');
      this.setExpression('shocked', 1400);
    });

    events.on('breath', ({ unit, length }) => {
      const reach = unit.attack.lanes === 'row' ? 0 : 1;
      for (let row = Math.max(0, unit.row - reach); row <= Math.min(ROWS - 1, unit.row + reach); row++) {
        fx.breath(unit.attack.element, toStageX(unit.x), row, length);
      }
      playElement(unit.attack.element);
    });
    events.on('chain', ({ points, element }) => {
      fx.lightning(points, element);
      playElement(element);
    });
    events.on('strike', ({ x, row, element }) => {
      fx.slash(toStageX(x), toBodyY(row), ELEMENTS[element].color);
      fx.burst(element, toStageX(x), toBodyY(row), 14);
      playElement(element);
    });
    events.on('tidal', ({ unit }) => {
      fx.tidalWave(toStageX(unit.x), unit.row, unit.attack.range, unit.attack.element);
      playElement(unit.attack.element);
    });
    events.on('impact', ({ x, row, radius, element }) => {
      const sx = toStageX(x);
      const sy = toBodyY(row);
      const color = ELEMENTS[element].color;
      if (radius > 0) {
        fx.ring(sx, sy, radius * TILE_W, color);
        fx.burst(element, sx, sy, 16);
        playElement(element);
      }
      fx.glow(sx, sy, 60 + radius * 60, color);
    });
    events.on('spores', ({ x, row, radius }) => {
      fx.ring(toStageX(x), toBodyY(row), radius * TILE_W, 0xd9a0ff, 620);
      fx.burst('shadow', toStageX(x), toBodyY(row), 26);
    });
    events.on('shockwave', ({ enemy, radius }) => {
      const actor = this.enemyViews.get(enemy.id);
      actor?.act(actor.def.anims.shockwave ? 'shockwave' : 'attack');
      fx.ring(toStageX(enemy.x), toBodyY(enemy.row), radius * TILE_W, 0xffb08a, 620);
      this.shake(0.007, 260);
      playSfx('breach');
    });
    events.on('reaction', ({ x, row, reaction }) => {
      const def = REACTIONS.find((r) => r.id === reaction)!;
      fx.text(toStageX(x), toBodyY(row) - 46, REACTION_TEXT[reaction].name, hexCss(def.color), 21, 1000);
      fx.ring(toStageX(x), toBodyY(row), 62, def.color, 340);
      playSfx('reaction', 120);
    });
    events.on('manaGain', ({ x, row, amount }) => {
      fx.text(toStageX(x), toBodyY(row) - 30, `+${amount}`, '#8fdcff', 15, 700);
      if (amount >= 15) playSfx('mana', 120);
    });
    events.on('spell', ({ spell, x, row }) => {
      this.setExpression('alert', 1100);
      if (spell === 'meteor') {
        fx.meteor(toStageX(x), BOARD_Y + (row + 0.5) * TILE_H, (SPELLS.meteor.radius ?? 1) * TILE_W, () => {
          playSfx('meteor');
          this.shake(0.012, 360);
        });
      } else if (spell === 'blizzard') {
        fx.snowstorm();
        if (!save.value.settings.reducedMotion) this.cameras.main.flash(260, 190, 230, 255);
        playSfx('frost');
      } else {
        fx.ring(BARRIER_X, STAGE_H / 2, 620, 0xfff0c0, 900);
        playSfx('starUp');
      }
    });
    events.on('waveStart', ({ index, total, bosses }) => {
      const boss = bosses[0];
      if (boss) {
        showBanner(T.bossBanner(ENEMY_TEXT[boss].name), 'boss');
        playSfx('boss');
        setMood('boss');
        this.setExpression('shocked', 1800);
      } else {
        showBanner(index + 1 === total ? T.finalWave : T.waveBanner(index + 1), 'wave');
        playSfx('wave');
        setMood('battle');
      }
    });
    events.on('ended', ({ won }) => this.finish(won));
  }

  private finish(won: boolean): void {
    if (this.ended) return;
    this.ended = true;
    hud.selectedCard.value = null;
    hud.selectedSpell.value = null;
    this.selectedUnitId = 0;
    this.selectedEnemyId = 0;
    this.setExpression(won ? 'joy' : 'worried', 60_000);
    playSfx(won ? 'win' : 'lose');
    if (won) {
      for (let i = 0; i < 10; i++) {
        this.time.delayedCall(i * 110, () =>
          this.effects.burst('light', Phaser.Math.Between(BOARD_X, STAGE_W), Phaser.Math.Between(120, 520), 12));
      }
    } else {
      this.tweens.add({ targets: this.barrier, alpha: 0, duration: 500 });
      this.shake(0.014, 600);
    }
    this.time.delayedCall(1300, () => this.onEnd(won));
  }

  // ───────────────────────────────── Actors ──────────────────────────────────

  private createUnitView(unit: Unit): ActorView {
    const actor = new ActorView(this, unit.def.visual, 'right', { barWidth: 58, barColor: 0x7fe08a, resting: 'idle' });
    actor.container.setPosition(toStageX(unit.x), toStageY(unit.row)).setDepth(DEPTH.actors + unit.row * 8);
    this.unitViews.set(unit.id, actor);
    return actor;
  }

  private createEnemyView(enemy: Enemy): void {
    const { boss } = enemy.def;
    const actor = new ActorView(this, enemy.def.visual, 'left', {
      barWidth: boss ? 120 : 54, barColor: boss ? 0xff6b8a : 0xff8f6b, resting: 'walk',
    });
    actor.container.setPosition(toStageX(enemy.x), toStageY(enemy.row)).setDepth(DEPTH.actors + enemy.row * 8 + 4);
    this.enemyViews.set(enemy.id, actor);
    this.dressEnemy(enemy, actor);
    if (enemy.mutation) actor.setMutation(enemy.mutation);
  }

  private dressEnemy(enemy: Enemy, actor: ActorView): void {
    // Bosses that change element are dyed too, so the shift reads across the board.
    actor.setElement(enemy.element, enemy.infused || !!enemy.def.attune);
    actor.setWard(enemy.ward);
  }

  /** Element the player is about to attack with: the card in hand or the inspected minion. Spells have none. */
  private aimedElement(): ElementId | null {
    if (hud.selectedSpell.value) return null;
    const card = hud.selectedCard.value;
    const attack = card ? MINIONS[card].attack : this.sim.units.get(this.selectedUnitId)?.attack;
    return !attack || attack.kind === 'mana' ? null : attack.element;
  }

  private updateUnits(time: number): void {
    for (const unit of this.sim.units.values()) {
      const actor = this.unitViews.get(unit.id);
      if (!actor) continue;
      actor.setHealth(unit.hp / unit.maxHp);
      actor.updateTint(time, unit.statuses);
      actor.setFrozen(unit.statuses.has('stun'));
      if (unit.reborn && unit.egg <= 0 && actor.held) {
        actor.hold(false);
        this.effects.burst('fire', toStageX(unit.x), toBodyY(unit.row), 24);
      }
      const { hover } = unit.def.visual;
      if (hover) actor.sprite.y = -hover + Math.sin(time / 420 + unit.id) * 4;
    }
  }

  private updateEnemies(time: number): void {
    const aimed = this.aimedElement();
    const selected = this.sim.enemies.get(this.selectedEnemyId);
    this.enemyCursor.setVisible(!!selected);
    if (selected) this.enemyCursor.setPosition(toStageX(selected.x), toStageY(selected.row));
    for (const enemy of this.sim.enemies.values()) {
      const actor = this.enemyViews.get(enemy.id);
      if (!actor) continue;
      actor.container.x = toStageX(enemy.x);
      actor.setHealth(enemy.hp / enemy.maxHp);
      this.dressEnemy(enemy, actor);
      actor.setMatchup(aimed && this.sim.affinityTo(enemy, aimed));
      actor.updateTint(time, enemy.statuses);
      actor.setFrozen(enemy.statuses.has('freeze') || enemy.statuses.has('stun'));
    }
  }

  private updateProjectiles(): void {
    for (const p of this.sim.projectiles.values()) {
      let image = this.projectileViews.get(p.id);
      if (p.blade) {
        this.updateBlade(p, image);
        continue;
      }
      if (!image) {
        image = this.add
          .image(0, 0, 'fx/glow').setTint(ELEMENTS[p.element].color).setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(DEPTH.projectiles).setDisplaySize(p.splash ? 58 : 42, p.splash ? 58 : 42);
        this.projectileViews.set(p.id, image);
        if (!p.hostile) playElement(p.element);
      }
      const lift = p.arc ? Math.sin(p.progress * Math.PI) * 95 : 0;
      image.setPosition(toStageX(p.x), toBodyY(p.row) - lift);
      this.effects.trail(p.element, image.x, image.y);
    }
    for (const [id, image] of this.projectileViews) {
      if (this.sim.projectiles.has(id)) continue;
      image.destroy();
      this.projectileViews.delete(id);
    }
  }

  /** Ảnh Long's scythe: it swings wide, turns along its path and leaves shadows behind. */
  private updateBlade(p: Projectile, existing: Phaser.GameObjects.Image | undefined): void {
    // Some blades swing over the target line and some under it.
    const swing = Math.sin(p.progress * Math.PI) * (p.id % 2 ? 46 : -46);
    const x = toStageX(p.x);
    const y = toBodyY(p.row) + swing;
    if (!existing) {
      const image = this.add
        .image(x, y, 'fx/blade').setTint(ELEMENTS[p.element].color).setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(DEPTH.projectiles).setDisplaySize(64, 64)
        .setRotation(Math.atan2(toBodyY(p.targetRow) - y, toStageX(p.targetX) - x));
      this.projectileViews.set(p.id, image);
      this.effects.glow(x, y, 90, ELEMENTS[p.element].color);
      playElement(p.element);
      return;
    }
    const dx = x - existing.x;
    const dy = y - existing.y;
    if (Math.hypot(dx, dy) > 0.5) existing.setRotation(Math.atan2(dy, dx));
    existing.setPosition(x, y);
    this.effects.afterimage(existing);
    this.effects.trail(p.element, x, y);
  }

  private updateBarrier(time: number): void {
    if (this.ended) return;
    const ratio = this.sim.barrier / this.sim.maxBarrier;
    const color = Phaser.Display.Color.Interpolate.ColorWithColor(
      Phaser.Display.Color.ValueToColor(0xff5a6e), Phaser.Display.Color.ValueToColor(0x7fdcff), 100, ratio * 100,
    );
    this.barrier.setTint(Phaser.Display.Color.GetColor(color.r, color.g, color.b));
    this.barrier.alpha = 0.55 + Math.sin(time / 600) * 0.12;
  }

  // ───────────────────────────────── Cursor ──────────────────────────────────

  private updateCursor(): void {
    const card = hud.selectedCard.value;
    const spell = hud.selectedSpell.value;
    const tile = stageToTile(this.pointer.x, this.pointer.y);

    this.spellCursor.setVisible(!!spell && !!tile);
    if (spell && tile) {
      const size = (SPELLS[spell].radius ?? 1) * TILE_W * 2;
      this.spellCursor.setPosition(this.pointer.x, this.pointer.y).setDisplaySize(size, size * 0.94);
    }

    const showTile = !!tile && !spell;
    this.cursor.setVisible(showTile);
    const occupied = tile ? this.sim.unitAt(tile.row, tile.col) : null;
    if (showTile) {
      this.cursor.setPosition(toStageX(tile.col + 0.5), BOARD_Y + (tile.row + 0.5) * TILE_H);
      this.cursor.setStrokeStyle(3, card && occupied ? 0xff7a86 : card ? 0xffdf95 : 0xffffff, card ? 0.95 : 0.35);
    }

    this.updateGhost(card, card && tile && !occupied ? tile : null);

    const selected = this.sim.units.get(this.selectedUnitId);
    if (card && tile && !occupied) this.drawReach(MINIONS[card].attack, tile.row, tile.col);
    else if (selected) this.drawReach(selected.attack, selected.row, selected.col);
    else this.drawReach(null, 0, 0);
  }

  private updateGhost(card: MinionId | null, tile: { row: number; col: number } | null): void {
    if (card !== this.ghostId) {
      this.ghost?.destroy();
      this.ghost = null;
      this.ghostId = card;
      if (card) {
        const actor = new ActorView(this, MINIONS[card].visual, 'right', { barWidth: 1, barColor: 0, resting: 'idle' });
        // Only the sprite is needed; lift it out of its container.
        actor.container.remove(actor.sprite);
        actor.container.destroy();
        this.ghost = this.add.existing(actor.sprite).setAlpha(0.6).setDepth(DEPTH.actors + 45);
      }
    }
    this.ghost?.setVisible(!!tile);
    if (this.ghost && card && tile) {
      this.ghost.setPosition(toStageX(tile.col + 0.5), toStageY(tile.row) - (MINIONS[card].visual.hover ?? 0));
    }
  }

  /** Highlights reachable tiles; redrawn only when the subject changes. */
  private drawReach(attack: AttackDef | null, row: number, col: number): void {
    const key = attack ? `${attack.kind}/${attack.range}/${attack.lanes}/${row}/${col}` : '';
    if (key === this.overlayKey) return;
    this.overlayKey = key;
    const g = this.reachOverlay.clear();
    if (!attack || attack.kind === 'mana') return;
    g.fillStyle(ELEMENTS[attack.element].color, 0.24);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const dr = Math.abs(r - row);
        const inside =
          attack.lanes === 'any' ||
          ((attack.lanes === 'row' ? dr === 0 : dr <= 1) && c >= col && c - col - 0.5 <= attack.range - 0.4);
        if (inside) g.fillRoundedRect(BOARD_X + c * TILE_W + 3, BOARD_Y + r * TILE_H + 3, TILE_W - 6, TILE_H - 6, 9);
      }
    }
  }

  // ─────────────────────────────────── HUD ─────────────────────────────────────

  private syncHud(): void {
    const { sim } = this;
    hud.mana.value = Math.floor(sim.mana);
    hud.manaPulse.value = sim.manaPulse;
    hud.manaCountdown.value = Math.max(0, Math.ceil(sim.manaTimer));
    hud.barrier.value = Math.ceil(sim.barrier);
    hud.maxBarrier.value = sim.maxBarrier;
    hud.wave.value = Math.max(0, sim.waveIndex + 1);
    hud.totalWaves.value = sim.totalWaves;
    hud.canCallWave.value = sim.canCallWave;
    hud.countdown.value = sim.canCallWave ? Math.max(0, Math.ceil(sim.waveTimer)) : null;
    hud.traits.value = sim.traitCounts;

    const cooldowns: Partial<Record<MinionId | SpellId, number>> = {};
    for (const [id, left] of sim.cardCooldowns) cooldowns[id] = quantize(left / MINIONS[id].cooldown);
    for (const [id, left] of sim.spellCooldowns) cooldowns[id] = quantize(left / SPELLS[id].cooldown);
    if (!sameRecord(cooldowns, hud.cooldowns.value)) hud.cooldowns.value = cooldowns;

    if (this.previewed !== sim.waveIndex + 1) {
      this.previewed = sim.waveIndex + 1;
      const next = sim.waveAt(this.previewed);
      hud.nextFoes.value = next ? foesIn([next]) : [];
      hud.nextMutants.value = next ? tallyMutations(sim.mutantsAt(this.previewed).map(({ mutation }) => mutation)) : [];
    }
    this.syncEnemyPanel();

    const unit = sim.units.get(this.selectedUnitId);
    const previous = hud.unit.value;
    if (!unit) {
      if (previous) hud.unit.value = null;
      return;
    }
    const next = {
      id: unit.id, minion: unit.def.id,
      hp: Math.ceil(unit.hp), maxHp: unit.maxHp, power: Math.round(sim.powerOf(unit)),
      bonusPercent: Math.round(unit.bonus.power * 100), refund: sim.recallRefund(unit),
      priority: unit.priority, x: toStageX(unit.x), y: BOARD_Y + unit.row * TILE_H,
    };
    if (!previous || !sameRecord(next, previous)) hud.unit.value = next;
  }

  private syncEnemyPanel(): void {
    const enemy = this.sim.enemies.get(this.selectedEnemyId);
    const previous = hud.enemy.value;
    if (!enemy) {
      if (previous) hud.enemy.value = null;
      return;
    }
    const next = {
      id: enemy.id, enemy: enemy.def.id, element: enemy.element, infused: enemy.infused, mutation: enemy.mutation,
      hp: Math.ceil(enemy.hp), maxHp: enemy.maxHp, ward: enemy.ward?.element ?? null, wardHp: Math.ceil(enemy.ward?.hp ?? 0),
    };
    if (!previous || !sameRecord(next, previous)) hud.enemy.value = next;
  }
}

const tallyMutations = (mutations: MutationId[]): { id: MutationId; count: number }[] =>
  MUTATION_ORDER.map((id) => ({ id, count: mutations.filter((other) => other === id).length })).filter(({ count }) => count > 0);

const quantize = (ratio: number): number => Math.ceil(ratio * 50) / 50;

function sameRecord<T extends object>(a: T, b: T): boolean {
  const keys = Object.keys(a) as (keyof T)[];
  return keys.length === Object.keys(b).length && keys.every((key) => a[key] === b[key]);
}
