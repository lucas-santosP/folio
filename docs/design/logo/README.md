# Icon proposals

Status: **waiting for a choice.** The app still ships the Expo placeholder icon.

![Proposals](proposals.png)

| Concept        | Idea                                                         |
| -------------- | ------------------------------------------------------------ |
| A · Ribbon     | The Journal's bookmark ribbon alone on paper. Quietest.      |
| B · Monogram   | Serif F (Newsreader Display) with the ribbon on its top bar. |
| C · Open folio | Two facing pages with the ribbon in the gutter.              |

Each folder (`ribbon/`, `monogram/`, `folio/`) holds 1024×1024 PNGs ready for `app.json`:

| File             | Use                                                               |
| ---------------- | ----------------------------------------------------------------- |
| `icon.png`       | `expo.icon` and store listing base                                |
| `foreground.png` | `android.adaptiveIcon.foregroundImage`, also the splash image     |
| `background.png` | `android.adaptiveIcon.backgroundImage` (paper `#F7F4EE`)          |
| `monochrome.png` | `android.adaptiveIcon.monochromeImage` (Android 13+ themed icons) |

To apply a concept, copy its files over `assets/icon.png`, `assets/android-icon-*.png` and `assets/splash-icon.png`, then rebuild the dev client (icons are native resources).

Sources: `marks.js` (shapes and colors from `tokens.ts`), `render.html` (one asset per URL, rendered with headless Chrome at 1024×1024), `index.html` (the comparison sheet). Marks are scaled to 72 % so they stay inside the adaptive-icon safe zone.
