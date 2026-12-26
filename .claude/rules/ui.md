---
paths:
  - "src/ui/**"
  - "src/styles/**"
---

# UI

- Lay out for a 1280x720 stage. CSS `--s` scales it to the window, so do not add viewport breakpoints. Dialogs
  sit in the top layer and scale themselves with `zoom: var(--s)`.
- `#ui` ignores pointer events by default. New interactive elements that are not buttons or inputs must be added
  to the `pointer-events: auto` rule in `main.css`.
- Reuse `Button`, `Page`, `Modal`, `Icon`, `Art`, `SpellArt` and `MinionIcon` before adding components, and
  `useTyping` / `TypedLine` for spoken lines.
- Button kinds: `primary` and `plain` use the ornate frame and need width; `small` and `accent` are for tight
  rows; `round`, `close` and `quiet` are secondary. One `primary` per screen.
- Numbers in Preact `style` objects need an explicit `px`.
- Fonts: `--display` (Grenze Gotisch, blackletter) only at about 22px and larger; `--body` (Philosopher) for
  everything else. Use only the fonts supplied in `raw-assets/fonts`.
- Colours come from the tokens at the top of `main.css`: enamel blue, brass, ivory paper, and red for the main
  action.
- The kit's buttons and plates are stretched horizontally with `border-image`; keep their caps and heights.

## Bugs the user has already reported

- Shortcut labels showed through dialogue. `.battle` has `isolation: isolate` to contain its z-indexes; keep it.
- The witch was cropped and the result title scrolled out of view. Fit her portrait inside its panel with
  `object-fit: contain`, and use `overflow: clip` on dialogs so focus cannot scroll them.
