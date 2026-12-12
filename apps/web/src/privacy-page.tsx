import { privacyPolicyFor, type PolicyBlock } from "@folio/shared";
import { useEffect } from "react";

function Block({ block }: { block: PolicyBlock }) {
  if (block.kind === "paragraph") {
    return <p>{block.text}</p>;
  }
  if (block.kind === "link") {
    return (
      <p>
        <a
          href={block.url}
          rel="noopener noreferrer"
          className="text-accent underline underline-offset-2"
        >
          {block.text}
        </a>
      </p>
    );
  }
  return (
    <ul className="list-disc space-y-2 pl-7">
      {block.items.map((item) => (
        <li key={item.text} className="pl-1">
          {item.label ? <strong className="font-semibold">{item.label} </strong> : null}
          {item.text}
        </li>
      ))}
    </ul>
  );
}

export function PrivacyPage() {
  const policy = privacyPolicyFor(navigator.language);

  useEffect(() => {
    document.documentElement.lang = policy.locale;
    document.title = `${policy.title} · Folio`;
  }, [policy]);

  return (
    <article className="pt-16">
      <header className="space-y-2 border-b border-rule pb-6">
        <h1 className="font-subhead text-[40px] leading-tight font-medium tracking-[-0.8px]">
          {policy.title}
        </h1>
        <p className="font-sans text-[13px] font-medium text-ink-muted">{policy.lastUpdated}</p>
      </header>
      <div className="mt-8 space-y-10 font-serif text-[18px] leading-[1.6]">
        <p>{policy.summary}</p>
        {policy.sections.map((section) => (
          <section key={section.heading} className="space-y-4">
            <h2 className="font-sans text-[12px] font-semibold tracking-[1.7px] text-accent uppercase">
              {section.heading}
            </h2>
            {section.blocks.map((block, index) => (
              <Block key={index} block={block} />
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
