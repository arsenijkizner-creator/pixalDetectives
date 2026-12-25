# Pixel Detectives

An interactive page for curious kids: can a screen pass for a real window?

Open `index.html` in a browser. There is nothing to install or build.

## How it works

Every demo shows the same garden, drawn by `js/garden.js`. The five clues each
break it in one way that a screen would, and the lab at the end puts all of
them together.

| File | What it does |
| --- | --- |
| `js/helpers.js` | The shared clock, the pause buttons, small helpers |
| `js/garden.js` | The garden in seven layers, plus blocky and out-of-focus versions |
| `js/hero.js` | The opening line-up |
| `js/clues/` | One file for each clue |
| `js/lab.js` | "Build the perfect fake" |

The scripts are loaded in order at the end of `index.html`. `helpers.js` and
`garden.js` have to come first.

## Where the numbers come from

- **Pixels per degree:** `ppi * 2 * distance * tan(0.5°) / 2.54`, distance in cm.
  60 is the usual figure for 20/20 eyesight. The 94 comes from a
  [2025 study](https://www.nature.com/articles/s41467-025-64679-2).
- **Glare:** reflected light is `lux * 0.05 / pi`, for glass that reflects 5 percent evenly.
- **Colours:** corner points of sRGB, Display P3 and Rec. 2020 on the CIE 1931
  map. The shares are calculated from the shapes.
- **Smear:** speed divided by pictures per second, for screens that stay lit
  between pictures.

Simplified on purpose: the strength of the blur and shift in the depth clue, the
tube TV, and the dark and dull colours in the lab. They are chosen by eye.
