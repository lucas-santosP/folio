import {
  editorTypography,
  fontFamilies,
  spacing,
  type ColorTokens,
  type FontScaleKey,
  type TextColorKey,
} from "@/theme/tokens";

const ANDROID_FONT_ROOT = "file:///android_res/font/";

type FontFace = {
  family: string;
  file: string;
  weight: number;
  style: "normal" | "italic";
};

const fontFaces: FontFace[] = [
  { family: fontFamilies.serif, file: "newsreader_regular.ttf", weight: 400, style: "normal" },
  { family: fontFamilies.serif, file: "newsreader_italic.ttf", weight: 400, style: "italic" },
  { family: fontFamilies.serif, file: "newsreader_medium.ttf", weight: 500, style: "normal" },
  { family: fontFamilies.serif, file: "newsreader_bold.ttf", weight: 700, style: "normal" },
  { family: fontFamilies.serif, file: "newsreader_bold_italic.ttf", weight: 700, style: "italic" },
  {
    family: fontFamilies.serifSubhead,
    file: "newsreader_subhead_medium.ttf",
    weight: 500,
    style: "normal",
  },
  { family: fontFamilies.sans, file: "instrument_sans_medium.ttf", weight: 500, style: "normal" },
  {
    family: fontFamilies.sans,
    file: "instrument_sans_semi_bold.ttf",
    weight: 600,
    style: "normal",
  },
];

export const EDITOR_BASE_URL = ANDROID_FONT_ROOT;

export const EDITOR_BOTTOM_INSET = 96;

export function editorFontFacesCss(): string {
  return fontFaces
    .map(
      (face) =>
        `@font-face{font-family:"${face.family}";src:url("${ANDROID_FONT_ROOT}${face.file}") format("truetype");font-weight:${face.weight};font-style:${face.style};font-display:block;}`,
    )
    .join("\n");
}

type EditorCssInput = {
  colors: ColorTokens;
  textColors: Record<TextColorKey, string>;
  fontScale: FontScaleKey;
};

export function editorThemeCss({ colors, textColors, fontScale }: EditorCssInput): string {
  const typography = editorTypography(fontScale);
  const textColorVariables = Object.entries(textColors)
    .map(([key, value]) => `--text-${key}:${value};`)
    .join("");
  return `
:root{--ink:${colors.ink};--ink-muted:${colors.inkMuted};--accent:${colors.accent};--highlight:${colors.highlight};--on-highlight:${colors.onHighlight};${textColorVariables}}
html,body,#root,.tentap-root{background:transparent!important;}
body{color:var(--ink);-webkit-text-size-adjust:100%;-webkit-tap-highlight-color:transparent;}
.ProseMirror{font-family:"${typography.body.fontFamily}",serif;font-weight:400;font-size:${typography.body.fontSize}px;line-height:${typography.body.lineHeight}px;color:var(--ink);caret-color:var(--accent);font-synthesis:none;font-kerning:normal;text-rendering:optimizeLegibility;word-wrap:break-word;padding:${spacing.pageTop}px ${spacing.pageRight}px ${EDITOR_BOTTOM_INSET}px ${spacing.screen}px;box-sizing:border-box;}
.ProseMirror p,.ProseMirror h1,.ProseMirror h2,.ProseMirror ul,.ProseMirror ol{margin:0 0 ${typography.blockGap}px 0;}
.ProseMirror h1{font-family:"${typography.title.fontFamily}",serif;font-weight:500;font-size:${typography.title.fontSize}px;line-height:${typography.title.lineHeight}px;letter-spacing:${typography.title.letterSpacing.toFixed(2)}px;}
.ProseMirror h2{font-family:"${typography.subtitle.fontFamily}",sans-serif;font-weight:600;font-size:${typography.subtitle.fontSize}px;line-height:${typography.subtitle.lineHeight}px;}
.ProseMirror ul,.ProseMirror ol{padding-left:1.4em;}
.ProseMirror li{margin:0 0 ${typography.listItemGap}px 0;}
.ProseMirror li p{margin:0;}
.ProseMirror li::marker{color:var(--ink);}
.ProseMirror strong{font-weight:700;}
.ProseMirror em{font-style:italic;}
.ProseMirror mark{background-color:var(--highlight);color:var(--on-highlight)!important;border-radius:2px;padding:0.04em 0;-webkit-box-decoration-break:clone;box-decoration-break:clone;}
.ProseMirror ::selection{background:color-mix(in srgb,var(--accent) 28%,transparent);}
.ProseMirror p.is-editor-empty:first-child::before{content:attr(data-placeholder);color:var(--ink-muted);font-style:italic;float:left;height:0;pointer-events:none;}
`;
}
