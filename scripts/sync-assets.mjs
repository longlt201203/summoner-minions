/**
 * Copies the subset of `raw-assets/` the game uses into `assets/` and compiles
 * the packs' own metadata (frame grids, pivots, fps, impact frames) into one
 * normalized manifest: `src/data/generated/sprites.json`.
 *
 * `raw-assets/` is only ever read. Re-run with `npm run assets`.
 */
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import wawoff2 from 'wawoff2';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const RAW = join(ROOT, 'raw-assets');
const OUT = join(ROOT, 'assets');
const MANIFEST = join(ROOT, 'src/data/generated/sprites.json');

/** Four-direction pixel creature packs: [pack folder, output folder, facing row, animations]. */
const CREATURES = [
  ['minions/kitsune', 'minions/kitsune', 'right', ['idle', 'attack', 'death']],
  ['minions/phoenix', 'minions/phoenix', 'right', ['idle', 'attack', 'death']],
  ['minions/unicorn', 'minions/unicorn', 'right', ['idle', 'attack', 'death']],
  ['minions/wisp', 'minions/wisp', 'right', ['idle', 'attack', 'death']],
  ['minions/wyrm', 'minions/wyrm', 'right', ['idle', 'attack', 'death']],
  ['enemies/slime', 'enemies/slime', 'left', ['walk', 'attack', 'death']],
  ['enemies/dire_bat', 'enemies/dire_bat', 'left', ['walk', 'attack', 'death']],
  ['enemies/giant_spider', 'enemies/giant_spider', 'left', ['walk', 'attack', 'death']],
  ['enemies/hellhound', 'enemies/hellhound', 'left', ['run', 'attack', 'death']],
  ['enemies/owlbear', 'enemies/owlbear', 'left', ['walk', 'attack', 'death']],
  ['enemies/basilisk', 'enemies/basilisk', 'left', ['walk', 'attack', 'death']],
  ['enemies/griffin', 'enemies/griffin', 'left', ['walk', 'attack', 'death']],
];

/** SpriteCanvas packs (painted, native facing left). Golem and goblin fight for the player. */
const PAINTED = [
  ['monster-golem', 'minions/golem', ['idle', 'attack', 'death'], 12],
  ['monster-goblin', 'minions/goblin', ['idle', 'attack', 'death'], 13],
  ['monster-mushroom', 'enemies/mushroom', ['walk', 'attack', 'death'], 9],
  ['monster-slime', 'enemies/leaf_slime', ['walk', 'attack', 'death'], 10],
];

const DRAGONS = ['Ember', 'Frost', 'Thorn', 'Umbra', 'Aurum', 'Storm'];
const JELLIES = ['aether', 'ember', 'toxic', 'void'];
const JELLY_ANIMS = ['swim', 'sting', 'shockwave', 'death'];

/** File index -> expression name, identified by looking at the art. */
const WITCH = ['smile', 'happy', 'serious', 'alert', 'worried', 'shocked', 'gentle', 'joy'];

/** Painted scenery: scene id -> source file. Ids are referenced by `src/data/scenery.ts`. */
const HAND = 'backgrounds/Hand Painted Nature Backgrounds';
const forest = (n) => `backgrounds/cartoon-forest-bg/Cartoon_Forest_BG_0${n}/Cartoon_Forest_BG_0${n}.png`;
const SCENERY = {
  lavenderNight: `${HAND}/lavenderfield_night.png`,
  sunnyForest: forest(3),
  forestPath: `${HAND}/forestpath_day.png`,
  flowerMeadow: `${HAND}/flowermeadow_day.png`,
  mountainSunset: `${HAND}/mountainpath_sunset.png`,
  mountainEvening: `${HAND}/mountainpath_evening.png`,
  fireflyForest: forest(2),
  ancientTree: `${HAND}/clearing_yellowlights.png`,
  deepForest: forest(1),
  lanternForest: forest(4),
  hillsideTwilight: `${HAND}/hillside_twilight.png`,
  moonMeadow: `${HAND}/flowermeadow_nightmoon.png`,
  voidPool: `${HAND}/clearing_purplelights.png`,
  mountainTwilight: `${HAND}/mountainpath_twilight.png`,
  ashenDawn: `${HAND}/mountainpath_sunrise.png`,
  thornSunset: `${HAND}/forestpath_sunset.png`,
  emberPath: `${HAND}/forestpath_sunsetorange.png`,
  blazingHill: `${HAND}/hillside_sunset.png`,
  frozenPool: `${HAND}/clearing_bluewhitelights.png`,
  thunderHill: `${HAND}/hillside_midnight.png`,
  mirrorMeadow: `${HAND}/flowermeadow_dawn.png`,
  stormField: `${HAND}/lavenderfield_dusk.png`,
  moonSteps: `${HAND}/lavenderfield_dawn.png`,
  shadowPool: `${HAND}/clearing_pinkdark.png`,
  prismMeadow: `${HAND}/flowermeadow_sunset.png`,
  lullabyField: `${HAND}/lavenderfield_twilight.png`,
};

