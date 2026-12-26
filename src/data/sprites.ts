import raw from './generated/sprites.json';

export type AnimName = 'idle' | 'walk' | 'attack' | 'death' | 'shockwave';

export interface SpriteAnim {
  file: string;
  start: number;
  end: number;
  fps: number;
  loop: boolean;
  /** Frame offset at which the blow visually lands. */
  impact?: number;
}

export interface SpriteDef {
  frameWidth: number;
  frameHeight: number;
  originX: number;
  originY: number;
  facing: 'left' | 'right';
  /** Painted art is filtered linearly; pixel art stays nearest-neighbour. */
  smooth: boolean;
  bakedShadow: boolean;
  anims: Partial<Record<AnimName, SpriteAnim>>;
  sounds?: { attack: string; death: string };
  /** Opaque bounds of the first frame of the first animation. */
  bounds: { x: number; y: number; w: number; h: number };
  /** Size of the first animation's sheet. */
  sheet: { w: number; h: number };
}

export const SPRITES = raw as unknown as Record<string, SpriteDef>;

export const spriteDef = (key: string): SpriteDef => {
  const def = SPRITES[key];
  if (!def) throw new Error(`Unknown sprite "${key}". Run "npm run assets".`);
  return def;
};

export const animKey = (sprite: string, anim: AnimName): string => `${sprite}:${anim}`;
