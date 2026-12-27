# Minion Summoner (Triệu Hồi Sư: Kết Giới Sao Khuê)

2D anime-fantasy lane defense for the browser: a young witch, Nguyệt An, and her cat Mun summon creatures
onto a 5x9 grid to protect their valley's barrier. 24 campaign levels in two acts, optional missions, elemental
enemies, random mutants, an endless mode, permanent Tower upgrades, a codex with a story journal, and a friendship/talk screen.

Stack: TypeScript, Vite, Phaser 4 (battle and living backdrops), Preact + Signals (all UI), Zod (saves), mitt,
Tone.js, ZzFX, unplugin-icons with game-icons.

## Hard rules

- **No testing or running.** Do not create, change or run tests, and do not run `npm run build`, `typecheck`,
  `dev`, `preview`, `share`, linters, the app, or browser checks and screenshots, unless the user asks for that
  in the current request. Check work by reading source. Installing dependencies, reading docs, inspecting assets
  and running `npm run assets` are fine. Always tell the user the change was not run, and never claim it was
  tested or verified.
- **Every player-facing string is Vietnamese**, including aria-labels, tooltips and error messages. Code,
  comments and docs are English.
- **Never modify or delete anything in `raw-assets/`.** Users drop new packs there; copy what is needed into
  `assets/` through `scripts/sync-assets.mjs`.
- **Library first.** Reuse what the project has, then native APIs, then a well-maintained library. Write custom
  code only when those fall short, and do not add a dependency that is not clearly worth it.
- **No fake features.** No placeholder content, decorative controls or buttons that do nothing.
- Never start the public tunnel (`npm run tunnel` or `share`) yourself; it puts the game on the internet.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run assets` | Rebuild `assets/` and `src/data/generated/sprites.json` from `raw-assets/` |
| `npm run dev` / `preview` | User runs these. Both bind `0.0.0.0:5173` with a strict port, so only one at a time |
| `npm run share` | User runs this. Build, preview and Cloudflare tunnel |

## Architecture

| Folder | Responsibility |
| --- | --- |
| `src/core` | Types, constants, seeded RNG, Zod-validated save |
| `src/data` | Balance and content tables; `generated/` is written by the asset script |
| `src/i18n` | All Vietnamese text: `ui` (chrome), `content`, `dialogues` (story), `talks`, `lore` |
| `src/sim` | `BattleSim`, the battle rules. No Phaser, no DOM |
| `src/view` | Phaser scenes that draw the simulation |
| `src/state` | Signals: `store.ts` (screen, save, HUD), `bond.ts` (friendship) |
| `src/ui` | Preact overlay on a 1280x720 logical stage |
| `src/game.ts` | Glue: Phaser lifecycle, navigation (`openMenu`, `startBattle`), rewards |

Flow: UI commands call `BattleSim`; `BattleScene` steps it each frame, draws its events and writes the HUD
signals; Preact reads the signals. Keep that direction.

- Content is data-driven. Prefer a new table entry over a new code path.
- `battle()` and `battleScene()` return null until the battle scene is active. Handle null.
- New save fields need a Zod `.catch(default)` so existing saves keep loading.

## When finishing a task

- Update `README.md` if setup, architecture, content workflow or asset licences changed, and the in-game credits
  (`creditList` in `src/i18n/ui.ts`) when an asset source is added or removed.
- Search for leftovers: unused imports, CSS classes, strings and packages.
- Reply briefly in plain English: what changed for the player, what to look at first since it was not run, and
  whether to refresh `dev` or restart it (needed after a dependency or config change).
