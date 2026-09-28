import { Highlighter, List, ListOrdered } from "lucide-react-native";
import type { ReactNode, RefObject } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { fontFamilies, iconSize, iconStroke, radii, uiTypography } from "@/theme/tokens";

import type { EditorHandle, EditorStyleState } from "./diary-editor";

type FormattingToolbarProps = {
  editorRef: RefObject<EditorHandle | null>;
  state: EditorStyleState | null;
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

export function FormattingToolbar({ editorRef, state }: FormattingToolbarProps) {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const headingLevel = state?.heading.isActive ? state.heading.level : 0;

  return (
    <View accessibilityRole="toolbar" style={styles.toolbar}>
      <ToolbarButton
        label={t("editor.bold")}
        active={Boolean(state?.bold.isActive)}
        onPress={() => editorRef.current?.toggleBold()}
      >
        {(color) => <Text style={[styles.glyph, styles.bold, { color }]}>B</Text>}
      </ToolbarButton>
      <ToolbarButton
        label={t("editor.italic")}
        active={Boolean(state?.italic.isActive)}
        onPress={() => editorRef.current?.toggleItalic()}
      >
        {(color) => <Text style={[styles.glyph, styles.italic, { color }]}>I</Text>}
      </ToolbarButton>
      <ToolbarButton
        label={t("editor.title")}
        active={headingLevel === 1}
        onPress={() => editorRef.current?.toggleHeading(1)}
      >
        {(color) => <Text style={[styles.glyph, { color }]}>H1</Text>}
      </ToolbarButton>
      <ToolbarButton
        label={t("editor.subtitle")}
        active={headingLevel === 2}
        onPress={() => editorRef.current?.toggleHeading(2)}
      >
        {(color) => <Text style={[styles.glyph, { color }]}>H2</Text>}
      </ToolbarButton>
      <ToolbarButton
        label={t("editor.bulletedList")}
        active={Boolean(state?.unorderedList.isActive)}
        onPress={() => editorRef.current?.toggleUnorderedList()}
      >
        {(color) => <List size={iconSize} strokeWidth={iconStroke} color={color} />}
      </ToolbarButton>
      <ToolbarButton
        label={t("editor.numberedList")}
        active={Boolean(state?.orderedList.isActive)}
        onPress={() => editorRef.current?.toggleOrderedList()}
      >
        {(color) => <ListOrdered size={iconSize} strokeWidth={iconStroke} color={color} />}
      </ToolbarButton>
      <ToolbarButton
        label={t("editor.highlight")}
        active={Boolean(state?.spoiler.isActive)}
        onPress={() => editorRef.current?.toggleSpoiler()}
      >
        {(color) => (
          <Highlighter
            size={iconSize}
            strokeWidth={iconStroke}
            color={state?.spoiler.isActive ? color : theme.colors.highlightIcon}
          />
        )}
      </ToolbarButton>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  toolbar: {
    marginHorizontal: 10,
    marginBottom: 10,
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: radii.toolbar,
    backgroundColor: theme.colors.toolbar,
    boxShadow: "0 6px 20px rgba(0, 0, 0, 0.18)",
  },
  button: (active: boolean) => ({
    width: 40,
    height: theme.spacing.touchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.toolbarButton,
    backgroundColor: active ? theme.colors.toolbarActive : "transparent",
  }),
  glyph: {
    ...uiTypography.toolbarGlyph,
  },
  bold: {
    fontSize: 17,
  },
  italic: {
    fontFamily: fontFamilies.serif,
    fontWeight: "400",
    fontStyle: "italic",
    fontSize: 19,
  },
}));
