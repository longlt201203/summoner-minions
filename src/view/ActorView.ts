import Phaser from 'phaser';
import type { ElementId, MutationId, StatusId, VisualDef } from '../core/types';
import { ELEMENTS } from '../data/elements';
import { isResisted, isWeak } from '../data/enemies';
import { MUTATIONS } from '../data/mutations';
import { animKey, spriteDef, type AnimName, type SpriteDef } from '../data/sprites';
import { elementBadgeKey, mutationBadgeKey } from './painter';

const STATUS_TINT: [StatusId, number][] = [
  ['freeze', 0x7cc8ff], ['stun', 0xb8b2c8], ['burn', 0xffa27a], ['poison', 0xb0f08a], ['chill', 0xb6e2ff], ['weaken', 0xd9c3ff],
];
const FLASH_MS = 70;
const BADGE_SIZE = 22;
/** How far an infusion pulls the sprite toward its element's color. */
const INFUSION_TINT = 0.6;
const MUTANT_SCALE = 1.15;

/** Sprite, ground shadow and health bar for one combatant. */
export class ActorView {
  readonly container: Phaser.GameObjects.Container;
  readonly sprite: Phaser.GameObjects.Sprite;
  /** Local y just above the body, where bars and icons sit. */
  readonly topY: number;
  readonly def: SpriteDef;

  private readonly visual: VisualDef;
  private readonly barBack: Phaser.GameObjects.Rectangle;
  private readonly barFill: Phaser.GameObjects.Rectangle;
  private readonly barWidth: number;
  private baseTint: number;
  private badge: Phaser.GameObjects.Image | null = null;
  private badgeElement: ElementId | null = null;
  private mutation: Phaser.GameObjects.Image[] = [];
  private ward: { bubble: Phaser.GameObjects.Image; bar: Phaser.GameObjects.Rectangle } | null = null;
  private flashUntil = 0;
  private tintState = -1;
  /** True while the last one-shot must stay on its final frame. */
  held = false;

