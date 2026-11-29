# Engine credits

Pixel Drift's engines are real recordings. Each car plays four loops cut from
a longer onboard recording of the car it stands for — the Pearl GT sings with
an Alfa Romeo 4C, the Group B with a Toyota Corolla rally car, and the Dune
Runner with a 1971 Plymouth Hemi Cuda.

All three source recordings come from the **Sonniss Game Audio GDC bundles**
(<https://sonniss.com/gameaudiogdc/>) — tens of gigabytes of professional
sound libraries released free, **royalty-free, with no attribution required**
for use in commercial and non-commercial projects. The recordings used here:

| Loops | Source recording | Library | Bundle |
| --- | --- | --- | --- |
| `pearl-idle.ogg`, `pearl-low.ogg`, `pearl-mid.ogg`, `pearl-high.ogg` | Alfa Romeo 4C 2016, onboard engine: startup, idle blip, steadies, shutdown | Pole Position — Alfa Romeo 4C 2016 | GDC 2017 |
| `groupb-idle.ogg`, `groupb-low.ogg`, `groupb-mid.ogg`, `groupb-high.ogg` | Toyota Corolla 1998 rally car, onboard exhaust, fast drive | Pole Position — Toyota Corolla 1998 Rally car | GDC 2020 |
| `dune-idle.ogg`, `dune-low.ogg`, `dune-mid.ogg`, `dune-high.ogg` | Plymouth Hemi Cuda 1971, onboard engine: startup, idle blips, steady rpms, constant rpms | Pole Position Production — Plymouth Hemi Cuda 1971 | GDC bundle archive |

Credit is given here although the licence does not require it, because the
game ships publicly and the work deserves its name.

## Changes made to the originals

- **Trimmed.** Each loop is a short cut (2–3 s) from a steady-RPM plateau of
  the source recording, chosen by measuring the firing frequency over the
  whole take and keeping only the stretches where it holds still.
- **Looped.** Each cut is a whole number of firing periods, and its head is
  blended with the recording's own continuation past the cut, so the loop
  wraps without a seam.
- **Cleaned.** A 25 Hz highpass removes DC and handling rumble.
- **Loudness matched.** All twelve loops are normalised to the same RMS, so
  crossfading between layers is not a jump in volume.
- **Re-encoded.** Ogg Vorbis (quality 6), mono, 44.1 kHz — small enough to
  fetch four at a time on the first keypress.

The originals are unmodified and remain available in the Sonniss bundles.
