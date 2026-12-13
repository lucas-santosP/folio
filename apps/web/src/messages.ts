import type { EmotionKey } from "@folio/shared";

export type Locale = "en" | "pt-BR";

export type Messages = {
  opening: string;
  invalidTitle: string;
  invalidBody: string;
  goneTitle: string;
  goneBody: string;
  errorTitle: string;
  errorBody: string;
  emotionOfTheDay: string;
  emotions: Record<EmotionKey, string>;
  footerSharedFrom: string;
  footerExpiry: string;
  privacyPolicy: string;
  sourceCode: string;
};

const en: Messages = {
  opening: "Opening the page…",
  invalidTitle: "This link is incomplete",
  invalidBody:
    "The address must be opened exactly as it was sent, including the part after the # sign.",
  goneTitle: "This page is no longer available",
  goneBody: "The link expired or the person who wrote it stopped sharing this day.",
  errorTitle: "Couldn’t open this page",
  errorBody: "Check your connection and reload the page.",
  emotionOfTheDay: "Emotion of the day: ",
  emotions: {
    joy: "Joy",
    trust: "Trust",
    fear: "Fear",
    surprise: "Surprise",
    sadness: "Sadness",
    disgust: "Disgust",
    anger: "Anger",
    anticipation: "Anticipation",
  },
  footerSharedFrom: "Shared privately from",
  footerExpiry: "Links expire after 7 days, and the writer can stop sharing at any time.",
  privacyPolicy: "Privacy policy",
  sourceCode: "Source code",
};

const ptBR: Messages = {
  opening: "Abrindo a página…",
  invalidTitle: "Este link está incompleto",
  invalidBody:
    "O endereço precisa ser aberto exatamente como foi enviado, incluindo a parte depois do sinal #.",
  goneTitle: "Esta página não está mais disponível",
  goneBody: "O link expirou ou a pessoa que escreveu parou de compartilhar este dia.",
  errorTitle: "Não foi possível abrir esta página",
  errorBody: "Verifique sua conexão e recarregue a página.",
  emotionOfTheDay: "Emoção do dia: ",
  emotions: {
    joy: "Alegria",
    trust: "Confiança",
    fear: "Medo",
    surprise: "Surpresa",
    sadness: "Tristeza",
    disgust: "Nojo",
    anger: "Raiva",
    anticipation: "Antecipação",
  },
  footerSharedFrom: "Compartilhado de forma privada pelo",
  footerExpiry:
    "Os links expiram depois de 7 dias, e quem escreveu pode parar de compartilhar a qualquer momento.",
  privacyPolicy: "Política de privacidade",
  sourceCode: "Código-fonte",
};

const messagesByLocale: Record<Locale, Messages> = { en, "pt-BR": ptBR };

export function resolveLocale(tag: string | undefined): Locale {
  const language = tag?.split(/[-_]/)[0]?.toLowerCase();
  return language === "pt" ? "pt-BR" : "en";
}

export const locale: Locale = resolveLocale(navigator.language);

export const messages: Messages = messagesByLocale[locale];

export function capitalizeFirst(value: string): string {
  const [first = "", ...rest] = Array.from(value);
  return first.toLocaleUpperCase(locale) + rest.join("");
}
