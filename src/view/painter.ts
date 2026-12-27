import type Phaser from 'phaser';
import {
  BOARD_X, BOARD_Y, COLS, hexCss, RENDER_SCALE, ROWS, STAGE_H, STAGE_W, TILE_H, TILE_W,
} from '../core/constants';
import { createRng, type Rng } from '../core/rng';
import type { BiomeId, ElementId, MutationId } from '../core/types';
import { ELEMENT_ORDER, ELEMENTS } from '../data/elements';
import { MUTATION_ORDER, MUTATIONS } from '../data/mutations';
import { sceneryKey, type SceneryId } from '../data/scenery';
import { ELEMENT_ICON, iconSvg, MUTATION_ICON, type IconName } from '../ui/icons';

type Ctx = CanvasRenderingContext2D;

interface Palette {
  /** Shown only if the painted scene could not be loaded. */
  ground: [string, string];
  tile: [string, string];
  tileEdge: string;
  blade: string[];
  bloom: string[];
  mist: string;
}

const PALETTES: Record<BiomeId, Palette> = {
  meadow: {
    ground: ['#2f6a59', '#1f4a49'], tile: ['#4a8a5c', '#417d55'], tileEdge: '#2a5a43',
    blade: ['#66a86f', '#7cbd7b', '#336b4c'], bloom: ['#f6d98c', '#f3a9b7', '#cfe9ff'], mist: '#c9b8ff',
  },
  marsh: {
    ground: ['#3c5552', '#27393f'], tile: ['#4f6f5c', '#466454'], tileEdge: '#2f4640',
    blade: ['#7d9366', '#94a872', '#3b5247'], bloom: ['#ffb46b', '#c58be0', '#8fe0c8'], mist: '#ffb07a',
  },
  abyss: {
    ground: ['#2f2c57', '#1b1a3a'], tile: ['#4b4780', '#423e74'], tileEdge: '#29264f',
    blade: ['#6a5fb0', '#7f74c9', '#2f2b5c'], bloom: ['#8ef0ff', '#ff9ae8', '#c5a4ff'], mist: '#b26bff',
  },
  ember: {
    ground: ['#5a3a34', '#332026'], tile: ['#7a5546', '#6e4b40'], tileEdge: '#4a2c2a',
    blade: ['#b07a4e', '#c9925a', '#5a3a34'], bloom: ['#ffb35c', '#ff8a5c', '#ffe08a'], mist: '#ff8a4f',
  },
  glacier: {
    ground: ['#35597a', '#1f3552'], tile: ['#5583a3', '#4b7796'], tileEdge: '#2c4d6b',
    blade: ['#8fc0d8', '#b4dcec', '#3a6483'], bloom: ['#e9fbff', '#bcd4ff', '#fff3a8'], mist: '#a8dcff',
  },
  sky: {
    ground: ['#4a3f74', '#2a2450'], tile: ['#6f63a0', '#645892'], tileEdge: '#3d3468',
    blade: ['#9c8fd0', '#b9aee6', '#4a3f74'], bloom: ['#fff0b8', '#ffc4e6', '#bfe6ff'], mist: '#ffdf9a',
  },
};

function linear(ctx: Ctx, y0: number, y1: number, colors: readonly string[]): CanvasGradient {
  const gradient = ctx.createLinearGradient(0, y0, 0, y1);
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
  return gradient;
}

function paintGrass(ctx: Ctx, x: number, y: number, p: Palette, rng: Rng, size = 1): void {
  ctx.lineWidth = 1.6 * size;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = p.blade[Math.floor(rng() * p.blade.length)]!;
    const dx = (i - 1.5) * 3 * size;
    ctx.beginPath();
    ctx.moveTo(x + dx, y);
    ctx.quadraticCurveTo(x + dx, y - 5 * size, x + dx * 1.9 + (rng() - 0.5) * 3, y - (7 + rng() * 6) * size);
    ctx.stroke();
  }
}

function paintBloom(ctx: Ctx, x: number, y: number, p: Palette, rng: Rng, size = 1): void {
  paintGrass(ctx, x, y, p, rng, size * 0.8);
  ctx.fillStyle = p.bloom[Math.floor(rng() * p.bloom.length)]!;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 2.6 * size, y - 9 * size + Math.sin(a) * 2.6 * size, 2 * size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath();
  ctx.arc(x, y - 9 * size, 1.5 * size, 0, Math.PI * 2);
  ctx.fill();
}

/** Creates (or replaces) a full-stage canvas texture painted in logical stage units. */
function stageTexture(scene: Phaser.Scene, key: string, paint: (ctx: Ctx) => void): void {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, STAGE_W * RENDER_SCALE, STAGE_H * RENDER_SCALE);
  if (!texture) return;
  const ctx = texture.context;
  ctx.save();
  ctx.scale(RENDER_SCALE, RENDER_SCALE);
  paint(ctx);
  ctx.restore();
  texture.refresh();
}

