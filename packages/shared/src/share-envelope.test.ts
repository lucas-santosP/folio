import { describe, expect, test } from "bun:test";

import { decodeBase64Url, encodeBase64Url } from "./base64url";
import {
  SHARE_ID_BYTES,
  decryptShare,
  encryptShare,
  isShareId,
  shareUrl,
  type SharePayload,
} from "./share-envelope";

function randomBytes(length: number): Uint8Array<ArrayBuffer> {
  return crypto.getRandomValues(new Uint8Array(length));
}

const payload: SharePayload = {
  date: "2026-12-10",
  content: {
    type: "doc",
    content: [{ type: "paragraph", content: [{ type: "text", text: "Fictitious test entry" }] }],
  },
  emotion: "joy",
};

describe("base64url", () => {
  test("round-trips every length", () => {
    for (let length = 0; length < 40; length += 1) {
      const bytes = randomBytes(length);
      expect(decodeBase64Url(encodeBase64Url(bytes))).toEqual(bytes);
    }
  });

  test("rejects foreign characters", () => {
    expect(decodeBase64Url("ab+/")).toBeNull();
  });
});

describe("share envelope", () => {
  test("encrypts and decrypts with the fragment key", () => {
    const key = randomBytes(32);
    const envelope = encryptShare(payload, { key, iv: randomBytes(12) });
    expect(envelope.ciphertext).not.toContain("Fictitious");
    expect(decryptShare(envelope, encodeBase64Url(key))).toEqual(payload);
  });

  test("a wrong key yields nothing", () => {
    const envelope = encryptShare(payload, { key: randomBytes(32), iv: randomBytes(12) });
    expect(decryptShare(envelope, encodeBase64Url(randomBytes(32)))).toBeNull();
  });

  test("tampered ciphertext is rejected", () => {
    const key = randomBytes(32);
    const envelope = encryptShare(payload, { key, iv: randomBytes(12) });
    const bytes = decodeBase64Url(envelope.ciphertext) as Uint8Array;
    bytes[0] = (bytes[0] ?? 0) ^ 1;
    const tampered = { ...envelope, ciphertext: encodeBase64Url(bytes) };
    expect(decryptShare(tampered, encodeBase64Url(key))).toBeNull();
  });

  test("decrypts with WebCrypto too (the web viewer path)", async () => {
    const key = randomBytes(32);
    const iv = randomBytes(12);
    const envelope = encryptShare(payload, { key, iv });
    const cryptoKey = await crypto.subtle.importKey("raw", key, "AES-GCM", false, ["decrypt"]);
    const plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      cryptoKey,
      decodeBase64Url(envelope.ciphertext) as Uint8Array<ArrayBuffer>,
    );
    expect(JSON.parse(new TextDecoder().decode(plain))).toEqual(payload);
  });

  test("builds the link with the key in the fragment", () => {
    const id = encodeBase64Url(randomBytes(SHARE_ID_BYTES));
    const key = randomBytes(32);
    const url = shareUrl("https://folio.example/", id, key);
    expect(url).toBe(`https://folio.example/s/${id}#${encodeBase64Url(key)}`);
    expect(isShareId(id)).toBe(true);
    expect(isShareId("short")).toBe(false);
  });
});
