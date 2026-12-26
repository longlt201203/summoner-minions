/** Painted scenes in `assets/scenery`, produced by `scripts/sync-assets.mjs`. `mote` tints drifting particles. */
export const SCENERY = {
  lavenderNight: { mote: 0xffe2a0 },
  sunnyForest: { mote: 0xf2ffb0 },
  forestPath: { mote: 0xf4f7a8 },
  flowerMeadow: { mote: 0xffc9e2 },
  mountainSunset: { mote: 0xffd27a },
  mountainEvening: { mote: 0xffb070 },
  fireflyForest: { mote: 0x9ff6ff },
  ancientTree: { mote: 0xffd66b },
  deepForest: { mote: 0xb8f58a },
  lanternForest: { mote: 0xffcf6b },
  hillsideTwilight: { mote: 0xd9c2ff },
  moonMeadow: { mote: 0xc9b4ff },
  voidPool: { mote: 0xff8fe6 },
  mountainTwilight: { mote: 0xe79bff },
} as const satisfies Record<string, { mote: number }>;

export type SceneryId = keyof typeof SCENERY;

export const TITLE_SCENERY: SceneryId = 'lavenderNight';
export const sceneryFile = (id: SceneryId): string => `scenery/${id}.webp`;
export const sceneryKey = sceneryFile;
export const sceneryUrl = (id: SceneryId): string => `${import.meta.env.BASE_URL}${sceneryFile(id)}`;
