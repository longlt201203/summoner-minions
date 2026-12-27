---
name: add-content
description: Add or change game content in Minion Summoner - a minion, enemy, campaign level, conversation topic, or character lore. Use when the user asks for a new creature, boss, level, wave, talk topic, story or lore entry.
---

# Add game content

Read a similar existing entry first and match its shape. All text is Vietnamese; follow
`.claude/rules/vietnamese-text.md`.

## Minion

1. `src/core/types.ts`: add the id to `MinionId`.
2. `src/data/minions.ts`: add the config. Its place in the table is its display order. `visual.sprite` must be a
   key in `src/data/generated/sprites.json`; if the art is new, use the `add-assets` skill first.
3. `src/i18n/content.ts`: `MINION_TEXT` (name, title, ability, mastery, lore). The numbers in the text must match
   the config.
4. `src/i18n/lore.ts`: `MINION_STORY`.
5. Make it obtainable: `unlocks` on a level in `src/data/levels.ts` (one minion per level), or `STARTER_MINIONS`.
6. Optional: an `IDLE_LINES` entry with `minion` in `src/i18n/talks.ts`.

Only a new `AttackKind` needs code in `src/sim/BattleSim.ts` and `src/view/BattleScene.ts`.

## Enemy

1. `EnemyId` in `src/core/types.ts`, then the config in `src/data/enemies.ts`. Combine existing powers (`split`,
   `spores`, `mend`, `summon`, `shockwave`, `charge`, `enrage`, `onHit`, `ward`, `bestow`, `attune`) before inventing
   one. Set `element` if it has one; the counter wheel then applies, and `resist` holds only the exceptions.
2. `ENEMY_TEXT` in `content.ts` and `ENEMY_LORE` in `lore.ts`.
3. Put it in campaign waves, and in `ENDLESS_POOL` or `ENDLESS_BOSSES` in `levels.ts`.

## Level

1. Append to `LEVELS` in `src/data/levels.ts`: biome, a `scenery` id from `src/data/scenery.ts`, a map position in
   percent that does not overlap other nodes, and waves that get harder than the level before.
   Infuse a group with `of(element, g(...))`, using elements the player can already counter. Give it two `missions`
   that are possible but not automatic with what is unlocked by then.
2. `LEVEL_TEXT` in `content.ts`; optionally `INTRO` and `OUTRO` in `dialogues.ts`.
3. Levels open in array order. Inserting one in the middle changes when existing saves unlock what follows, and
   changing an existing id loses its stars.

## Conversation

1. Append to `TALKS` in `src/i18n/talks.ts` with a unique, permanent id (saves store it), 2-3 choices, and
   optionally `after`, a level id.
2. Keep every friendship level reachable from topics that have no `after`: the topics open below a level, times
   `TALK_POINTS`, must reach its threshold in `src/data/bond.ts`.

## Character chapter

Add to `CHARACTER_LORE` in `lore.ts` with a `bond` level from 1 to `MAX_BOND`. Check it against the canon in the
Vietnamese text rule.

## Before finishing

Search for the new id and confirm it appears in every table above. Do not run or build the game. Tell the user
that new balance numbers have not been playtested.
