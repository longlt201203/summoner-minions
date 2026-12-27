# Minion Summoner (Triệu Hồi Sư: Kết Giới Sao Khuê)

A lane-defense fantasy game. A young summoner and her cat protect a valley's magical barrier by
summoning creatures onto a 5x9 grid. All player-facing text is Vietnamese; code and docs are English.

## Setup

Requires Node 22 or newer.

```
npm install
npm run dev        # development server
npm run build      # production bundle in dist/
npm run preview    # serve dist/
npm run typecheck  # TypeScript only
npm run assets     # rebuild assets/ and the sprite manifest from raw-assets/
```

### Network and public access

`dev` and `preview` listen on `0.0.0.0:5173`, so other devices on the same network can open
`http://<this-computer's-IP>:5173`. Only one of them can run at a time.

```
npm run share      # build, serve and open a public Cloudflare tunnel
npm run tunnel     # tunnel only, for a server that is already running
```

The tunnel prints a random `https://….trycloudflare.com` address that lasts until you stop it.
Anyone with the address can open the game. Prefer `share` for this: tunnelling `dev` also
exposes the source code. The scripts expect the Windows binary at `cloudflared/cloudflared.exe`,
which is git-ignored.

`assets/` and `src/data/generated/sprites.json` are already generated, so `npm run assets` is only
needed after changing the asset selection. `raw-assets/` is never written to.

## Architecture

| Folder | Responsibility |
| --- | --- |
| `src/data` | Balance and content: minions, enemies, levels, reactions, traits, spells, sprite manifest |
| `src/i18n` | Every Vietnamese string: content, dialogues, UI |
| `src/sim` | `BattleSim`: fixed-timestep battle rules. No Phaser, no DOM. Emits typed events |
| `src/view` | Phaser scenes that draw the simulation, plus effects and procedural scenery |
| `src/ui` | Preact overlay: menus, HUD, dialogue, tutorial, keyboard shortcuts |
| `src/state` | Signals connecting simulation, UI and save data |
| `src/audio` | ZzFX synth effects and a generative Tone.js score |
| `src/core` | Types, constants, seeded RNG, Zod-validated save |

Data flow: UI commands call `BattleSim`; `BattleScene` advances it each frame, renders entities and
events, and writes the HUD signals that Preact reads.

### Elements

`src/data/elements.ts` holds every rule and number:

- **Counter wheel:** fire > nature > storm > frost > fire; water overcomes fire and falls to storm; light and shadow
  counter each other. Only minions use water so far, so it has no infusion. `matchup()` answers for
  damage to enemies, to shields and to minions, each with its own multiplier table.
- **Natural element:** `element` on an `EnemyDef`. `resist` only holds a species' exceptions to the wheel. An enemy
  without an element takes neutral damage apart from those exceptions.
- **Infusion:** `element` on a `SpawnGroup` (`of('fire', g(...))` in `levels.ts`) replaces the natural element, drops the
  species' exceptions and adds that element's perk from `INFUSIONS`. Endless waves infuse groups at random.
- **Shields:** an elemental pool that absorbs damage and blocks freezes and stuns until it breaks. They come from
  `ward`, the frost infusion, `bestow` (shields allies) and `attune` (a boss that cycles elements).
- **Innate reactions:** an enemy's own element also counts as a mark, on a cooldown.

### Mutations

`src/data/mutations.ts`: each campaign level turns a few random, non-boss enemies into mutants with one extra power.
`mutantCount` grows with the level's place in the story and `from` decides when a power first appears. The picks come from
the battle's seed, never fall in the first wave, and are shown in the next-wave preview. A new power needs a `MutationDef`,
text in `MUTATION_TEXT` and a glyph in `MUTATION_ICON`.

### Adding content

- **Minion:** add its id to `MinionId`, a config in `data/minions.ts`, text in `i18n/content.ts`, and set
  `unlocks` on a level. New behaviour is needed only for a new `AttackKind`.
- **Enemy:** same pattern in `data/enemies.ts`. Powers such as `split`, `mend`, `summon` and `shockwave` combine freely.
- **Level:** append to `LEVELS` in `data/levels.ts`, with text in `LEVEL_TEXT`. Its biome decides which act's map shows it
  (`ACTS`). `missions` lists optional goals; kinds are evaluated in `data/missions.ts` and worded in `MISSION_TEXT`.
- **Story scene:** `INTRO` and `OUTRO` in `i18n/dialogues.ts`, by level id. Scenes already seen can be replayed from the
  codex journal. Speakers are listed in `Speaker`.
- **Conversation:** append to `TALKS` in `i18n/talks.ts` with a friendship level and, optionally, a campaign
  level to clear first. Points, thresholds and gifts are in `data/bond.ts`. Greetings, small talk and touch
  reactions are in `i18n/talks.ts` too.
- **Lore:** character chapters, minion stories and enemy lore live in `i18n/lore.ts`.
- **Sprite:** add the pack to `scripts/sync-assets.mjs` and run `npm run assets`.

## Asset notes

- The packs contain no human warriors. The two humanoid figures, the golem and the goblin, were
  filed under enemies; here they are the witch's sworn guardians and never appear as enemies.
- `src/data/scenery.ts` lists the painted scenes; each level names one. The sync script converts the
  1080p PNGs to WebP (about 8 MB for all 26, loaded one level at a time). `btn_primary_*.png` is the kit's blue button recolored red.
- The Golden Kingdom UI Kit may ship inside the game, but its licence forbids publishing the raw files,
  including in an open-source repository. Keep `raw-assets/gui` and `assets/gui` out of public repos.
- Neither background pack includes a license file: confirm their terms before publishing.
- Fonts come from `raw-assets/fonts` (Grenze Gotisch and Philosopher, both SIL OFL 1.1). The sync script
  compresses them to WOFF2; `src/styles/fonts.css` declares them and `--display` / `--body` in
  `main.css` assign them.
- PixelDragons may be used in games but not redistributed as standalone files. The SpriteCanvas
  and Abyss Jelly packs are CC0. The other creature packs (basilisk, dire bat, giant spider, griffin,
  hellhound, owlbear, slime, kitsune, phoenix, unicorn, wisp, wyrm) and the witch art ship without a
  license file: confirm their terms before publishing.
- Icons are from game-icons.net (CC BY 3.0) and are credited in the settings screen.
