import Phaser from 'phaser';
import { STAGE_H, STAGE_W } from '../core/constants';
import { MINIONS } from '../data/minions';
import { sceneryKey, TITLE_SCENERY } from '../data/scenery';
import { minions, save } from '../state/store';
import { addMotes } from './ambience';
import { ActorView } from './ActorView';
import { setupCamera } from './camera';

/** Living backdrop behind every menu: night valley, drifting motes, unlocked minions resting in the meadow. */
export class MenuScene extends Phaser.Scene {
  constructor() {
    super('menu');
  }

  create(): void {
    setupCamera(this);
    const reduced = save.value.settings.reducedMotion;
    this.anims.globalTimeScale = 1;
    this.add.image(STAGE_W / 2, STAGE_H / 2, sceneryKey(TITLE_SCENERY)).setDisplaySize(STAGE_W, STAGE_H);

    const spots = [
      [530, 668], [640, 692], [750, 670], [850, 694], [455, 696], [910, 672],
    ] as const;
    [...minions.value].reverse().slice(0, spots.length).forEach((id, i) => {
      const [x, y] = spots[i]!;
      const actor = new ActorView(this, MINIONS[id].visual, x < 700 ? 'right' : 'left', { barWidth: 1, barColor: 0, resting: 'idle' });
      actor.container.setPosition(x, y).setDepth(y);
    });

    if (reduced) return;
    addMotes(this, TITLE_SCENERY, { top: 300, depth: 2000, frequency: 150 });
    this.time.addEvent({ delay: 5200, loop: true, callback: () => this.shootingStar() });
  }

  private shootingStar(): void {
    const x = Phaser.Math.Between(200, STAGE_W);
    const y = Phaser.Math.Between(30, 180);
    const streak = this.add.rectangle(x, y, 130, 2, 0xffffff, 0.9).setAngle(-28).setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({
      targets: streak, x: x - 340, y: y + 180, alpha: 0, duration: 760, ease: 'Quad.easeIn', onComplete: () => streak.destroy(),
    });
  }
}
