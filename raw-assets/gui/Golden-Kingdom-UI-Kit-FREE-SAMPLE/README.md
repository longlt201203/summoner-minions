# Golden Kingdom UI Kit: Free Sample

A free sample of the Golden Kingdom UI Kit (classic fantasy UI in gold, royal-blue enamel and ivory).

- `UI/royal/1x` and `UI/royal/2x`: 8 pieces (btn_menu, plate_long, toggle_on, toggle_off, checkbox_on, checkbox_off, btn_close, slot_ornate). Interactive pieces have 5 states:
  `_normal`, `_hover`, `_pressed`, `_disabled`, `_focused` (same size; 6 px / 12 px transparent padding for the focus ring and the 2 px pressed shift).
- `Icons/Color` and `Icons/White`: 8 icons, 64 px (1x) and 128 px (2x).
- `nine_slice.json`: margins for the stretchable pieces (`btn_menu`, `plate_long`); `label_faces.json`: where text goes on `btn_menu`.

PNG files, work in any engine. Godot: `Button` with `StyleBoxTexture` overrides (texture margins from `nine_slice.json`). Unity: Sprite (2D and UI),
borders in the Sprite Editor, Image Type "Sliced".

The full Golden Kingdom UI Kit has 74 pieces in 3 colours, 48 icons with white versions, 5 example screens and a Godot 4 demo.

Art made with AI image generation and finished by hand in code. Licence: LICENSE.txt. (c) StationSupply.
