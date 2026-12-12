import {
  SHARE_ID_BYTES,
  SHARE_LIFETIME_MS,
  createShareDocument,
  encodeBase64Url,
  encryptShare,
  shareUrl,
  signUpAnonymously,
  type FirebaseConfig,
} from "@folio/shared";

const config: FirebaseConfig = {
  apiKey: "demo-key",
  projectId: "demo-folio",
  emulatorHost: "127.0.0.1",
};

const key = crypto.getRandomValues(new Uint8Array(32));
const shareId = encodeBase64Url(crypto.getRandomValues(new Uint8Array(SHARE_ID_BYTES)));
const session = await signUpAnonymously(config);

await createShareDocument(
  config,
  session,
  shareId,
  encryptShare(
    {
      date: "2026-11-29",
      emotion: "trust",
      content: {
        type: "doc",
        content: [
          {
            type: "heading",
            attrs: { level: 1 },
            content: [{ type: "text", text: "Rain, finally" }],
          },
          {
            type: "paragraph",
            content: [
              { type: "text", text: "Fictitious sample. The whole week felt " },
              { type: "text", text: "heavy", marks: [{ type: "italic" }] },
              { type: "text", text: ", and today it simply " },
              { type: "text", text: "let go", marks: [{ type: "bold" }] },
              { type: "text", text: "." },
            ],
          },
          { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Small wins" }] },
          {
            type: "bulletList",
            content: [
              {
                type: "listItem",
                content: [
                  { type: "paragraph", content: [{ type: "text", text: "Finished the chapter" }] },
                ],
              },
              {
                type: "listItem",
                content: [{ type: "paragraph", content: [{ type: "text", text: "Walked home" }] }],
              },
            ],
          },
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "Quiet street.",
                marks: [{ type: "highlight", attrs: { color: "var(--highlight)" } }],
              },
              { type: "text", text: " Colors: " },
              {
                type: "text",
                text: "rust",
                marks: [{ type: "textStyle", attrs: { color: "var(--text-rust)" } }],
              },
              { type: "text", text: ", " },
              {
                type: "text",
                text: "ocean",
                marks: [{ type: "textStyle", attrs: { color: "var(--text-ocean)" } }],
              },
            ],
          },
        ],
      },
    },
    { key, iv: crypto.getRandomValues(new Uint8Array(12)) },
  ),
  new Date(Date.now() + SHARE_LIFETIME_MS - 60_000),
);

console.log(shareUrl(process.argv[2] ?? "http://localhost:5173", shareId, key));
