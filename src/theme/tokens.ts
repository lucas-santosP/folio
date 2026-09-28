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

export const fontFamilies = {
  serifRegular: "Newsreader_400Regular",
  serifItalic: "Newsreader_400Regular_Italic",
  serifMedium: "Newsreader_500Medium",
  serifBold: "Newsreader_700Bold",
  sansMedium: "InstrumentSans_500Medium",
  sansSemiBold: "InstrumentSans_600SemiBold",
} as const;

export const fontScale: Record<FontScaleKey, number> = {
  s: 16,
  m: 18,
  l: 20,
  xl: 23,
};

export function editorTypography(scale: FontScaleKey) {
  const body = fontScale[scale];
  return {
    body: { fontFamily: fontFamilies.serifRegular, fontSize: body, lineHeight: Math.round(body * 1.6) },
    title: {
      fontFamily: fontFamilies.serifMedium,
      fontSize: Math.round(body * 1.75),
      lineHeight: Math.round(body * 1.75 * 1.15),
      letterSpacing: -0.015 * Math.round(body * 1.75),
    },
    subtitle: {
      fontFamily: fontFamilies.sansSemiBold,
      fontSize: Math.round(body * 1.05),
      lineHeight: Math.round(body * 1.05 * 1.3),
    },
    blockGap: 14,
    listItemGap: 4,
  };
}

export const uiTypography = {
  dayNumber: { fontFamily: fontFamilies.serifMedium, fontSize: 84, lineHeight: 72, letterSpacing: -2.5 },
  weekday: { fontFamily: fontFamilies.serifItalic, fontSize: 20 },
  monthYear: { fontFamily: fontFamilies.sansMedium, fontSize: 14 },
  label: { fontFamily: fontFamilies.sansSemiBold, fontSize: 12, letterSpacing: 1.7, textTransform: "uppercase" },
  screenTitle: { fontFamily: fontFamilies.serifMedium, fontSize: 40, lineHeight: 40, letterSpacing: -0.8 },
  rowDay: { fontFamily: fontFamilies.serifMedium, fontSize: 28, lineHeight: 28 },
  rowDayCompact: { fontFamily: fontFamilies.serifMedium, fontSize: 17 },
  rowWeekday: { fontFamily: fontFamilies.sansMedium, fontSize: 12 },
  rowTitle: { fontFamily: fontFamilies.serifMedium, fontSize: 17, lineHeight: 22 },
  rowPreview: { fontFamily: fontFamilies.serifRegular, fontSize: 15, lineHeight: 22 },
  placeholder: { fontFamily: fontFamilies.serifItalic },
  settingTitle: { fontFamily: fontFamilies.serifMedium, fontSize: 17 },
  settingCaption: { fontFamily: fontFamilies.sansMedium, fontSize: 13, lineHeight: 18 },
  dialogTitle: { fontFamily: fontFamilies.serifMedium, fontSize: 24, lineHeight: 29 },
  dialogBody: { fontFamily: fontFamilies.serifRegular, fontSize: 16, lineHeight: 24 },
  button: { fontFamily: fontFamilies.sansSemiBold, fontSize: 15 },
  hint: { fontFamily: fontFamilies.sansMedium, fontSize: 14 },
  toolbarGlyph: { fontFamily: fontFamilies.sansSemiBold, fontSize: 14 },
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

export const ribbon = {
  width: 14,
  height: 70,
  left: 24,
  notchDepth: 0.16,
  compactWidth: 8,
  compactHeight: 30,
} as const;

export const opacity = {
  disabled: 0.25,
  monthRule: 0.5,
  emptyDayRule: 0.35,
  settingsDivider: 0.2,
} as const;
