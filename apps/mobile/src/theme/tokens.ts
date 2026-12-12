import type { EmotionKey } from "@/lib/emotions";

export type ThemeName = "light" | "dark";

export type FontScaleKey = "s" | "m" | "l" | "xl";

export type ColorTokens = {
  paper: string;
  ink: string;
  inkMuted: string;
  accent: string;
  rule: string;
  highlight: string;
  onHighlight: string;
  highlightIcon: string;
  toolbar: string;
  onToolbar: string;
  toolbarActive: string;
  onToolbarActive: string;
  track: string;
  segmentSelected: string;
  onSegmentSelected: string;
  danger: string;
  onDanger: string;
  scrim: string;
};

export const colors: Record<ThemeName, ColorTokens> = {
  light: {
    paper: "#F7F4EE",
    ink: "#1C1B19",
    inkMuted: "#6A655D",
    accent: "#2F4A7A",
    rule: "#1C1B19",
    highlight: "#F6E27A",
    onHighlight: "#1C1B19",
    highlightIcon: "#B8900E",
    toolbar: "#1C1B19",
    onToolbar: "#E7E2D9",
    toolbarActive: "#F7F4EE",
    onToolbarActive: "#1C1B19",
    track: "rgba(28, 27, 25, 0.07)",
    segmentSelected: "#1C1B19",
    onSegmentSelected: "#F7F4EE",
    danger: "#9E2F24",
    onDanger: "#FFFFFF",
    scrim: "rgba(28, 27, 25, 0.45)",
  },
  dark: {
    paper: "#1C1B1A",
    ink: "#ECE7DF",
    inkMuted: "#A39D93",
    accent: "#9DB4E0",
    rule: "#8A857C",
    highlight: "#E8D166",
    onHighlight: "#1C1B1A",
    highlightIcon: "#E8D166",
    toolbar: "#2E2C29",
    onToolbar: "#D9D3C9",
    toolbarActive: "#ECE7DF",
    onToolbarActive: "#1C1B1A",
    track: "rgba(236, 231, 223, 0.08)",
    segmentSelected: "#ECE7DF",
    onSegmentSelected: "#1C1B1A",
    danger: "#E58A7E",
    onDanger: "#1C1B1A",
    scrim: "rgba(0, 0, 0, 0.6)",
  },
};

export type TextColorKey = "rust" | "moss" | "ocean" | "plum";

export const textColorKeys: readonly TextColorKey[] = ["rust", "moss", "ocean", "plum"];

export const textColors: Record<ThemeName, Record<TextColorKey, string>> = {
  light: {
    rust: "#A2452E",
    moss: "#4E6B37",
    ocean: "#2C5F7C",
    plum: "#74406C",
  },
  dark: {
    rust: "#E5A08A",
    moss: "#AAC690",
    ocean: "#8EC1DC",
    plum: "#D6A0CB",
  },
};

export const emotionColors: Record<ThemeName, Record<EmotionKey, string>> = {
  light: {
    joy: "#9A7400",
    trust: "#5E8526",
    fear: "#2C7048",
    surprise: "#20788A",
    sadness: "#3159A0",
    disgust: "#77479A",
    anger: "#B8382A",
    anticipation: "#B85F14",
  },
  dark: {
    joy: "#E8C547",
    trust: "#B3D36A",
    fear: "#6FC28F",
    surprise: "#6CC6D4",
    sadness: "#8DAAE6",
    disgust: "#C49DE2",
    anger: "#EF8778",
    anticipation: "#F0A45C",
  },
};

export const emotionMarker = {
  dot: 8,
  dotLarge: 12,
  chipHeight: 32,
  optionHeight: 52,
  sheetMaxWidth: 480,
  sheetEnterOffset: 24,
  selectedBorder: 2,
  checkSize: 18,
} as const;

export const fontFamilies = {
  serif: "Newsreader",
  serifSubhead: "NewsreaderSubhead",
  serifDisplay: "NewsreaderDisplay",
  sans: "InstrumentSans",
} as const;

export const fontScale: Record<FontScaleKey, number> = {
  s: 16,
  m: 18,
  l: 20,
  xl: 23,
};

export function editorTypography(scale: FontScaleKey) {
  const body = fontScale[scale];
  const title = Math.round(body * 1.75);
  const subtitle = Math.round(body * 1.05);
  return {
    body: {
      fontFamily: fontFamilies.serif,
      fontWeight: "400",
      fontSize: body,
      lineHeight: Math.round(body * 1.6),
    },
    title: {
      fontFamily: fontFamilies.serifSubhead,
      fontWeight: "500",
      fontSize: title,
      lineHeight: Math.round(title * 1.15),
      letterSpacing: -0.015 * title,
    },
    subtitle: {
      fontFamily: fontFamilies.sans,
      fontWeight: "600",
      fontSize: subtitle,
      lineHeight: Math.round(subtitle * 1.3),
    },
    blockGap: 14,
    listItemGap: 4,
  } as const;
}

