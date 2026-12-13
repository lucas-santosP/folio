import { SOURCE_CODE_URL, type EmotionKey } from "@folio/shared";
import { useEffect, useState } from "react";

import { readFirebaseConfig } from "./config";
import { ContentView } from "./content-view";
import { capitalizeFirst, locale, messages } from "./messages";
import { PrivacyPage } from "./privacy-page";
import { loadSharedDay, readLink, type SharedDayState } from "./shared-day";

const emotionDotClass: Record<EmotionKey, string> = {
  joy: "bg-[var(--emotion-joy)]",
  trust: "bg-[var(--emotion-trust)]",
  fear: "bg-[var(--emotion-fear)]",
  surprise: "bg-[var(--emotion-surprise)]",
  sadness: "bg-[var(--emotion-sadness)]",
  disgust: "bg-[var(--emotion-disgust)]",
  anger: "bg-[var(--emotion-anger)]",
  anticipation: "bg-[var(--emotion-anticipation)]",
};

function initialState(): { state: SharedDayState; link: ReturnType<typeof readLink> } {
  const link = readLink(window.location);
  return { state: link ? { kind: "loading" } : { kind: "invalid" }, link };
}

function parseDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function Message({ title, body }: { title: string; body: string }) {
  return (
    <div className="space-y-3 pt-24">
      <h1 className="font-subhead text-[32px] leading-tight font-medium">{title}</h1>
      <p className="font-serif text-[18px] leading-relaxed text-ink-muted">{body}</p>
    </div>
  );
}

function SharedPage({ state }: { state: SharedDayState }) {
  if (state.kind === "loading") {
    return <p className="pt-24 font-sans text-sm text-ink-muted">{messages.opening}</p>;
  }
  if (state.kind === "invalid") {
    return <Message title={messages.invalidTitle} body={messages.invalidBody} />;
  }
  if (state.kind === "gone") {
    return <Message title={messages.goneTitle} body={messages.goneBody} />;
  }
  if (state.kind === "error") {
    return <Message title={messages.errorTitle} body={messages.errorBody} />;
  }

  const { payload } = state;
  const date = parseDate(payload.date);
  const dayNumber = date ? String(date.getDate()) : payload.date;
  const weekday = date ? capitalizeFirst(date.toLocaleDateString(locale, { weekday: "long" })) : "";
  const monthYear = date
    ? capitalizeFirst(date.toLocaleDateString(locale, { month: "long", year: "numeric" }))
    : "";

  return (
    <article className="pt-10">
      <header className="flex items-end gap-4 border-b border-rule pb-6">
        <span className="font-display text-[84px] leading-[0.8] font-medium tracking-[-2.5px]">
          {dayNumber}
        </span>
        <span className="flex flex-col gap-1 pb-1">
          <span className="font-serif text-[20px] italic">{weekday}</span>
          <span className="font-sans text-[14px] font-medium text-ink-muted">{monthYear}</span>
        </span>
      </header>
      {payload.emotion ? (
        <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-track px-3 py-1.5 font-sans text-[13px] font-semibold">
          <span
            aria-hidden="true"
            className={`inline-block size-2 rounded-full ${emotionDotClass[payload.emotion]}`}
          />
          <span>
            <span className="sr-only">{messages.emotionOfTheDay}</span>
            {messages.emotions[payload.emotion]}
          </span>
        </p>
      ) : null}
      <div className="mt-8">
        <ContentView nodes={payload.content.content} />
      </div>
    </article>
  );
}

function Footer({ onPrivacyPage }: { onPrivacyPage: boolean }) {
  return (
    <footer className="mt-16 border-t border-rule/20 pt-4 font-sans text-[12px] text-ink-muted">
      {onPrivacyPage ? null : (
        <>
          {messages.footerSharedFrom} <span className="font-serif text-[14px] italic">Folio</span>.{" "}
          {messages.footerExpiry}{" "}
          <a href="/privacy" className="underline underline-offset-2">
            {messages.privacyPolicy}
          </a>
          {" · "}
        </>
      )}
      <a href={SOURCE_CODE_URL} rel="noopener noreferrer" className="underline underline-offset-2">
        {messages.sourceCode}
      </a>
    </footer>
  );
}

function isPrivacyPath(pathname: string): boolean {
  return pathname.replace(/\/+$/, "") === "/privacy";
}

export function App() {
  if (isPrivacyPath(window.location.pathname)) {
    return (
      <main className="mx-auto min-h-dvh max-w-[680px] px-6 pb-24">
        <PrivacyPage />
        <Footer onPrivacyPage />
      </main>
    );
  }
  return <SharedDayApp />;
}

function SharedDayApp() {
  const [{ state, link }] = useState(initialState);
  const [current, setCurrent] = useState<SharedDayState>(state);

  useEffect(() => {
    const config = readFirebaseConfig();
    if (!link) {
      return;
    }
    if (!config) {
      setCurrent({ kind: "error" });
      return;
    }
    let cancelled = false;
    loadSharedDay(config, link.shareId, link.key).then((next) => {
      if (!cancelled) {
        setCurrent(next);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [link]);

  return (
    <main className="mx-auto min-h-dvh max-w-[680px] px-6 pb-24">
      <SharedPage state={current} />
      <Footer onPrivacyPage={false} />
    </main>
  );
}
