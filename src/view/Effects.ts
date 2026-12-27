import Phaser from 'phaser';
import { TILE_H, TILE_W, toBodyY, toStageX, toStageY } from '../core/constants';
import type { ElementId } from '../core/types';
import { ELEMENTS } from '../data/elements';

const FONT = '"Philosopher", sans-serif';
export const DEPTH = { board: 1, cursor: 3, actors: 10, projectiles: 60, effects: 70, text: 90 } as const;

const PARTICLE: Record<ElementId, { texture: string; gravityY: number; scale: number; spin: boolean }> = {
  fire: { texture: 'fx/dot', gravityY: -260, scale: 0.75, spin: false },
  water: { texture: 'fx/dot', gravityY: 340, scale: 0.6, spin: false },
  frost: { texture: 'fx/shard', gravityY: 120, scale: 0.6, spin: true },
  nature: { texture: 'fx/leaf', gravityY: 160, scale: 0.6, spin: true },
  storm: { texture: 'fx/star', gravityY: 0, scale: 0.6, spin: true },
  light: { texture: 'fx/star', gravityY: -80, scale: 0.55, spin: true },
  shadow: { texture: 'fx/dot', gravityY: -60, scale: 0.8, spin: false },
};
const ADDITIVE = new Set<ElementId>(['fire', 'storm', 'light', 'shadow']);
const MAX_FLOATING_TEXT = 48;

interface Options {
  numbers: () => boolean;
  reduced: () => boolean;
}

/** Shared pools for particles, text and shockwaves. Nothing here affects the simulation. */
export class Effects {
  private readonly scene: Phaser.Scene;
  private readonly options: Options;
  private readonly bursts = {} as Record<ElementId, Phaser.GameObjects.Particles.ParticleEmitter>;
  private readonly trails = {} as Record<ElementId, Phaser.GameObjects.Particles.ParticleEmitter>;
  private readonly texts: Phaser.GameObjects.Text[] = [];
  private nextText = 0;

  constructor(scene: Phaser.Scene, options: Options) {
    this.scene = scene;
    this.options = options;
    for (const id of Object.keys(PARTICLE) as ElementId[]) {
      const look = PARTICLE[id];
      const blendMode = ADDITIVE.has(id) ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL;
      const tint = ELEMENTS[id].color;
      this.bursts[id] = scene.add
        .particles(0, 0, look.texture, {
          emitting: false, tint, blendMode, maxAliveParticles: 160,
          lifespan: { min: 260, max: 620 }, speed: { min: 40, max: 190 }, angle: { min: 0, max: 360 },
          gravityY: look.gravityY, scale: { start: look.scale, end: 0 }, alpha: { start: 1, end: 0.2 },
          ...(look.spin ? { rotate: { min: 0, max: 360 } } : {}),
        })
        .setDepth(DEPTH.effects);
      this.trails[id] = scene.add
        .particles(0, 0, look.texture, {
          emitting: false, tint, blendMode, maxAliveParticles: 120,
          lifespan: 280, speed: { min: 4, max: 26 }, scale: { start: look.scale * 0.65, end: 0 }, alpha: { start: 0.8, end: 0 },
        })
        .setDepth(DEPTH.projectiles - 1);
    }
  }

  burst(element: ElementId, x: number, y: number, count = 10): void {
    this.bursts[element].emitParticleAt(x, y, this.options.reduced() ? Math.ceil(count / 3) : count);
  }

  trail(element: ElementId, x: number, y: number): void {
    if (!this.options.reduced()) this.trails[element].emitParticleAt(x, y, 1);
  }