const BATTLE_PREFIX = 'scene/battle/';
export const battlefieldKey = (scenery: SceneryId): string => `${BATTLE_PREFIX}${scenery}`;

/** Composites the level's painting with a turf board. Only the current battlefield stays in memory. */
export function paintBattlefield(scene: Phaser.Scene, biome: BiomeId, scenery: SceneryId): string {
  const key = battlefieldKey(scenery);
  if (scene.textures.exists(key)) return key;
  for (const old of scene.textures.getTextureKeys()) if (old.startsWith(BATTLE_PREFIX)) scene.textures.remove(old);

  const source = sceneryKey(scenery);
  const painting = scene.textures.exists(source) ? (scene.textures.get(source).getSourceImage() as HTMLImageElement) : null;
  stageTexture(scene, key, (ctx) => {
    const p = PALETTES[biome];
    const rng = createRng(scenery.length * 1013 + 7);
    const w = COLS * TILE_W;
    const h = ROWS * TILE_H;
    if (painting) {
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(painting, 0, 0, STAGE_W, STAGE_H);
      // Hold the scenery back a little so the units stay the brightest thing on screen.
      ctx.fillStyle = '#0d0f2e30';
    } else {
      ctx.fillStyle = linear(ctx, 0, STAGE_H, p.ground);
    }
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);

    // Board: turf tiles in a brass-rimmed bed that matches the interface frames.
    ctx.shadowColor = '#000000aa';
    ctx.shadowBlur = 22;
    ctx.fillStyle = p.tileEdge;
    ctx.beginPath();
    ctx.roundRect(BOARD_X - 7, BOARD_Y - 7, w + 14, h + 14, 14);
    ctx.fill();
    ctx.shadowBlur = 0;
    for (const [width, color] of [[5, '#3a2508'], [2.5, '#e0ae4e']] as const) {
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const x = BOARD_X + col * TILE_W;
        const y = BOARD_Y + row * TILE_H;
        ctx.fillStyle = p.tile[(row + col) % 2]!;
        ctx.beginPath();
        ctx.roundRect(x + 1.5, y + 1.5, TILE_W - 3, TILE_H - 3, 9);
        ctx.fill();
        ctx.fillStyle = '#ffffff12';
        ctx.beginPath();
        ctx.roundRect(x + 4, y + 3, TILE_W - 8, 5, 3);
        ctx.fill();
        const tufts = 2 + Math.floor(rng() * 3);
        for (let i = 0; i < tufts; i++) {
          paintGrass(ctx, x + 12 + rng() * (TILE_W - 24), y + 20 + rng() * (TILE_H - 26), p, rng, 0.62);
        }
        if (rng() < 0.22) paintBloom(ctx, x + 14 + rng() * (TILE_W - 28), y + 24 + rng() * (TILE_H - 32), p, rng, 0.8);
      }
    }

    // Lantern-warm light behind the witch separates her dark robe from dark paintings.
    const glow = ctx.createRadialGradient(112, 430, 10, 112, 430, 210);
    glow.addColorStop(0, '#ffe0a088');
    glow.addColorStop(1, '#ffe0a000');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 200, BOARD_X - 10, 400);
    ctx.fillStyle = '#17367fb0';
    ctx.beginPath();
    ctx.ellipse(112, 566, 104, 25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#e0ae4e';
    ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(112, 566, 90, 20, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Enemy side: mist where monsters emerge.
    const mist = ctx.createLinearGradient(BOARD_X + w - 40, 0, STAGE_W, 0);
    mist.addColorStop(0, `${p.mist}00`);
    mist.addColorStop(1, `${p.mist}66`);
    ctx.fillStyle = mist;
    ctx.fillRect(BOARD_X + w - 40, 0, STAGE_W, STAGE_H);
  });
  // The composite replaces the source painting.
  if (painting) scene.textures.remove(source);
  return key;
}

export const elementBadgeKey = (element: ElementId): string => `fx/element/${element}`;
export const mutationBadgeKey = (mutation: MutationId): string => `fx/mutation/${mutation}`;

