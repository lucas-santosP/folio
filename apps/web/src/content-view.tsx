import {
  textColorKeyOf,
  type ContentMark,
  type ContentNode,
  type TextColorKey,
} from "@folio/shared";
import type { ReactNode } from "react";

const textColorClass: Record<TextColorKey, string> = {
  rust: "text-[var(--text-rust)]",
  moss: "text-[var(--text-moss)]",
  ocean: "text-[var(--text-ocean)]",
  plum: "text-[var(--text-plum)]",
};

function applyMarks(text: ReactNode, marks: ContentMark[] | undefined): ReactNode {
  let result = text;
  for (const mark of marks ?? []) {
    if (mark.type === "bold") {
      result = <strong className="font-bold">{result}</strong>;
    } else if (mark.type === "italic") {
      result = <em>{result}</em>;
    } else if (mark.type === "highlight") {
      result = <mark>{result}</mark>;
    } else if (mark.type === "textStyle") {
      const key = textColorKeyOf(mark.attrs?.color);
      if (key) {
        result = <span className={textColorClass[key]}>{result}</span>;
      }
    }
  }
  return result;
}

function Inline({ nodes }: { nodes: ContentNode[] | undefined }) {
  return (
    <>
      {(nodes ?? []).map((node, index) => {
        if (node.type === "hardBreak") {
          return <br key={index} />;
        }
        if (node.type === "text" && typeof node.text === "string") {
          return <span key={index}>{applyMarks(node.text, node.marks)}</span>;
        }
        return null;
      })}
    </>
  );
}

function Block({ node }: { node: ContentNode }) {
  if (node.type === "heading") {
    if (node.attrs?.level === 1) {
      return (
        <h2 className="font-subhead text-[1.75em] leading-[1.15] font-medium tracking-[-0.015em]">
          <Inline nodes={node.content} />
        </h2>
      );
    }
    return (
      <h3 className="font-sans text-[1.05em] leading-[1.3] font-semibold">
        <Inline nodes={node.content} />
      </h3>
    );
  }
  if (node.type === "bulletList" || node.type === "orderedList") {
    const items = (node.content ?? []).map((item, index) => (
      <li key={index} className="pl-1">
        <Blocks nodes={item.content} />
      </li>
    ));
    if (node.type === "orderedList") {
      const start = typeof node.attrs?.start === "number" ? node.attrs.start : 1;
      return (
        <ol start={start} className="list-decimal space-y-1 pl-7">
          {items}
        </ol>
      );
    }
    return <ul className="list-disc space-y-1 pl-7">{items}</ul>;
  }
  if (node.type === "paragraph") {
    return (
      <p className="min-h-[1.6em]">
        <Inline nodes={node.content} />
      </p>
    );
  }
  return null;
}

function Blocks({ nodes }: { nodes: ContentNode[] | undefined }) {
  return (
    <>
      {(nodes ?? []).map((node, index) => (
        <Block key={index} node={node} />
      ))}
    </>
  );
}

export function ContentView({ nodes }: { nodes: ContentNode[] }) {
  return (
    <div className="space-y-[14px] font-serif text-[18px] leading-[1.6]">
      <Blocks nodes={nodes} />
    </div>
  );
}