  ring(x: number, y: number, radiusX: number, color: number, duration = 380): void {
    const ring = this.scene.add
      .image(x, y, 'fx/ring')
      .setTint(color).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.effects).setDisplaySize(20, 14);
    this.scene.tweens.add({
      targets: ring, displayWidth: radiusX * 2, displayHeight: radiusX * 1.6, alpha: 0, duration, ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  glow(x: number, y: number, size: number, color: number, duration = 260): void {
    const glow = this.scene.add
      .image(x, y, 'fx/glow')
      .setTint(color).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.effects).setDisplaySize(size, size);
    this.scene.tweens.add({
      targets: glow, alpha: 0, displayWidth: size * 1.5, displayHeight: size * 1.5, duration, onComplete: () => glow.destroy(),
    });
  }

  summonCircle(x: number, y: number, color: number, size = 130): void {
    const circle = this.scene.add
      .image(x, y, 'fx/circle')
      .setTint(color).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.actors - 1).setDisplaySize(size * 0.3, size * 0.12);
    // Flattened to lie on the ground, so it pulses instead of rotating.
    this.scene.tweens.add({ targets: circle, displayWidth: size, displayHeight: size * 0.4, duration: 240, ease: 'Back.easeOut' });
    this.scene.tweens.add({ targets: circle, alpha: 0, delay: 460, duration: 320, onComplete: () => circle.destroy() });
    const beam = this.scene.add
      .rectangle(x, y, size * 0.55, 220, color, 0.4)
      .setOrigin(0.5, 1).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.effects);
    this.scene.tweens.add({ targets: beam, scaleX: 0, alpha: 0, duration: 420, ease: 'Cubic.easeIn', onComplete: () => beam.destroy() });
  }

  breath(element: ElementId, x: number, row: number, tiles: number): void {
    const y = toBodyY(row);
    const count = this.options.reduced() ? 8 : 26;
    for (let i = 0; i < count; i++) {
      const t = Math.random();
      const spread = 6 + t * 26;
      this.burst(element, x + 34 + t * (tiles * TILE_W - 40), y + (Math.random() - 0.5) * 2 * spread, 1);
    }
    const color = ELEMENTS[element].color;
    const cone = this.scene.add
      .triangle(x + 30, y, 0, 40, tiles * TILE_W - 20, 0, tiles * TILE_W - 20, 80, color, 0.4)
      .setOrigin(0, 0.5).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.effects - 1);
    this.scene.tweens.add({ targets: cone, alpha: 0, duration: 340, onComplete: () => cone.destroy() });
  }

  tidalWave(x: number, row: number, tiles: number, element: ElementId): void {
    const { color } = ELEMENTS[element];
    for (let lane = Math.max(0, row - 1); lane <= Math.min(4, row + 1); lane++) {
      const crest = this.scene.add
        .ellipse(x, toStageY(lane) - 18, 34, TILE_H * 0.8, color, 0.55)
        .setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.effects);
      this.scene.tweens.add({
        targets: crest, x: x + tiles * TILE_W, scaleX: 1.8, alpha: 0, duration: 520, ease: 'Quad.easeOut',
        onUpdate: () => this.trail(element, crest.x, crest.y + (Math.random() - 0.5) * 60),
        onComplete: () => crest.destroy(),
      });
    }
  }

  lightning(points: { x: number; row: number }[], element: ElementId): void {
    if (points.length < 2) return;
    const g = this.scene.add.graphics().setDepth(DEPTH.effects).setBlendMode(Phaser.BlendModes.ADD);
    const color = ELEMENTS[element].color;
    for (const [width, tint, alpha] of [[8, color, 0.35], [2.5, 0xffffff, 1]] as const) {
      g.lineStyle(width, tint, alpha);
      g.beginPath();
      points.forEach((point, i) => {
        const x = toStageX(point.x);
        const y = toBodyY(point.row);
        const previous = points[i - 1];
        if (!previous) {
          g.moveTo(x, y);
          return;
        }
        const px = toStageX(previous.x);
        const py = toBodyY(previous.row);
        for (let k = 1; k < 5; k++) {
          const t = k / 5;
          g.lineTo(px + (x - px) * t + (Math.random() - 0.5) * 22, py + (y - py) * t + (Math.random() - 0.5) * 22);
        }
        g.lineTo(x, y);
      });
      g.strokePath();
    }
    for (const point of points.slice(1)) this.burst(element, toStageX(point.x), toBodyY(point.row), 5);
    this.scene.tweens.add({ targets: g, alpha: 0, duration: 220, onComplete: () => g.destroy() });
  }

  /** Fading copy left behind by a shadow blade. */
  afterimage(blade: Phaser.GameObjects.Image): void {
    if (this.options.reduced()) return;
    const ghost = this.scene.add
      .image(blade.x, blade.y, 'fx/blade').setTint(blade.tintTopLeft).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.4)
      .setDepth(DEPTH.projectiles - 1).setRotation(blade.rotation).setDisplaySize(blade.displayWidth, blade.displayHeight);
    this.scene.tweens.add({
      targets: ghost, alpha: 0, scale: ghost.scale * 0.5, duration: 240, onComplete: () => ghost.destroy(),
    });
  }

  slash(x: number, y: number, color: number): void {
    const g = this.scene.add.graphics({ x, y }).setDepth(DEPTH.effects).setBlendMode(Phaser.BlendModes.ADD);
    for (const angle of [-0.7, 0.75]) {
      const dx = Math.cos(angle) * 48;
      const dy = Math.sin(angle) * 48;
      g.lineStyle(7, color, 0.8).lineBetween(-dx, -dy, dx, dy);
      g.lineStyle(2, 0xffffff, 1).lineBetween(-dx, -dy, dx, dy);
    }
    g.setScale(0.3);
    this.scene.tweens.add({ targets: g, scale: 1.15, alpha: 0, duration: 280, ease: 'Cubic.easeOut', onComplete: () => g.destroy() });
  }

  meteor(x: number, y: number, radius: number, onImpact: () => void): void {
    const color = ELEMENTS.fire.color;
    const head = this.scene.add
      .image(x + 360, y - 620, 'fx/glow')
      .setTint(color).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.effects).setDisplaySize(150, 150);
    const core = this.scene.add
      .image(head.x, head.y, 'fx/star').setTint(0xfff0c8).setDepth(DEPTH.effects).setDisplaySize(74, 74);
    this.scene.tweens.add({
      targets: [head, core], x, y, duration: 260, ease: 'Quad.easeIn',
      onUpdate: () => {
        core.rotation += 0.4;
        this.burst('fire', head.x, head.y, 3);
      },
      onComplete: () => {
        head.destroy();
        core.destroy();
        this.glow(x, y, radius * 2.4, 0xffd9a0, 420);
        this.ring(x, y, radius * 1.15, color, 520);
        this.burst('fire', x, y, 46);
        onImpact();
      },
    });
  }

  snowstorm(): void {
    const count = this.options.reduced() ? 30 : 130;
    for (let i = 0; i < count; i++) {
      this.scene.time.delayedCall(Math.random() * 700, () =>
        this.bursts.frost.emitParticleAt(toStageX(Math.random() * 9), toStageY(Math.random() * 5 - 0.8), 1));
    }
  }

  number(x: number, y: number, value: number, color: string, size = 18): void {
    if (this.options.numbers()) this.text(x + (Math.random() - 0.5) * 26, y, String(Math.max(1, Math.round(value))), color, size, 560, 34);
  }

  text(x: number, y: number, content: string, color: string, size: number, duration = 900, rise = 42): void {
    let label = this.texts[this.nextText];
    if (!label) {
      label = this.scene.add
        .text(0, 0, '', { fontFamily: FONT, fontStyle: '700', stroke: '#0d0f2e', strokeThickness: 5, resolution: 2 })
        .setOrigin(0.5).setDepth(DEPTH.text);
      this.texts[this.nextText] = label;
    }
    this.nextText = (this.nextText + 1) % MAX_FLOATING_TEXT;
    this.scene.tweens.killTweensOf(label);
    label.setFontSize(size).setColor(color).setText(content).setPosition(x, y).setAlpha(1).setScale(0.6).setVisible(true);
    this.scene.tweens.add({ targets: label, scale: 1, duration: 110, ease: 'Back.easeOut' });
    this.scene.tweens.add({ targets: label, y: y - rise, duration, ease: 'Cubic.easeOut' });
    this.scene.tweens.add({ targets: label, alpha: 0, delay: duration * 0.6, duration: duration * 0.4 });
  }

  shake(intensity: number, duration = 180): void {
    this.scene.cameras.main.shake(duration, intensity);
  }
}
