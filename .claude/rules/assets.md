---
paths:
  - "raw-assets/**"
  - "assets/**"
  - "scripts/sync-assets.mjs"
---

# Assets

- `raw-assets/` is read-only. `assets/` and `src/data/generated/sprites.json` are generated: change
  `scripts/sync-assets.mjs` and run `npm run assets` instead of editing them.
- `assets/` is Vite's `publicDir`, so `assets/gui/x.png` is `/gui/x.png` in CSS. In code, prefix paths with
  `import.meta.env.BASE_URL`.
- Copy only files the game uses. Convert large paintings to WebP and fonts to WOFF2.
- Read a pack's own metadata (frame size, pivot, fps, facing) instead of guessing it. Pixel art is
  `smooth: false`, painted art `smooth: true`.
- Look for a licence in every new pack and record it in the README's asset notes. If there is none, tell the user.
- Golden Kingdom UI Kit files (`raw-assets/gui`, `assets/gui`) may ship in the game but must never go into a
  public repository. PixelDragons must not be redistributed as standalone files. Warn the user before any step
  that would publish this project's source.
