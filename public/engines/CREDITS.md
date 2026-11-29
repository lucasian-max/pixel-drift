# Engine credits

Pixel Drift's engines are real recordings. Each car plays a ladder of loops
cut from a longer onboard recording of the car it stands for — the Pearl GT
sings with a Porsche 911 SC, the Group B with a Toyota Corolla rally car, and
the Dune Runner with a 1971 Plymouth Hemi Cuda.

All three source recordings come from the **Sonniss Game Audio GDC bundles**
(<https://sonniss.com/gameaudiogdc/>) — tens of gigabytes of professional
sound libraries released free, **royalty-free, with no attribution required**
for use in commercial and non-commercial projects. The recordings used here:

| Loops | Source recording | Library | Bundle |
| --- | --- | --- | --- |
| `pearl-1000.ogg`, `pearl-1032.ogg`, `pearl-1452.ogg`, `pearl-2226.ogg`, `pearl-3935.ogg`, `pearl-5258.ogg` | Porsche 911 SC 1981, onboard driving at constant rpms, exhaust mics | Pole Position Production — Porsche 911 SC 1981 | GDC bundle archive |
| `groupb-850.ogg`, `groupb-981.ogg`, `groupb-1635.ogg`, `groupb-2419.ogg`, `groupb-3662.ogg`, `groupb-4838.ogg` | Toyota Corolla 1998 rally car, exterior: start, idle, free-rev blips | Pole Position — Toyota Corolla 1998 Rally car | GDC 2020 |
| `dune-750.ogg`, `dune-1159.ogg`, `dune-2523.ogg`, `dune-2830.ogg`, `dune-4261.ogg` | Plymouth Hemi Cuda 1971, onboard engine: startup, idle blips, steady rpms, constant rpms | Pole Position Production — Plymouth Hemi Cuda 1971 | GDC bundle archive |

Credit is given here although the licence does not require it, because the
game ships publicly and the work deserves its name.

## Changes made to the originals

- **Trimmed.** Each loop is a short cut (0.6–5 s) from a steady stretch of
  the source recording, found by mapping the firing frequency across the
  whole take and keeping only the stretches where it holds still and the mic
  is close.
- **Pitch-normalised.** Every layer's fundamental was measured and its
  anchor derived from the same series, so crossfades blend one engine rather
  than beating two unrelated pitches together. Where a recording holds no
  steady high-rpm plateau, the loudest steady take was pitched up to make the
  top rungs (the pearl's two top loops and each car's top loops), and the
  rally ladder sits an octave below its recording's own series — the Corolla
  is a race engine that idles at 1500 rpm, and at face value the game played
  "7000 rpm" at half throttle.
- **Tone-shaped.** The upper rungs of all three ladders are lowpassed so they
  bark in the midrange instead of rasping above it — the pearl's top loops
  keep the flat-six's rasp below the shelf, the rally car's free-rev blips
  stay midrange menace instead of a sewing machine, and the truck's buried
  V8 rumble is dug out from under the Cuda's valvetrain clatter.
- **Looped.** Each cut is a whole number of firing periods, and its head is
  blended with the recording's own continuation past the cut, so the loop
  wraps without a seam.
- **Cleaned.** A 12 Hz highpass removes DC and handling rumble.
- **Loudness matched.** All loops are normalised to the same RMS, so
  crossfading between layers is not a jump in volume.
- **Re-encoded.** Ogg Vorbis (quality 6), mono, 44.1 kHz — small enough to
  fetch a ladder at a time on the first keypress.

The originals are unmodified and remain available in the Sonniss bundles.
