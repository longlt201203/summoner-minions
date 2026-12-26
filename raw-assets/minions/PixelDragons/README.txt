PIXEL DRAGONS - 6 Free Animated Dragon Sprites
by Anemon Creative
Version 1.0

CONTENTS
  sheets/       6 sprite sheets, one per dragon (1120 x 448 px PNG, transparent)
  sheets_4x/    the same sheets scaled 4x with nearest-neighbour (4480 x 1792 px)
  PixelDragons_All.png   all 6 sheets stacked in one image (1120 x 2688 px)

DRAGONS (6)
  Ember (fire), Frost (ice), Thorn (forest / poison), Umbra (shadow),
  Aurum (gold / light), Storm (lightning, long body)
  Each dragon has its own horns, wings, back spikes, tail tip and breath colour.

SHEET LAYOUT
  Frame size: 112 x 112 px.  10 columns x 4 rows per dragon.
  Rows (top to bottom):     down, left, right, up
  Columns (left to right):  fly 1-6 (looping wing flap),
                            fire 1 (head back), fire 2 (small breath),
                            fire 3 (full breath), fire 4 (fading puffs)
  Suggested speed: fly 8-10 fps, fire 6-8 fps.
  In PixelDragons_All.png the dragons are stacked in the order listed above,
  448 px per dragon.

NOTES
  - The dragons are always flying; there is no walk, idle-on-ground, hurt or
    death animation.
  - The breath is drawn into the fire frames (it is not a separate sprite).
  - All frames share one pivot: the frame centre is the middle of the body.
  - No shadow is baked in; draw your own ellipse under the dragon if needed.
  - Use nearest-neighbour / point filtering and integer scaling.

LICENSE
  Free to use in personal and commercial games and other projects.
  You may edit the sprites. You may not resell or redistribute the sprite
  files themselves, on their own or as part of another asset pack.
  Credit is appreciated but not required.

HOW IT WAS MADE
  The dragons were modelled as low-poly 3D meshes by a Blender script written
  with an AI assistant, rendered at 112 px and converted to pixel art
  (3-tone shading per colour and a 1 px outline) by a second script.
  No image-generation model was used.
