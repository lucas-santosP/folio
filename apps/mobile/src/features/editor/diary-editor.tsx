import {
  BoldBridge,
  BulletListBridge,
  ColorBridge,
  CoreBridge,
  HardBreakBridge,
  HeadingBridge,
  HighlightBridge,
  HistoryBridge,
  ItalicBridge,
  OrderedListBridge,
  PlaceholderBridge,
  RichText,
  useBridgeState,
  useEditorBridge,
  useEditorContent,
  type EditorBridge,
} from "@10play/tentap-editor";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AppState, View } from "react-native";
import type { WebViewNavigation } from "react-native-webview";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import type { FontScaleKey } from "@/theme/tokens";

import { normalizeContent, parseContent } from "./content";
import {
  EDITOR_BASE_URL,
  EDITOR_BOTTOM_INSET,
  editorFontFacesCss,
  editorThemeCss,
} from "./editor-css";

export type DiaryEditorBridge = EditorBridge;

const CHANGE_DEBOUNCE_MS = 800;
const BACKGROUND_SAVE_TIMEOUT_MS = 1500;
const THEME_STYLE_TAG = "folio-theme";
const ALLOWED_URL_PREFIXES = ["about:blank", "data:", EDITOR_BASE_URL];

type DiaryEditorOptions = {
  initialContent: string;
  placeholder: string;
  fontScale: FontScaleKey;
  onChangeContent?: (content: string) => void;
};

export function useDiaryEditor({
  initialContent,
  placeholder,
  fontScale,
  onChangeContent,
}: DiaryEditorOptions): DiaryEditorBridge {
  const { theme } = useUnistyles();
  const css = editorThemeCss({
    colors: theme.colors,
    textColors: theme.textColors,
    fontScale,
  });
  const [bridgeExtensions] = useState(() => [
    CoreBridge.configureCSS(`${editorFontFacesCss()}\n${css}`),
    BoldBridge,
    ItalicBridge,
    HeadingBridge.configureExtension({ levels: [1, 2] }),
    BulletListBridge,
    OrderedListBridge,
    HighlightBridge,
    ColorBridge,
    HistoryBridge,
    HardBreakBridge,
    PlaceholderBridge.configureExtension({ placeholder }),
  ]);
  const [initialDocument] = useState(() => parseContent(initialContent));
  const editor = useEditorBridge({
    bridgeExtensions,
    initialContent: initialDocument,
    autofocus: false,
    avoidIosKeyboard: true,
    scrollBottomOffset: EDITOR_BOTTOM_INSET,
    webviewBaseURL: EDITOR_BASE_URL,
    theme: {
      webview: { backgroundColor: "transparent" },
      webviewContainer: { backgroundColor: "transparent" },
    },
  });
  const json = useEditorContent(editor, { type: "json", debounceInterval: CHANGE_DEBOUNCE_MS });
  const onChangeRef = useRef(onChangeContent);

  useEffect(() => {
    onChangeRef.current = onChangeContent;
  }, [onChangeContent]);

  useEffect(() => {
    editor.injectCSS(css, THEME_STYLE_TAG);
  }, [css, editor]);

  useEffect(() => {
    editor.setPlaceholder(placeholder);
  }, [editor, placeholder]);

  useEffect(() => {
    if (json) {
      onChangeRef.current?.(normalizeContent(json));
    }
  }, [json]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") {
        readEditorContent(editor, BACKGROUND_SAVE_TIMEOUT_MS).then((latest) => {
          if (latest !== null) {
            onChangeRef.current?.(latest);
          }
        });
      }
    });
    return () => subscription.remove();
  }, [editor]);

  return editor;
}

export async function readEditorContent(
  editor: DiaryEditorBridge,
  timeoutMs: number,
): Promise<string | null> {
  if (!editor.getEditorState().isReady) {
    return null;
  }
  const timeout = new Promise<null>((resolve) => {
    setTimeout(() => resolve(null), timeoutMs);
  });
  try {
    const json = await Promise.race([editor.getJSON(), timeout]);
    return json ? normalizeContent(json) : null;
  } catch {
    return null;
  }
}

function isAllowedNavigation(request: WebViewNavigation): boolean {
  return ALLOWED_URL_PREFIXES.some((prefix) => request.url.startsWith(prefix));
}

type DiaryEditorProps = {
  editor: DiaryEditorBridge;
  fallback?: ReactNode;
};

export function DiaryEditor({ editor, fallback }: DiaryEditorProps) {
  const state = useBridgeState(editor);
  return (
    <View style={styles.container}>
      <View style={styles.editorLayer(state.isReady)}>
        <RichText
          editor={editor}
          originWhitelist={ALLOWED_URL_PREFIXES.map((prefix) => `${prefix}*`)}
          onShouldStartLoadWithRequest={isAllowedNavigation}
          setSupportMultipleWindows={false}
          allowFileAccess
          allowFileAccessFromFileURLs
          allowUniversalAccessFromFileURLs={false}
          mixedContentMode="never"
          geolocationEnabled={false}
          javaScriptCanOpenWindowsAutomatically={false}
          overScrollMode="never"
        />
      </View>
      {state.isReady ? null : (
        <View pointerEvents="none" style={styles.fallback}>
          {fallback}
        </View>
      )}
    </View>
  );
}

export function useEditorFocus(editor: DiaryEditorBridge): boolean {
  return useBridgeState(editor).isFocused;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  editorLayer: (ready: boolean) => ({
    flex: 1,
    opacity: ready ? 1 : 0,
  }),
  fallback: {
    ...StyleSheet.absoluteFillObject,
  },
});
