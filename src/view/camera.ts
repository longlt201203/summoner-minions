import type Phaser from 'phaser';
import { RENDER_SCALE, STAGE_H, STAGE_W } from '../core/constants';

/** Maps the 1280x720 stage onto the higher-resolution canvas. */
export function setupCamera(scene: Phaser.Scene): void {
  scene.cameras.main.setZoom(RENDER_SCALE).centerOn(STAGE_W / 2, STAGE_H / 2);
}