/** Golden Kingdom UI Kit pieces, all from the 2x set. */
const KIT = 'gui/Golden-Kingdom-UI-Kit-FREE-SAMPLE';
const GUI = [
  ...['normal', 'hover', 'pressed', 'disabled'].map((s) => `UI/royal/2x/buttons/btn_menu_${s}.png`),
  ...['normal', 'hover', 'pressed'].map((s) => `UI/royal/2x/buttons/btn_close_${s}.png`),
  ...['normal', 'hover', 'focused', 'disabled'].map((s) => `UI/royal/2x/slots/slot_ornate_${s}.png`),
  'UI/royal/2x/controls/toggle_on_normal.png',
  'UI/royal/2x/controls/toggle_off_normal.png',
  'UI/royal/2x/panels/plate_long.png',
  'Icons/Color/2x/skills/fireball.png',
  'Icons/Color/2x/skills/heal.png',
  'Icons/Color/2x/status/haste.png',
  'Icons/Color/2x/items/sword.png',
  'Icons/Color/2x/quest/quest_available.png',
];

/** Font file in `raw-assets/fonts` -> WOFF2 name in `assets/fonts`, declared in `src/styles/fonts.css`. */
const FONTS = {
  'GrenzeGotisch[wght].ttf': 'grenze-gotisch',
  'Philosopher-Regular.ttf': 'philosopher-regular',
  'Philosopher-Italic.ttf': 'philosopher-italic',
  'Philosopher-Bold.ttf': 'philosopher-bold',
  'Philosopher-BoldItalic.ttf': 'philosopher-bold-italic',
};

const sprites = {};
const json = async (path) => JSON.parse(await readFile(path, 'utf8'));
const round = (n) => Math.round(n * 10000) / 10000;

async function copy(from, to) {
  const target = join(OUT, to);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(join(RAW, from), target);
}

