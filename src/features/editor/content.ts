import { textColorKeys, type TextColorKey } from "@/theme/tokens";

export const CONTENT_FORMAT_VERSION = 1;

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

const HIGHLIGHT_VALUE = "var(--highlight)";
const TEXT_COLOR_PATTERN = /^var\(--text-([a-z]+)\)$/;
const BLOCK_TYPES = new Set(["paragraph", "heading", "bulletList", "orderedList"]);

export function textColorValue(key: TextColorKey): string {
  return `var(--text-${key})`;
}

export function highlightValue(): string {
  return HIGHLIGHT_VALUE;
}

export function textColorKeyOf(value: unknown): TextColorKey | null {
  if (typeof value !== "string") {
    return null;
  }
  const match = TEXT_COLOR_PATTERN.exec(value);
  const key = match?.[1];
  if (key && (textColorKeys as readonly string[]).includes(key)) {
    return key as TextColorKey;
  }
  return null;
}

export function emptyDocument(): ContentDocument {
  return { type: "doc", content: [{ type: "paragraph" }] };
}

function plainTextDocument(text: string): ContentDocument {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter((block) => block.length > 0)
    .map((block) => ({ type: "paragraph", content: [{ type: "text", text: block }] }));
  return { type: "doc", content: paragraphs.length > 0 ? paragraphs : [{ type: "paragraph" }] };
}

function normalizeMarks(marks: ContentMark[] | undefined): ContentMark[] | undefined {
  if (!marks) {
    return undefined;
  }
  const result: ContentMark[] = [];
  for (const mark of marks) {
    if (mark.type === "bold" || mark.type === "italic") {
      result.push({ type: mark.type });
    } else if (mark.type === "highlight") {
      result.push({ type: "highlight", attrs: { color: HIGHLIGHT_VALUE } });
    } else if (mark.type === "textStyle") {
      const key = textColorKeyOf(mark.attrs?.color);
      if (key) {
        result.push({ type: "textStyle", attrs: { color: textColorValue(key) } });
      }
    }
  }
  return result.length > 0 ? result : undefined;
}

function normalizeInline(nodes: ContentNode[] | undefined): ContentNode[] {
  const result: ContentNode[] = [];
  for (const node of nodes ?? []) {
    if (node.type === "text" && typeof node.text === "string" && node.text.length > 0) {
      const marks = normalizeMarks(node.marks);
      result.push(
        marks ? { type: "text", text: node.text, marks } : { type: "text", text: node.text },
      );
    } else if (node.type === "hardBreak") {
      result.push({ type: "hardBreak" });
    } else if (node.content) {
      result.push(...normalizeInline(node.content));
    }
  }
  return result;
}

function textBlock(
  type: string,
  inline: ContentNode[],
  attrs?: Record<string, unknown>,
): ContentNode {
  const block: ContentNode = { type };
  if (attrs) {
    block.attrs = attrs;
  }
  if (inline.length > 0) {
    block.content = inline;
  }
  return block;
}

function normalizeListItem(node: ContentNode): ContentNode {
  const children = normalizeBlocks(node.content);
  return { type: "listItem", content: children.length > 0 ? children : [{ type: "paragraph" }] };
}

function normalizeBlocks(nodes: ContentNode[] | undefined): ContentNode[] {
  const result: ContentNode[] = [];
  for (const node of nodes ?? []) {
    if (node.type === "paragraph") {
      result.push(textBlock("paragraph", normalizeInline(node.content)));
    } else if (node.type === "heading") {
      const level = node.attrs?.level === 1 || node.attrs?.level === 2 ? node.attrs.level : null;
      result.push(
        level
          ? textBlock("heading", normalizeInline(node.content), { level })
          : textBlock("paragraph", normalizeInline(node.content)),
      );
    } else if (node.type === "bulletList" || node.type === "orderedList") {
      const items = (node.content ?? [])
        .filter((child) => child.type === "listItem")
        .map(normalizeListItem);
      if (items.length > 0) {
        const start = typeof node.attrs?.start === "number" ? node.attrs.start : 1;
        result.push(
          node.type === "orderedList"
            ? { type: "orderedList", attrs: { start }, content: items }
            : { type: "bulletList", content: items },
        );
      }
    } else if (node.content && node.content.some((child) => BLOCK_TYPES.has(child.type))) {
      result.push(...normalizeBlocks(node.content));
    } else {
      const inline = normalizeInline(node.content ?? (node.text ? [node] : []));
      if (inline.length > 0) {
        result.push(textBlock("paragraph", inline));
      }
    }
  }
  return result;
}

