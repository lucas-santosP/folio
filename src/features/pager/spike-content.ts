import { serializeContent, type ContentDocument, type ContentNode } from "@/features/editor";

type MarkName = "bold" | "italic" | "highlight" | "rust" | "moss" | "ocean" | "plum";

function text(value: string, ...marks: MarkName[]): ContentNode {
  if (marks.length === 0) {
    return { type: "text", text: value };
  }
  return {
    type: "text",
    text: value,
    marks: marks.map((mark) => {
      if (mark === "bold" || mark === "italic") {
        return { type: mark };
      }
      if (mark === "highlight") {
        return { type: "highlight", attrs: { color: "var(--highlight)" } };
      }
      return { type: "textStyle", attrs: { color: `var(--text-${mark})` } };
    }),
  };
}

function paragraph(...content: ContentNode[]): ContentNode {
  return { type: "paragraph", content };
}

function heading(level: 1 | 2, value: string): ContentNode {
  return { type: "heading", attrs: { level }, content: [text(value)] };
}

function list(type: "bulletList" | "orderedList", items: string[]): ContentNode {
  return {
    type,
    ...(type === "orderedList" ? { attrs: { start: 1 } } : {}),
    content: items.map((item) => ({ type: "listItem", content: [paragraph(text(item))] })),
  };
}

const formattedSample: ContentDocument = {
  type: "doc",
  content: [
    heading(1, "Rain, finally"),
    paragraph(
      text("Woke up before the alarm and just listened to it for a while. The whole week felt "),
      text("heavy", "italic"),
      text(", and today it simply "),
      text("let go", "bold"),
      text("."),
    ),
    heading(2, "Small wins"),
    list("bulletList", [
      "Finished the chapter I kept postponing",
      "Called grandma, she laughed the whole time",
      "Walked home instead of taking the bus",
    ]),
    paragraph(
      text("I want to remember how quiet the street was.", "highlight"),
      text(" Only the sound of the gutters."),
    ),
    paragraph(
      text("Colors: "),
      text("rust", "rust"),
      text(", "),
      text("moss", "moss"),
      text(", "),
      text("ocean", "ocean"),
      text(", "),
      text("plum", "plum"),
      text("."),
    ),
    list("orderedList", ["Coffee tastes better on grey days", "I should write more at night"]),
  ],
};

const sentence =
  "The morning started slow. I made coffee, sat by the window and watched the street wake up, one shop at a time. Later the light changed and everything looked a little softer than it had any right to.";

function longSample(): ContentDocument {
  const blocks: ContentNode[] = [heading(1, "A long page")];
  for (let index = 1; index <= 40; index += 1) {
    if (index % 10 === 0) {
      blocks.push(heading(2, `Part ${index / 10}`));
    }
    blocks.push(paragraph(index % 7 === 0 ? text(sentence, "highlight") : text(sentence)));
  }
  return { type: "doc", content: blocks };
}

export function spikeSeed(daysBack: number): string {
  if (daysBack === 0) {
    return serializeContent(formattedSample);
  }
  if (daysBack === 1) {
    return serializeContent(longSample());
  }
  return "";
}