/** Small white textures that effects tint at runtime. */
export function paintEffects(scene: Phaser.Scene): void {
  const make = (key: string, size: number, paint: (ctx: Ctx, c: number) => void) => {
    if (scene.textures.exists(key)) return;
    const texture = scene.textures.createCanvas(key, size, size);
    if (!texture) return;
    paint(texture.context, size / 2);
    texture.refresh();
  };

  make('fx/glow', 128, (ctx, c) => {
    const g = ctx.createRadialGradient(c, c, 0, c, c, c);
    g.addColorStop(0, '#ffffffff');
    g.addColorStop(0.3, '#ffffff99');
    g.addColorStop(1, '#ffffff00');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c * 2, c * 2);
  });
  make('fx/star', 48, (ctx, c) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? c * 0.22 : c * 0.95;
      ctx.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r);
    }
    ctx.fill();
  });
  make('fx/dot', 24, (ctx, c) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(c, c, c * 0.8, 0, Math.PI * 2);
    ctx.fill();
  });
  make('fx/shard', 32, (ctx, c) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(c, 1);
    ctx.lineTo(c + 7, c);
    ctx.lineTo(c, c * 2 - 1);
    ctx.lineTo(c - 7, c);
    ctx.fill();
  });
  make('fx/leaf', 32, (ctx, c) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(2, c);
    ctx.quadraticCurveTo(c, -4, c * 2 - 2, c);
    ctx.quadraticCurveTo(c, c * 2 + 4, 2, c);
    ctx.fill();
  });
  make('fx/ring', 256, (ctx, c) => {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(c, c, c - 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 22;
    ctx.stroke();
  });
  make('fx/shadow', 64, (ctx, c) => {
    const g = ctx.createRadialGradient(c, c, 0, c, c, c);
    g.addColorStop(0, '#000000aa');
    g.addColorStop(0.7, '#00000066');
    g.addColorStop(1, '#00000000');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c * 2, c * 2);
  });
  // A scythe blade whose cutting edge leads along +x.
  make('fx/blade', 96, (ctx, c) => {
    const edge = new Path2D();
    edge.moveTo(c * 0.55, 4);
    edge.quadraticCurveTo(c * 2.35, c, c * 0.55, c * 2 - 4);
    edge.quadraticCurveTo(c * 1.45, c, c * 0.55, 4);
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 10;
    ctx.fill(edge);
  });
  // Badges keep their own colors: a dark coin, a colored rim and the interface's glyph.
  const badge = (key: string, css: string, icon: IconName) =>
    make(key, 64, (ctx, c) => {
      ctx.fillStyle = '#0d0f2e';
      ctx.strokeStyle = css;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(c, c, c - 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // game-icons draws every glyph as one path in a 512-unit box.
      const glyph = /\sd="([^"]+)"/.exec(iconSvg(icon))?.[1];
      if (!glyph) return;
      const size = c * 1.2;
      ctx.translate(c - size / 2, c - size / 2);
      ctx.scale(size / 512, size / 512);
      ctx.fillStyle = css;
      ctx.fill(new Path2D(glyph));
    });
  for (const id of ELEMENT_ORDER) badge(elementBadgeKey(id), ELEMENTS[id].css, ELEMENT_ICON[id]);
  for (const id of MUTATION_ORDER) badge(mutationBadgeKey(id), hexCss(MUTATIONS[id].color), MUTATION_ICON[id]);
  make('fx/circle', 256, (ctx, c) => {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    for (const r of [c - 6, c - 24, c * 0.42]) {
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.lineWidth = 3;
    for (const turn of [0, Math.PI / 4]) {
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = turn + (i / 4) * Math.PI * 2;
        ctx.lineTo(c + Math.cos(a) * (c - 24), c + Math.sin(a) * (c - 24));
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(c + Math.cos(a) * (c - 15), c + Math.sin(a) * (c - 15), 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  if (!scene.textures.exists('fx/barrier')) {
    const texture = scene.textures.createCanvas('fx/barrier', 64, 512);
    if (texture) {
      const ctx = texture.context;
      const g = ctx.createLinearGradient(0, 0, 64, 0);
      g.addColorStop(0, '#ffffff00');
      g.addColorStop(0.45, '#ffffff55');
      g.addColorStop(0.55, '#ffffffee');
      g.addColorStop(0.62, '#ffffff44');
      g.addColorStop(1, '#ffffff00');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 512);
      ctx.strokeStyle = '#ffffffaa';
      ctx.lineWidth = 2;
      for (let y = 24; y < 512; y += 52) {
        ctx.beginPath();
        for (let i = 0; i <= 6; i++) {
          const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
          ctx.lineTo(35 + Math.cos(a) * 14, y + Math.sin(a) * 24);
        }
        ctx.stroke();
      }
      // Fade both ends so the wall dissolves into the scenery.
      ctx.globalCompositeOperation = 'destination-in';
      ctx.fillStyle = linear(ctx, 0, 512, ['#0000', '#000', '#000', '#000', '#0000']);
      ctx.fillRect(0, 0, 64, 512);
      texture.refresh();
    }
  }
}
