import type { RefObject } from "react";
import {
  EnrichedMarkdownTextInput,
  type EnrichedMarkdownTextInputInstance,
  type StyleState,
} from "react-native-enriched-markdown";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { editorTypography, type FontScaleKey } from "@/theme/tokens";

import { toEditorMarkdown, toStoredMarkdown } from "./markdown";

export type EditorHandle = EnrichedMarkdownTextInputInstance;
export type EditorStyleState = StyleState;

type DiaryEditorProps = {
  editorRef?: RefObject<EditorHandle | null>;
  initialMarkdown: string;
  placeholder: string;
  fontScale: FontScaleKey;
  editable?: boolean;
  onChangeMarkdown?: (markdown: string) => void;
  onFocusChange?: (focused: boolean) => void;
  onStyleStateChange?: (state: EditorStyleState) => void;
};

export function DiaryEditor({
  editorRef,
  initialMarkdown,
  placeholder,
  fontScale,
  editable = true,
  onChangeMarkdown,
  onFocusChange,
  onStyleStateChange,
}: DiaryEditorProps) {
  const { theme } = useUnistyles();
  const typography = editorTypography(fontScale);

  return (
    <EnrichedMarkdownTextInput
      ref={editorRef}
      defaultValue={toEditorMarkdown(initialMarkdown)}
      placeholder={placeholder}
      placeholderTextColor={theme.colors.inkMuted}
      cursorColor={theme.colors.accent}
      selectionColor={theme.colors.highlight}
      editable={editable}
      multiline
      scrollEnabled
      autoCapitalize="sentences"
      style={styles.input(typography.body)}
      markdownStyle={{
        h1: {
          fontSize: typography.title.fontSize,
          fontWeight: typography.title.fontWeight,
          color: theme.colors.ink,
        },
        h2: {
          fontSize: typography.subtitle.fontSize,
          fontWeight: typography.subtitle.fontWeight,
          color: theme.colors.ink,
        },
        spoiler: {
          color: theme.colors.onHighlight,
          backgroundColor: theme.colors.highlight,
        },
        list: { itemSpacing: typography.listItemGap },
      }}
      selectionMenuConfig={{ format: { enabled: false } }}
      onChangeMarkdown={
        onChangeMarkdown
          ? (markdown: string) => onChangeMarkdown(toStoredMarkdown(markdown))
          : undefined
      }
      onChangeState={onStyleStateChange}
      onFocus={() => onFocusChange?.(true)}
      onBlur={() => onFocusChange?.(false)}
    />
  );
}

const styles = StyleSheet.create((theme) => ({
  input: (body: { fontFamily: string; fontSize: number; lineHeight: number }) => ({
    flex: 1,
    fontFamily: body.fontFamily,
    fontSize: body.fontSize,
    lineHeight: body.lineHeight,
    color: theme.colors.ink,
    backgroundColor: "transparent",
    paddingTop: theme.spacing.pageTop,
    paddingLeft: theme.spacing.screen,
    paddingRight: theme.spacing.pageRight,
    paddingBottom: theme.spacing.xl,
  }),
}));
