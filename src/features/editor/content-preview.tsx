import { Text, View, type TextStyle } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { editorTypography, type FontScaleKey } from "@/theme/tokens";

import { parseContent, textColorKeyOf, type ContentNode } from "./content";

type ContentPreviewProps = {
  content: string;
  placeholder: string;
  fontScale: FontScaleKey;
};

type Typography = ReturnType<typeof editorTypography>;

function useInlineStyle() {
  const { theme } = useUnistyles();
  return function inlineStyle(node: ContentNode): TextStyle {
    const style: TextStyle = {};
    for (const mark of node.marks ?? []) {
      if (mark.type === "bold") {
        style.fontWeight = "700";
      } else if (mark.type === "italic") {
        style.fontStyle = "italic";
      } else if (mark.type === "highlight") {
        style.backgroundColor = theme.colors.highlight;
      } else if (mark.type === "textStyle") {
        const key = textColorKeyOf(mark.attrs?.color);
        if (key) {
          style.color = theme.textColors[key];
        }
      }
    }
    if (style.backgroundColor) {
      style.color = theme.colors.onHighlight;
    }
    return style;
  };
}

type InlineProps = {
  nodes: ContentNode[] | undefined;
  inlineStyle: (node: ContentNode) => TextStyle;
};

function Inline({ nodes, inlineStyle }: InlineProps) {
  return (nodes ?? []).map((node, index) =>
    node.type === "hardBreak" ? (
      <Text key={index}>{"\n"}</Text>
    ) : (
      <Text key={index} style={inlineStyle(node)}>
        {node.text}
      </Text>
    ),
  );
}

type BlocksProps = {
  nodes: ContentNode[] | undefined;
  typography: Typography;
  inlineStyle: (node: ContentNode) => TextStyle;
  nested?: boolean;
};

function Blocks({ nodes, typography, inlineStyle, nested = false }: BlocksProps) {
  return (nodes ?? []).map((node, index) => {
    const gap = nested ? 0 : typography.blockGap;
    if (node.type === "heading") {
      const level = node.attrs?.level === 1 ? typography.title : typography.subtitle;
      return (
        <Text key={index} style={[styles.text, level, { marginBottom: gap }]}>
          <Inline nodes={node.content} inlineStyle={inlineStyle} />
        </Text>
      );
    }
    if (node.type === "bulletList" || node.type === "orderedList") {
      const start = typeof node.attrs?.start === "number" ? node.attrs.start : 1;
      return (
        <View key={index} style={{ marginBottom: gap }}>
          {(node.content ?? []).map((item, itemIndex) => (
            <View
              key={itemIndex}
              style={[styles.listItem, { marginBottom: typography.listItemGap }]}
            >
              <Text
                style={[styles.text, typography.body, { minWidth: typography.body.fontSize * 1.4 }]}
              >
                {node.type === "orderedList" ? `${start + itemIndex}.` : "•"}
              </Text>
              <View style={styles.listBody}>
                <Blocks
                  nodes={item.content}
                  typography={typography}
                  inlineStyle={inlineStyle}
                  nested
                />
              </View>
            </View>
          ))}
        </View>
      );
    }
    return (
      <Text key={index} style={[styles.text, typography.body, { marginBottom: gap }]}>
        <Inline nodes={node.content} inlineStyle={inlineStyle} />
      </Text>
    );
  });
}

export function ContentPreview({ content, placeholder, fontScale }: ContentPreviewProps) {
  const typography = editorTypography(fontScale);
  const inlineStyle = useInlineStyle();
  const document = parseContent(content);
  const empty = document.content.every((node) => !node.content || node.content.length === 0);

  return (
    <View style={styles.page}>
      {empty ? (
        <Text style={[styles.placeholder, typography.body]}>{placeholder}</Text>
      ) : (
        <Blocks nodes={document.content} typography={typography} inlineStyle={inlineStyle} />
      )}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  page: {
    flex: 1,
    overflow: "hidden",
    paddingTop: theme.spacing.pageTop,
    paddingLeft: theme.spacing.screen,
    paddingRight: theme.spacing.pageRight,
  },
  text: {
    color: theme.colors.ink,
  },
  placeholder: {
    color: theme.colors.inkMuted,
    fontStyle: "italic",
  },
  listItem: {
    flexDirection: "row",
  },
  listBody: {
    flex: 1,
  },
}));