  constructor(
    scene: Phaser.Scene, visual: VisualDef, facing: 'left' | 'right',
    options: { barWidth: number; barColor: number; resting: AnimName },
  ) {
    this.visual = visual;
    this.def = spriteDef(visual.sprite);
    const { def } = this;
    const flip = def.facing !== facing;
    const hover = visual.hover ?? 0;
    this.baseTint = visual.tint ?? 0xffffff;
    this.resting = options.resting;

    this.sprite = scene.add
      .sprite(0, -hover, def.anims[options.resting]!.file, def.anims[options.resting]!.start)
      .setOrigin(flip ? 1 - def.originX : def.originX, def.originY)
      .setFlipX(flip)
      .setScale(visual.scale);
    this.topY = -hover - (def.originY * def.frameHeight - def.bounds.y) * visual.scale - 8;

    const children: Phaser.GameObjects.GameObject[] = [];
    if (!def.bakedShadow) {
      const width = Math.min(120, def.bounds.w * visual.scale * 0.8);
      children.push(scene.add.image(0, 0, 'fx/shadow').setDisplaySize(width, width * 0.3).setAlpha(0.6));
    }
    this.barWidth = options.barWidth;
    this.barBack = scene.add.rectangle(0, this.topY, options.barWidth + 4, 8, 0x0d0f2e, 0.85).setVisible(false);
    this.barFill = scene.add
      .rectangle(-options.barWidth / 2, this.topY, options.barWidth, 4, options.barColor)
      .setOrigin(0, 0.5)
      .setVisible(false);
    children.push(this.sprite, this.barBack, this.barFill);
    this.container = scene.add.container(0, 0, children);

    this.sprite.on(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
      if (!this.held) this.rest();
    });
    this.rest();
    // Desynchronize identical neighbours.
    this.sprite.anims.setProgress(Math.random());
  }

  private readonly resting: AnimName;

  rest(): void {
    this.sprite.anims.timeScale = 1;
    this.sprite.play(animKey(this.visual.sprite, this.resting), true);
  }

  /** Plays a one-shot; when `windup` is given the impact frame lands exactly that many seconds in. */
  act(anim: AnimName, windup?: number): void {
    const def = this.def.anims[anim];
    if (!def) return;
    this.sprite.play(animKey(this.visual.sprite, anim));
    this.sprite.anims.timeScale = windup && def.impact ? Phaser.Math.Clamp(def.impact / def.fps / windup, 0.4, 3) : 1;
  }

  setHealth(ratio: number): void {
    const visible = ratio < 0.999 && ratio > 0;
    this.barBack.setVisible(visible);
    this.barFill.setVisible(visible).setDisplaySize(Math.max(1, this.barWidth * ratio), 4);
  }

  /** Shows the enemy's element beside its health bar; infusions also dye the body. */
  setElement(element: ElementId | null, dye: boolean): void {
    if (element === this.badgeElement) return;
    this.badgeElement = element;
    this.badge?.destroy();
    this.badge = null;
    if (!element) return;
    this.badge = this.container.scene.add
      .image(-this.barWidth / 2 - 13, this.topY, elementBadgeKey(element)).setDisplaySize(BADGE_SIZE, BADGE_SIZE);
    this.container.add(this.badge);
    if (dye) {
      const { ValueToColor, Interpolate, GetColor } = Phaser.Display.Color;
      const mixed = Interpolate.ColorWithColor(ValueToColor(0xffffff), ValueToColor(ELEMENTS[element].color), 100, INFUSION_TINT * 100);
      this.baseTint = GetColor(mixed.r, mixed.g, mixed.b);
    }
  }

  /** Marks a mutant: a larger body, a glow at its feet and a badge right of the health bar. */
  setMutation(mutation: MutationId): void {
    const { scene } = this.container;
    const width = Math.max(96, this.def.bounds.w * this.visual.scale * 1.3);
    const glow = scene.add
      .image(0, 0, 'fx/glow').setTint(MUTATIONS[mutation].color).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(width, width * 0.42);
    const badge = scene.add
      .image(this.barWidth / 2 + 14, this.topY, mutationBadgeKey(mutation)).setDisplaySize(BADGE_SIZE + 4, BADGE_SIZE + 4);
    this.container.addAt(glow, 0).add(badge).setScale(MUTANT_SCALE);
    this.mutation = [glow, badge];
  }

  /** Swells the badge when the attack being aimed is strong here, and fades it when it is not. */
  setMatchup(multiplier: number | null): void {
    if (!this.badge) return;
    const weak = multiplier !== null && isWeak(multiplier);
    const size = weak ? BADGE_SIZE * 1.6 : BADGE_SIZE;
    this.badge.setDisplaySize(size, size).setAlpha(multiplier !== null && isResisted(multiplier) ? 0.4 : 1);
  }

  /** Elemental shield: a colored bubble and a bar above the health bar. */
  setWard(ward: { element: ElementId; hp: number; max: number } | null): void {
    if (!ward) {
      this.ward?.bubble.destroy();
      this.ward?.bar.destroy();
      this.ward = null;
      return;
    }
    const { color } = ELEMENTS[ward.element];
    if (!this.ward) {
      const { scene } = this.container;
      const height = Math.max(64, -this.topY * 1.15);
      const bubble = scene.add
        .image(0, this.topY / 2, 'fx/ring').setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.7).setDisplaySize(height * 1.05, height);
      const bar = scene.add.rectangle(-this.barWidth / 2, this.topY - 8, this.barWidth, 5, 0xffffff).setOrigin(0, 0.5);
      this.container.add([bubble, bar]);
      this.ward = { bubble, bar };
    }
    this.ward.bubble.setTint(color);
    this.ward.bar.setFillStyle(color).setDisplaySize(Math.max(1, (this.barWidth * ward.hp) / ward.max), 5);
  }

  flash(now: number): void {
    this.flashUntil = now + FLASH_MS;
  }

  /** Applies the hit flash or the most important status color, touching the sprite only on change. */
  updateTint(now: number, statuses: ReadonlyMap<StatusId, unknown>): void {
    if (now < this.flashUntil) {
      if (this.tintState === -2) return;
      this.tintState = -2;
      this.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
      return;
    }
    const tint = STATUS_TINT.find(([id]) => statuses.has(id))?.[1] ?? this.baseTint;
    if (tint === this.tintState) return;
    this.tintState = tint;
    this.sprite.setTint(tint).setTintMode(Phaser.TintModes.MULTIPLY);
  }

  setFrozen(frozen: boolean): void {
    if (frozen && !this.sprite.anims.isPaused) this.sprite.anims.pause();
    else if (!frozen && this.sprite.anims.isPaused) this.sprite.anims.resume();
  }

  /** Plays the death animation (or a fade for sprites without one), then destroys the view. */
  die(scene: Phaser.Scene): void {
    this.setHealth(0);
    this.setWard(null);
    this.badge?.setVisible(false);
    for (const image of this.mutation) image.setVisible(false);
    this.updateTint(Infinity, new Map());
    this.setFrozen(false);
    this.held = true;
    const fade = (delay: number) =>
      scene.tweens.add({ targets: this.container, alpha: 0, delay, duration: 320, onComplete: () => this.container.destroy() });
    if (!this.def.anims.death) {
      scene.tweens.add({ targets: this.sprite, y: this.sprite.y - 30, scale: this.sprite.scale * 0.6, duration: 380 });
      fade(60);
      return;
    }
    this.act('death');
    this.sprite.anims.timeScale = 1.5;
    this.sprite.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => fade(120));
  }

  /** Keeps the current one-shot on its last frame until released (used by the phoenix egg). */
  hold(held: boolean): void {
    this.held = held;
    if (!held) this.rest();
  }
}
