# Icon proposals

Status: **D4 chosen (2026-12-11) and applied.** Closed navy notebook with a yellow ribbon running down the cover. Final assets in `final/`; `marks.js` concept `topRibbon`. The sections below keep the history of the rounds.

![Proposals](proposals.png)

Round 3 (current): variations of D, see `proposals-round3.png` — D1 bold ribbon, D2 no label, D3 elastic band, D4 ribbon over the cover. `marks.js` now holds these; the PNG folders below are still from round 2 and are regenerated once a variation is picked.

![Round 3](proposals-round3.png)

Round 2. Round 1 (ribbon alone, serif monogram, open book) was rejected; direction is **closed notebook + ribbon**.

| Concept      | Idea                                                                                    |
| ------------ | --------------------------------------------------------------------------------------- |
| D · Notebook | Navy cover, darker spine, paper label, yellow ribbon hanging below the cover.           |
| E · Pages    | Ink cover with the page block visible on the side; navy ribbon coming out of the pages. |
| F · Line     | Line drawing of the notebook; filled navy ribbon from the top edge past the bottom.     |

Themed (monochrome) icons use the line version for all three, since filled shapes would merge into one silhouette.

Each folder (`notebook/`, `pages/`, `outline/`) holds 1024×1024 PNGs ready for `app.json`:

| File             | Use                                                               |
| ---------------- | ----------------------------------------------------------------- |
| `icon.png`       | `expo.icon` and store listing base                                |
| `foreground.png` | `android.adaptiveIcon.foregroundImage`, also the splash image     |
| `background.png` | `android.adaptiveIcon.backgroundImage` (paper `#F7F4EE`)          |
| `monochrome.png` | `android.adaptiveIcon.monochromeImage` (Android 13+ themed icons) |

To apply a concept, copy its files over `apps/mobile/assets/icon.png`, `apps/mobile/assets/android-icon-*.png` and `apps/mobile/assets/splash-icon.png`, then rebuild the dev client (icons are native resources).

Sources: `marks.js` (shapes and colors from `tokens.ts`), `render.html` (one asset per URL, rendered with headless Chrome at 1024×1024), `index.html` (the comparison sheet). Marks are scaled to 72 % so they stay inside the adaptive-icon safe zone.
