export type ContentMark = {
  type: string;
  attrs?: Record<string, unknown>;
};

export type ContentNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: ContentNode[];
  text?: string;
  marks?: ContentMark[];
};

export type ContentDocument = ContentNode & { type: "doc"; content: ContentNode[] };

export const textColorKeys = ["rust", "moss", "ocean", "plum"] as const;

export type TextColorKey = (typeof textColorKeys)[number];

const TEXT_COLOR_PATTERN = /^var\(--text-([a-z]+)\)$/;

export function textColorKeyOf(value: unknown): TextColorKey | null {
  if (typeof value !== "string") {
    return null;
  }
  const key = TEXT_COLOR_PATTERN.exec(value)?.[1];
  return key && (textColorKeys as readonly string[]).includes(key) ? (key as TextColorKey) : null;
}
