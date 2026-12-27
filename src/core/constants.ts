/** Logical stage size. The DOM overlay and the Phaser camera share this space. */
export const STAGE_W = 1280;
export const STAGE_H = 720;
/** Backing-store multiplier: the canvas renders above the logical size to stay crisp. */
export const RENDER_SCALE = 1.5;

export const ROWS = 5;
export const COLS = 9;
export const TILE_W = 104;
export const TILE_H = 98;
export const BOARD_X = 238;
export const BOARD_Y = 102;

export const MAX_LOADOUT = 8;
export const MAX_MANA = 999;
/** Just past the right edge of the stage. */
export const SPAWN_X = COLS + 1.2;

/** 0xrrggbb as a CSS color. */
export const hexCss = (color: number): string => `#${color.toString(16).padStart(6, '0')}`;

/** Grid x (in tiles, fractional) to stage x. */
export const toStageX = (x: number): number => BOARD_X + x * TILE_W;
/** Row index to the stage y of the ground line inside that row. */
export const toStageY = (row: number): number => BOARD_Y + (row + 0.76) * TILE_H;
/** Stage y where a unit's body is roughly centered. */
export const toBodyY = (row: number): number => BOARD_Y + (row + 0.42) * TILE_H;

export function stageToTile(x: number, y: number): { row: number; col: number } | null {
  const col = Math.floor((x - BOARD_X) / TILE_W);
  const row = Math.floor((y - BOARD_Y) / TILE_H);
  return col >= 0 && col < COLS && row >= 0 && row < ROWS ? { row, col } : null;
}