export const uiTypography = {
  dayNumber: {
    fontFamily: fontFamilies.serifDisplay,
    fontWeight: "500",
    fontSize: 84,
    lineHeight: 100,
    marginVertical: -14,
    letterSpacing: -2.5,
  },
  weekday: { fontFamily: fontFamilies.serif, fontWeight: "400", fontStyle: "italic", fontSize: 20 },
  monthYear: { fontFamily: fontFamilies.sans, fontWeight: "500", fontSize: 14 },
  label: {
    fontFamily: fontFamilies.sans,
    fontWeight: "600",
    fontSize: 12,
    letterSpacing: 1.7,
    textTransform: "uppercase",
  },
  screenTitle: {
    fontFamily: fontFamilies.serifSubhead,
    fontWeight: "500",
    fontSize: 40,
    lineHeight: 44,
    letterSpacing: -0.8,
  },
  rowDay: {
    fontFamily: fontFamilies.serifSubhead,
    fontWeight: "500",
    fontSize: 28,
    lineHeight: 30,
  },
  rowDayCompact: { fontFamily: fontFamilies.serif, fontWeight: "500", fontSize: 17 },
  rowWeekday: { fontFamily: fontFamilies.sans, fontWeight: "500", fontSize: 12 },
  rowTitle: { fontFamily: fontFamilies.serif, fontWeight: "500", fontSize: 17, lineHeight: 22 },
  rowPreview: { fontFamily: fontFamilies.serif, fontWeight: "400", fontSize: 15, lineHeight: 22 },
  placeholder: { fontFamily: fontFamilies.serif, fontWeight: "400", fontStyle: "italic" },
  settingTitle: { fontFamily: fontFamilies.serif, fontWeight: "500", fontSize: 17 },
  settingCaption: {
    fontFamily: fontFamilies.sans,
    fontWeight: "500",
    fontSize: 13,
    lineHeight: 18,
  },
  dialogTitle: {
    fontFamily: fontFamilies.serifSubhead,
    fontWeight: "500",
    fontSize: 24,
    lineHeight: 29,
  },
  dialogBody: { fontFamily: fontFamilies.serif, fontWeight: "400", fontSize: 16, lineHeight: 24 },
  policyBody: { fontFamily: fontFamilies.serif, fontWeight: "400", fontSize: 16, lineHeight: 24 },
  policyLead: { fontFamily: fontFamilies.serif, fontWeight: "700", fontSize: 16, lineHeight: 24 },
  button: { fontFamily: fontFamilies.sans, fontWeight: "600", fontSize: 15 },
  emotionLabel: { fontFamily: fontFamilies.sans, fontWeight: "600", fontSize: 13 },
  hint: { fontFamily: fontFamilies.sans, fontWeight: "500", fontSize: 14 },
  toolbarGlyph: { fontFamily: fontFamilies.sans, fontWeight: "600", fontSize: 14 },
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 28,
  screen: 24,
  pageTop: 22,
  pageRight: 28,
  touchTarget: 44,
} as const;

export const radii = {
  toolbar: 14,
  toolbarButton: 10,
  dialog: 18,
  segmentTrack: 12,
  segment: 9,
  button: 10,
  pill: 999,
} as const;

export const toolbarLayout = {
  margin: 10,
  paddingHorizontal: 6,
  buttonMaxWidth: 48,
  swatch: 24,
  swatchBorder: 2,
  shadow: "0 6px 20px rgba(0, 0, 0, 0.18)",
  boldSize: 17,
  italicSize: 19,
} as const;

export const ribbon = {
  width: 14,
  height: 70,
  left: 24,
  notchDepth: 0.16,
  compactWidth: 8,
  compactHeight: 30,
} as const;

export const iconSize = 22;

export const iconStroke = 1.6;

export const opacity = {
  disabled: 0.25,
  busy: 0.5,
  monthRule: 0.5,
  emptyDayRule: 0.35,
  settingsDivider: 0.2,
} as const;

export const daysRow = {
  dayColumnWidth: 40,
  emptyRuleDash: "3 4",
} as const;

export const dialog = {
  maxWidth: 360,
  paddingTop: 24,
  paddingHorizontal: 22,
  paddingBottom: 14,
  buttonMinWidth: 88,
  enterScale: 0.96,
  enterDuration: 180,
  shadowOpacity: 0.18,
  shadowRadius: 24,
  elevation: 12,
} as const;

export const fontScaleGlyph: Record<FontScaleKey, number> = {
  s: 14,
  m: 17,
  l: 20,
  xl: 24,
};

export const settingsLayout = {
  rowMinHeight: 56,
  footerTitle: {
    fontFamily: fontFamilies.serif,
    fontWeight: "400",
    fontStyle: "italic",
    fontSize: 18,
  },
  footerVersion: { fontFamily: fontFamilies.sans, fontWeight: "500", fontSize: 12 },
} as const;

export const swipeHint = {
  bottomOffset: 40,
  delay: 600,
  visibleFor: 5000,
  fadeDuration: 220,
} as const;
