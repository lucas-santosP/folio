import { useBridgeState } from "@10play/tentap-editor";
import { Baseline, ChevronLeft, Highlighter, List, ListOrdered, X } from "lucide-react-native";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import {
  fontFamilies,
  iconSize,
  iconStroke,
  radii,
  textColorKeys,
  toolbarLayout,
  type TextColorKey,
  uiTypography,
} from "@/theme/tokens";

import { highlightValue, textColorKeyOf, textColorValue } from "./content";
import type { DiaryEditorBridge } from "./diary-editor";

type FormattingToolbarProps = {
  editor: DiaryEditorBridge;
};

type ToolbarButtonProps = {
  label: string;
  active: boolean;
  onPress: () => void;
  children: (color: string) => ReactNode;
};

function ToolbarButton({ label, active, onPress, children }: ToolbarButtonProps) {
  const { theme } = useUnistyles();
  const color = active ? theme.colors.onToolbarActive : theme.colors.onToolbar;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={styles.button(active)}
    >
      {children(color)}
    </Pressable>
  );
}

type ColorPaletteProps = {
  activeKey: TextColorKey | null;
  onPick: (key: TextColorKey | null) => void;
  onClose: () => void;
};

function ColorPalette({ activeKey, onPick, onClose }: ColorPaletteProps) {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  return (
    <View accessibilityRole="toolbar" style={styles.toolbar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("editor.colorClose")}
        onPress={onClose}
        style={styles.button(false)}
      >
        <ChevronLeft size={iconSize} strokeWidth={iconStroke} color={theme.colors.onToolbar} />
      </Pressable>
      {textColorKeys.map((key) => (
        <Pressable
          key={key}
          accessibilityRole="button"
          accessibilityLabel={t(`editor.colors.${key}`)}
          accessibilityState={{ selected: activeKey === key }}
          onPress={() => onPick(key)}
          style={styles.button(false)}
        >
          <View style={styles.swatch(theme.textColors[key], activeKey === key)} />
        </Pressable>
      ))}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("editor.colorNone")}
        onPress={() => onPick(null)}
        style={styles.button(false)}
      >
        <X size={iconSize} strokeWidth={iconStroke} color={theme.colors.onToolbar} />
      </Pressable>
    </View>
  );
}

export function FormattingToolbar({ editor }: FormattingToolbarProps) {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const state = useBridgeState(editor);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const activeColorKey = textColorKeyOf(state.activeColor);
  const highlightActive = state.activeHighlight !== undefined && state.activeHighlight !== null;

  if (paletteOpen) {
    return (
      <ColorPalette
        activeKey={activeColorKey}
        onClose={() => setPaletteOpen(false)}
        onPick={(key) => {
          if (key) {
            editor.setColor(textColorValue(key));
          } else {
            editor.unsetColor();
          }
          setPaletteOpen(false);
        }}
      />
    );
  }

  return (
    <View accessibilityRole="toolbar" style={styles.toolbar}>
      <ToolbarButton
        label={t("editor.bold")}
        active={state.isBoldActive}
        onPress={() => editor.toggleBold()}
      >
        {(color) => <Text style={[styles.glyph, styles.bold, { color }]}>B</Text>}
      </ToolbarButton>
      <ToolbarButton
        label={t("editor.italic")}
        active={state.isItalicActive}
        onPress={() => editor.toggleItalic()}
      >
        {(color) => <Text style={[styles.glyph, styles.italic, { color }]}>I</Text>}
      </ToolbarButton>
      <ToolbarButton
        label={t("editor.title")}
        active={state.headingLevel === 1}
        onPress={() => editor.toggleHeading(1)}
      >
        {(color) => <Text style={[styles.glyph, { color }]}>H1</Text>}
      </ToolbarButton>
      <ToolbarButton
        label={t("editor.subtitle")}
        active={state.headingLevel === 2}
        onPress={() => editor.toggleHeading(2)}
      >
        {(color) => <Text style={[styles.glyph, { color }]}>H2</Text>}
      </ToolbarButton>
      <ToolbarButton
        label={t("editor.bulletedList")}
        active={state.isBulletListActive}
        onPress={() => editor.toggleBulletList()}
      >
        {(color) => <List size={iconSize} strokeWidth={iconStroke} color={color} />}
      </ToolbarButton>
      <ToolbarButton
        label={t("editor.numberedList")}
        active={state.isOrderedListActive}
        onPress={() => editor.toggleOrderedList()}
      >
        {(color) => <ListOrdered size={iconSize} strokeWidth={iconStroke} color={color} />}
      </ToolbarButton>
      <ToolbarButton
        label={t("editor.highlight")}
        active={highlightActive}
        onPress={() => editor.toggleHighlight(highlightValue())}
      >
        {(color) => (
          <Highlighter
            size={iconSize}
            strokeWidth={iconStroke}
            color={highlightActive ? color : theme.colors.highlightIcon}
          />
        )}
      </ToolbarButton>
      <ToolbarButton
        label={t("editor.color")}
        active={activeColorKey !== null}
        onPress={() => setPaletteOpen(true)}
      >
        {(color) => (
          <Baseline
            size={iconSize}
            strokeWidth={iconStroke}
            color={activeColorKey ? theme.textColors[activeColorKey] : color}
          />
        )}
      </ToolbarButton>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  toolbar: {
    marginHorizontal: toolbarLayout.margin,
    marginBottom: toolbarLayout.margin,
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: toolbarLayout.paddingHorizontal,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: radii.toolbar,
    backgroundColor: theme.colors.toolbar,
    boxShadow: toolbarLayout.shadow,
  },
  button: (active: boolean) => ({
    flex: 1,
    maxWidth: toolbarLayout.buttonMaxWidth,
    height: theme.spacing.touchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.toolbarButton,
    backgroundColor: active ? theme.colors.toolbarActive : "transparent",
  }),
  swatch: (color: string, selected: boolean) => ({
    width: toolbarLayout.swatch,
    height: toolbarLayout.swatch,
    borderRadius: radii.pill,
    backgroundColor: color,
    borderWidth: selected ? toolbarLayout.swatchBorder : 0,
    borderColor: theme.colors.onToolbar,
  }),
  glyph: {
    ...uiTypography.toolbarGlyph,
  },
  bold: {
    fontSize: toolbarLayout.boldSize,
  },
  italic: {
    fontFamily: fontFamilies.serif,
    fontWeight: "400",
    fontStyle: "italic",
    fontSize: toolbarLayout.italicSize,
  },
}));
