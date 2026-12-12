# Fonts

The approved design uses **Newsreader** and **Instrument Sans**. Keeping them exactly as designed is a product requirement.

## Why Newsreader is generated, not installed

Newsreader is a variable font with an **optical size** axis (`opsz` 6–72): small sizes get sturdier, lower-contrast letterforms; display sizes get finer, higher-contrast ones. The design canvas renders it with automatic optical sizing, so the 84 px day number and the body text use different cuts.

React Native cannot set variable font axes, and the `@expo-google-fonts/newsreader` package ships a single optical size. To reproduce the design, static instances are generated from the upstream variable font (Google Fonts repository, `ofl/newsreader`) with the optical size pinned per use:

| Family (Android)    | File                           | opsz | Weight     | Used for                                                         |
| ------------------- | ------------------------------ | ---- | ---------- | ---------------------------------------------------------------- |
| `Newsreader`        | `Newsreader-Regular.ttf`       | 18   | 400        | Body text, previews, dialog body                                 |
| `Newsreader`        | `Newsreader-Italic.ttf`        | 18   | 400 italic | Italic, weekday, placeholders                                    |
| `Newsreader`        | `Newsreader-Medium.ttf`        | 18   | 500        | Row titles, setting titles                                       |
| `Newsreader`        | `Newsreader-Bold.ttf`          | 18   | 700        | Bold                                                             |
| `Newsreader`        | `Newsreader-BoldItalic.ttf`    | 18   | 700 italic | Bold italic                                                      |
| `NewsreaderSubhead` | `NewsreaderSubhead-Medium.ttf` | 32   | 500        | Entry title (H1), screen titles, dialog titles, Days day numbers |
| `NewsreaderDisplay` | `NewsreaderDisplay-Medium.ttf` | 72   | 500        | Journal day number                                               |

Instrument Sans has no optical size axis; its static Medium (500) and SemiBold (600) files were copied from `@expo-google-fonts/instrument-sans` 0.4.2 (default width); the package itself is not a dependency.

## How they are embedded

`app.json` → `expo-font` config plugin → `android.fonts` groups files into font families with `weight` and `style`. Prebuild generates Android XML font families registered with `ReactFontManager`, so `fontFamily: "Newsreader"` + `fontWeight: "700"` picks the real bold file (no synthetic bold).

Always reference fonts through `fontFamilies` / typography tokens in `src/theme/tokens.ts`.

## In the editor (WebView)

The editor runs in a WebView ([ADR 0013](../adr/0013-hybrid-editor-tentap.md)), which does not see Android font families. The editor CSS declares the **same static files** with `@font-face`, using the family names from `fontFamilies`. On Android they are read from the APK resources that the `expo-font` plugin already creates (`file:///android_res/font/<resource name>.ttf`, resource name = file name in snake_case, e.g. `newsreader_subhead_medium.ttf`); no download or copy at runtime. The list lives in `src/features/editor/editor-css.ts`: renaming a font file means updating it. Risk: release builds with resource shrinking/obfuscation could rename these resources; check on the first release build. The variable font with `font-optical-sizing: auto` would also work there, but the native preview renders the same text with the static cuts, and both must lay out identically so the preview ↔ editor swap is invisible. Validated in [spike 0002](../spikes/0002-tentap-editor.md).

## Regenerating Newsreader

Requires Python with `fonttools`.

1. Download `Newsreader[opsz,wght].ttf` and `Newsreader-Italic[opsz,wght].ttf` from `github.com/google/fonts/tree/main/ofl/newsreader` into a folder, renamed to `Newsreader-VF.ttf` and `Newsreader-Italic-VF.ttf`.
2. Run `python scripts/generate-newsreader.py <that-folder> assets/fonts/newsreader`.
3. Rebuild the dev client (fonts are embedded at build time).

## Licensing

Both families are SIL Open Font License 1.1 with no Reserved Font Name; license texts live next to the files (`assets/fonts/*/OFL.txt`). Generating static instances is permitted.

## Known approximation

The browser picks the optical size equal to the pixel size. The app uses three cuts (18 / 32 / 72), so sizes between them (e.g. a 24 px dialog title) use the nearest cut. Add another instance only if a difference is visible on device.