export function normalizeDocument(input: unknown): ContentDocument {
  if (typeof input !== "object" || input === null) {
    return emptyDocument();
  }
  const node = input as ContentNode;
  const blocks = normalizeBlocks(node.type === "doc" ? node.content : [node]);
  return { type: "doc", content: blocks.length > 0 ? blocks : [{ type: "paragraph" }] };
}

export function parseContent(stored: string): ContentDocument {
  if (stored.trim().length === 0) {
    return emptyDocument();
  }
  try {
    return normalizeDocument(JSON.parse(stored));
  } catch {
    return plainTextDocument(stored);
  }
}

export function serializeContent(document: ContentDocument): string {
  return JSON.stringify(document);
}

export function normalizeContent(json: unknown): string {
  return serializeContent(normalizeDocument(json));
}

function inlineText(nodes: ContentNode[] | undefined): string {
  return (nodes ?? [])
    .map((node) => (node.type === "hardBreak" ? "\n" : (node.text ?? "")))
    .join("");
}

function blockLines(nodes: ContentNode[] | undefined): string[] {
  const lines: string[] = [];
  for (const node of nodes ?? []) {
    if (node.type === "bulletList" || node.type === "orderedList") {
      for (const item of node.content ?? []) {
        lines.push(...blockLines(item.content));
      }
    } else {
      lines.push(inlineText(node.content));
    }
  }
  return lines;
}

export function toPlainText(stored: string): string {
  return blockLines(parseContent(stored).content)
    .filter((line) => line.trim().length > 0)
    .join("\n");
}

export type EntrySummary = {
  title: string;
  preview: string;
};

export function entrySummary(stored: string): EntrySummary {
  const blocks = parseContent(stored).content ?? [];
  const lines = blockLines(blocks)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line.length > 0);
  const heading = blocks.find(
    (node) => node.type === "heading" && inlineText(node.content).trim().length > 0,
  );
  const title = heading
    ? inlineText(heading.content).replace(/\s+/g, " ").trim()
    : (lines[0] ?? "");
  const titleIndex = lines.indexOf(title);
  const rest = titleIndex >= 0 ? lines.filter((line, index) => index !== titleIndex) : lines;
  return { title, preview: rest.join(" ") };
}

export function isEmptyContent(stored: string): boolean {
  return toPlainText(stored).trim().length === 0;
}

function markdownInline(nodes: ContentNode[] | undefined): string {
  return (nodes ?? [])
    .map((node) => {
      if (node.type === "hardBreak") {
        return "  \n";
      }
      let text = node.text ?? "";
      const types = new Set((node.marks ?? []).map((mark) => mark.type));
      if (types.has("highlight")) {
        text = `==${text}==`;
      }
      if (types.has("italic")) {
        text = `*${text}*`;
      }
      if (types.has("bold")) {
        text = `**${text}**`;
      }
      return text;
    })
    .join("");
}

function markdownBlocks(nodes: ContentNode[] | undefined, indent: string): string[] {
  const blocks: string[] = [];
  for (const node of nodes ?? []) {
    if (node.type === "heading") {
      const level = node.attrs?.level === 1 ? "#" : "##";
      blocks.push(`${indent}${level} ${markdownInline(node.content)}`);
    } else if (node.type === "bulletList" || node.type === "orderedList") {
      const start = typeof node.attrs?.start === "number" ? node.attrs.start : 1;
      const items = (node.content ?? []).map((item, index) => {
        const marker = node.type === "orderedList" ? `${start + index}. ` : "- ";
        const [first, ...rest] = markdownBlocks(
          item.content,
          `${indent}${" ".repeat(marker.length)}`,
        );
        const firstLine = (first ?? "").trimStart();
        return [`${indent}${marker}${firstLine}`, ...rest].join("\n");
      });
      blocks.push(items.join("\n"));
    } else {
      blocks.push(`${indent}${markdownInline(node.content)}`);
    }
  }
  return blocks;
}

export function toMarkdown(stored: string): string {
  return markdownBlocks(parseContent(stored).content, "")
    .filter((block) => block.trim().length > 0)
    .join("\n\n");
}
