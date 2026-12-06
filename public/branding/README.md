# Pixel Drift artwork

Matching cover and icon featuring the cream Pearl GT's low wedge silhouette,
gold wheels, black rear wing, teal/magenta stripes and side livery, mint drift
smoke, and the game's cream/coral pixel lettering. The car has no headlight
assemblies; the illustrations also omit amber front markers for a clean nose.

| File | Size | Use |
| --- | --- | --- |
| [Cover](pixel-drift-cover.png) | 1536 × 1024 PNG | Full promotional cover and README banner |
| [Icon](pixel-drift-icon.png) | 1024 × 1024 PNG | Square avatar or app/store artwork; no baked-in rounded corners |
| [Share preview](pixel-drift-social.png) | 1200 × 630 PNG | Open Graph and large Twitter/X cards |
| [Apple touch icon](apple-touch-icon.png) | 180 × 180 PNG | Home-screen bookmark |
| [Browser icon](favicon-32.png) | 32 × 32 PNG | Browser tabs |
| [ICO fallback](../favicon.ico) | 16, 32, 48 px | Legacy browser icon |

The share preview is a centered crop of the cover; the title, car, and drift
arc remain visible. Browser icons are downsampled from the square icon.
All files are served from `/branding/` except `/favicon.ico`. Vite copies
them into the production build; the cover is not loaded during gameplay.

## Artwork provenance

AI-generated promotional illustrations, created using this repository's title
and current Pearl GT screenshots as visual references, then refined for a
more faithful car silhouette and a lamp-free nose. These are not screenshots
and do not introduce new game assets,
tracks, or vehicle geometry. The source PNGs above are the full-resolution
artwork; the other sizes are derived exports. Future vehicle-design changes
should also be reflected in this artwork.
