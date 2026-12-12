export type EmotionKey =
  "joy" | "trust" | "fear" | "surprise" | "sadness" | "disgust" | "anger" | "anticipation";

export const emotionKeys: readonly EmotionKey[] = [
  "joy",
  "trust",
  "fear",
  "surprise",
  "sadness",
  "disgust",
  "anger",
  "anticipation",
];

export const emotionPairs: readonly (readonly [EmotionKey, EmotionKey])[] = [
  ["joy", "sadness"],
  ["trust", "disgust"],
  ["fear", "anger"],
  ["surprise", "anticipation"],
];

export function isEmotionKey(value: unknown): value is EmotionKey {
  return typeof value === "string" && (emotionKeys as readonly string[]).includes(value);
}

export function toEmotionKey(value: unknown): EmotionKey | null {
  return isEmotionKey(value) ? value : null;
}
