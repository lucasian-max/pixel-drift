# Pixel Drift: Apex Study

A screenprint-style alternate cover (1536 × 1024) and icon (1024 × 1024).
This is a preview, not a change to the art loaded by the game.

The composition uses dyed obsidian stock and three ink families: warm
pearl, mint, and pink. A two-ink diagonal across the title echoes the
tire line and the Pearl GT's double stripe. The car is drawn with
projected vector geometry based on the Pearl GT's body stations and
livery, including its blank bonnet and slim intake, without headlights.
No raster inputs or image models are used.

From the repository root, with Python 3.10 or later:

```sh
python3 -m pip install -r scripts/art/requirements.txt
python3 scripts/art/render_cover.py path/to/previews --proofs
```

Rendering exercises the artwork gates: reflectance, text margins, local
contrast at full size and at 160 px high, adjacent glyph clearance, cut
fragments, and display-to-credit scale. It also writes the two full-size
PNGs, plus the thumbnails and 1:1 title crops when requested.

The two bundled fonts come from Google Fonts: Barlow Condensed Black
Italic and Space Mono Bold. Both use the SIL Open Font License 1.1;
their individual license files are next to the fonts.
