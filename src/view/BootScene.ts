import Phaser from 'phaser';
import { animKey, SPRITES, type AnimName } from '../data/sprites';
import { sceneryFile, sceneryKey, TITLE_SCENERY } from '../data/scenery';
import type { Expression } from '../i18n/dialogues';
import { loadFailed, loadProgress } from '../state/store';
import { paintEffects } from './painter';

export const EXPRESSIONS: Expression[] = ['smile', 'happy', 'serious', 'alert', 'worried', 'shocked', 'gentle', 'joy'];
export const witchKey = (expression: Expression): string => `witch/${expression}`;
export const soundKey = (sprite: string, sound: 'attack' | 'death'): string => `voice/${sprite}/${sound}`;

/** Loads every sheet listed in the generated manifest and builds the shared animations. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  preload(): void {
    this.load.on(Phaser.Loader.Events.PROGRESS, (value: number) => (loadProgress.value = value));
    this.load.on(Phaser.Loader.Events.FILE_LOAD_ERROR, (file: { type: string }) => {
      // Missing voices are survivable; missing art is not.
      if (file.type !== 'audio') loadFailed.value = true;
    });

    const queued = new Set<string>();
    for (const [key, sprite] of Object.entries(SPRITES)) {
      for (const anim of Object.values(sprite.anims)) {
        if (queued.has(anim.file)) continue;
        queued.add(anim.file);
        this.load.spritesheet(anim.file, anim.file, { frameWidth: sprite.frameWidth, frameHeight: sprite.frameHeight });
      }
      if (sprite.sounds) {
        this.load.audio(soundKey(key, 'attack'), sprite.sounds.attack);
        this.load.audio(soundKey(key, 'death'), sprite.sounds.death);
      }
    }
    this.load.image(sceneryKey(TITLE_SCENERY), sceneryFile(TITLE_SCENERY));
    for (const expression of EXPRESSIONS) this.load.image(witchKey(expression), `main-character/${expression}.png`);
  }

  create(): void {
    if (loadFailed.value) return;
    for (const [key, sprite] of Object.entries(SPRITES)) {
      for (const [name, anim] of Object.entries(sprite.anims)) {
        const filter = sprite.smooth ? Phaser.Textures.FilterMode.LINEAR : Phaser.Textures.FilterMode.NEAREST;
        this.textures.get(anim.file).setFilter(filter);
        this.anims.create({
          key: animKey(key, name as AnimName),
          frames: this.anims.generateFrameNumbers(anim.file, { start: anim.start, end: anim.end }),
          frameRate: anim.fps,
          repeat: anim.loop ? -1 : 0,
        });
      }
    }
    paintEffects(this);
    // Wait until Phaser has marked this scene as running, so it can be stopped cleanly.
    this.events.once(Phaser.Scenes.Events.CREATE, () => this.game.events.emit('assets-ready'));
  }
}
