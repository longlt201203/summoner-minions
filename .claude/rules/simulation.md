---
paths:
  - "src/sim/**"
  - "src/data/**"
  - "src/view/**"
---

# Battle simulation and view

- `src/sim` must stay free of Phaser, the DOM, signals and wall-clock time. It advances on a fixed step and
  reports what happened through typed events; visuals and sound react to those events.
- Use the seeded RNG from `src/core/rng.ts` in the simulation, not `Math.random()`.
- Distances are in tiles and times in seconds. Convert to pixels only in the view, with the helpers in
  `src/core/constants.ts`.
- Balance numbers belong in `src/data`, not in the simulation. They were reasoned out, not playtested, so say so
  when changing them.
- `MINION_ORDER` and `ENEMY_ORDER` follow key order in their tables; that order is what players see.
- The golem and goblin are the witch's allies although their art came from the enemies folder. Never use them
  as enemies.
- Level paintings load on demand in `BattleScene.preload()`. Do not preload them all at boot.
- Skip particles, shakes and tweens that are only decorative when `save.value.settings.reducedMotion` is on.