/** Tight opaque bounds of a single frame, used for portraits and HP-bar placement. */
async function frameBounds(file, frameWidth, frameHeight, frame) {
  const image = sharp(join(OUT, file));
  const { width } = await image.metadata();
  const columns = Math.floor(width / frameWidth);
  const { data } = await image
    .extract({
      left: (frame % columns) * frameWidth,
      top: Math.floor(frame / columns) * frameHeight,
      width: frameWidth,
      height: frameHeight,
    })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let [x0, y0, x1, y1] = [frameWidth, frameHeight, 0, 0];
  for (let y = 0; y < frameHeight; y++) {
    for (let x = 0; x < frameWidth; x++) {
      if (data[(y * frameWidth + x) * 4 + 3] < 40) continue;
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
  }
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

async function register(key, sprite) {
  const first = sprite.anims[Object.keys(sprite.anims)[0]];
  const { width, height } = await sharp(join(OUT, first.file)).metadata();
  sprite.bounds = await frameBounds(first.file, sprite.frameWidth, sprite.frameHeight, first.start);
  sprite.sheet = { w: width, h: height };
  sprites[key] = sprite;
}

for (const [from, to, facing, anims] of CREATURES) {
  const name = from.split('/')[1];
  const meta = await json(join(RAW, from, `${name}.json`));
  const out = {};
  for (const anim of anims) {
    const a = meta.animations[anim];
    await copy(`${from}/${a.image}`, `${to}/${a.image}`);
    const start = a.first_row[facing] * a.columns;
    // `run` is normalized to `walk` so the view only knows one locomotion name.
    out[anim === 'run' ? 'walk' : anim] = {
      file: `${to}/${a.image}`,
      start,
      end: start + a.frames - 1,
      fps: a.fps,
      loop: a.loop,
      ...(a.impact_frames ? { impact: a.impact_frames[0] } : {}),
    };
  }
  const sounds = {};
  for (const sound of ['attack', 'death']) {
    await copy(`${from}/sounds/${sound}.ogg`, `${to}/${sound}.ogg`);
    sounds[sound] = `${to}/${sound}.ogg`;
  }
  await register(name, {
    frameWidth: meta.frame_width,
    frameHeight: meta.frame_height,
    originX: round(meta.pivot[0] / meta.frame_width),
    originY: round(meta.pivot[1] / meta.frame_height),
    facing,
    smooth: false,
    bakedShadow: true,
    anims: out,
    sounds,
  });
}

for (const [pack, to, anims, impact] of PAINTED) {
  const out = {};
  let cell;
  let pivot;
  for (const anim of anims) {
    const meta = await json(join(RAW, 'enemies', pack, `${pack}-${anim}.json`));
    await copy(`enemies/${pack}/${meta.meta.image}`, `${to}/${anim}.png`);
    cell = meta.meta.cell;
    pivot = meta.meta.pivot_px;
    out[anim] = {
      file: `${to}/${anim}.png`,
      start: 0,
      end: Object.keys(meta.frames).length - 1,
      fps: meta.meta.fps,
      loop: meta.meta.loop,
      ...(anim === 'attack' ? { impact } : {}),
    };
  }
  await register(to.split('/')[1], {
    frameWidth: cell.w,
    frameHeight: cell.h,
    originX: round(pivot[0] / cell.w),
    originY: round(pivot[1] / cell.h),
    facing: 'left',
    smooth: true,
    bakedShadow: false,
    anims: out,
  });
}

// PixelDragons README: 112px cells, 10 columns; row 2 faces right; 0-5 fly, 6-9 fire.
for (const dragon of DRAGONS) {
  const file = `minions/dragons/${dragon.toLowerCase()}.png`;
  await copy(`minions/PixelDragons/sheets/${dragon}.png`, file);
  await register(`dragon_${dragon.toLowerCase()}`, {
    frameWidth: 112,
    frameHeight: 112,
    originX: 0.5,
    originY: 0.5,
    facing: 'right',
    smooth: false,
    bakedShadow: false,
    anims: {
      idle: { file, start: 20, end: 25, fps: 9, loop: true },
      attack: { file, start: 26, end: 29, fps: 8, loop: false, impact: 2 },
    },
  });
}

for (const jelly of JELLIES) {
  const meta = await json(join(RAW, 'enemies/Abyss_Jelly', jelly, `${jelly}_atlas.json`));
  const out = {};
  for (const anim of JELLY_ANIMS) {
    const a = meta.meta.animations[anim];
    const file = `enemies/jelly_${jelly}/${anim}.png`;
    await copy(`enemies/Abyss_Jelly/${jelly}/${anim}_sheet.png`, file);
    out[anim === 'swim' ? 'walk' : anim === 'sting' ? 'attack' : anim] = {
      file,
      start: 0,
      end: a.frames.length - 1,
      fps: a.fps,
      loop: a.loop,
      ...(anim === 'sting' ? { impact: 4 } : {}),
    };
  }
  await register(`jelly_${jelly}`, {
    frameWidth: meta.meta.frame.w,
    frameHeight: meta.meta.frame.h,
    originX: 0.5,
    // Anchor on the tentacle tips: jellies hover over the ground point.
    originY: 0.88,
    facing: 'left',
    smooth: false,
    bakedShadow: false,
    anims: out,
  });
}

for (const [i, expression] of WITCH.entries()) {
  await copy(`main-character/main${i + 1}.png`, `main-character/${expression}.png`);
}

await mkdir(join(OUT, 'scenery'), { recursive: true });
await Promise.all(
  Object.entries(SCENERY).map(([id, file]) =>
    sharp(join(RAW, file)).removeAlpha().webp({ quality: 88 }).toFile(join(OUT, 'scenery', `${id}.webp`))),
);

/** Recolors blue enamel to the witch's bow red, leaving the gold trim untouched. */
async function redEnamel(from, to) {
  const { data, info } = await sharp(join(RAW, from)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    if (b <= r) continue;
    // Weight by how blue the pixel is, so edges blend instead of banding.
    const k = Math.min(1, (b - r) / 40);
    data[i] = r + (Math.min(255, b * 1.25) - r) * k;
    data[i + 1] = g + (r * 0.9 + 8 - g) * k;
    data[i + 2] = b + (g * 0.75 - b) * k;
  }
  await sharp(data, { raw: info }).png().toFile(join(OUT, to));
}

for (const file of GUI) await copy(`${KIT}/${file}`, `gui/${file.split('/').at(-1)}`);
for (const state of ['normal', 'hover', 'pressed']) {
  await redEnamel(`${KIT}/UI/royal/2x/buttons/btn_menu_${state}.png`, `gui/btn_primary_${state}.png`);
}

await mkdir(join(OUT, 'fonts'), { recursive: true });
for (const [file, name] of Object.entries(FONTS)) {
  await writeFile(join(OUT, 'fonts', `${name}.woff2`), await wawoff2.compress(await readFile(join(RAW, 'fonts', file))));
}

await mkdir(dirname(MANIFEST), { recursive: true });
await writeFile(MANIFEST, `${JSON.stringify(sprites, null, 2)}\n`);
console.log(`Synced ${Object.keys(sprites).length} sprites, ${WITCH.length} portraits, ${Object.keys(SCENERY).length} scenes, ${GUI.length} GUI pieces and ${Object.keys(FONTS).length} fonts.`);
