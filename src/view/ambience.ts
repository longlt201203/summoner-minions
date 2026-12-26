import Phaser from 'phaser';
import { STAGE_H, STAGE_W } from '../core/constants';
import { SCENERY, type SceneryId } from '../data/scenery';

/** Slow drifting lights that bring a painted scene to life. */
export function addMotes(scene: Phaser.Scene, scenery: SceneryId, options: { top: number; depth: number; frequency: number }): void {
  scene.add
    .particles(0, 0, 'fx/glow', {
      x: { min: 0, max: STAGE_W }, y: { min: options.top, max: STAGE_H },
      lifespan: { min: 4000, max: 8000 }, speedY: { min: -26, max: -8 }, speedX: { min: -12, max: 12 },
      scale: { min: 0.05, max: 0.14 }, alpha: { onEmit: () => 0, onUpdate: (_p, _k, t) => Math.sin(t * Math.PI) * 0.9 },
      tint: SCENERY[scenery].mote, blendMode: Phaser.BlendModes.ADD, frequency: options.frequency,
    })
    .setDepth(options.depth);
}
