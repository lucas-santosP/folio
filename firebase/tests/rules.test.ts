import { describe, expect, test } from "bun:test";

import {
  SHARE_ID_BYTES,
  ShareApiError,
  createShareDocument,
  decryptShare,
  deleteShareDocument,
  encodeBase64Url,
  encryptShare,
  fetchShareDocument,
  refreshSession,
  signUpAnonymously,
  updateShareDocument,
  type AnonymousSession,
  type FirebaseConfig,
  type SharePayload,
} from "@folio/shared";

const config: FirebaseConfig = {
  apiKey: "demo-key",
  projectId: "demo-folio",
  emulatorHost: "127.0.0.1",
};

const documents = `http://127.0.0.1:8080/v1/projects/${config.projectId}/databases/(default)/documents`;

function randomBytes(length: number): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(length));
}

function newShareId(): string {
  return encodeBase64Url(randomBytes(SHARE_ID_BYTES));
}

const payload: SharePayload = {
  date: "2026-12-10",
  content: {
    type: "doc",
    content: [{ type: "paragraph", content: [{ type: "text", text: "Fictitious entry" }] }],
  },
  emotion: "trust",
};

function envelope() {
  const key = randomBytes(32);
  return { key, envelope: encryptShare(payload, { key, iv: randomBytes(12) }) };
}

async function expectDenied(action: Promise<unknown>): Promise<void> {
  try {
    await action;
  } catch (error) {
    expect(error).toBeInstanceOf(ShareApiError);
    expect((error as ShareApiError).status).toBe(403);
    return;
  }
  throw new Error("Expected the request to be denied");
}

async function rawWrite(session: AnonymousSession | null, shareId: string, fields: object) {
  const response = await fetch(`${documents}:commit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(session ? { Authorization: `Bearer ${session.idToken}` } : {}),
    },
    body: JSON.stringify({
      writes: [
        {
          update: {
            name: `projects/${config.projectId}/databases/(default)/documents/shares/${shareId}`,
            fields,
          },
          updateTransforms: [
            { fieldPath: "createdAt", setToServerValue: "REQUEST_TIME" },
            { fieldPath: "updatedAt", setToServerValue: "REQUEST_TIME" },
          ],
        },
      ],
    }),
  });
  return response.status;
}

describe("shares", () => {
  test("owner creates; anyone reads and decrypts with the fragment key", async () => {
    const session = await signUpAnonymously(config);
    const shareId = newShareId();
    const { key, envelope: sealed } = envelope();
    await createShareDocument(config, session, shareId, sealed);

    const fetched = await fetchShareDocument(config, shareId);
    expect(fetched).not.toBeNull();
    expect(decryptShare(fetched!, encodeBase64Url(key))).toEqual(payload);
  });

  test("owner updates and revokes; a revoked link reads as gone", async () => {
    const session = await signUpAnonymously(config);
    const shareId = newShareId();
    await createShareDocument(config, session, shareId, envelope().envelope);
    await updateShareDocument(config, session, shareId, envelope().envelope);
    await deleteShareDocument(config, session, shareId);
    expect(await fetchShareDocument(config, shareId)).toBeNull();
  });

  test("another user can neither update nor delete", async () => {
    const owner = await signUpAnonymously(config);
    const stranger = await signUpAnonymously(config);
    const shareId = newShareId();
    await createShareDocument(config, owner, shareId, envelope().envelope);
    await expectDenied(updateShareDocument(config, stranger, shareId, envelope().envelope));
    await expectDenied(deleteShareDocument(config, stranger, shareId));
    expect(await fetchShareDocument(config, shareId)).not.toBeNull();
  });

  test("listing shares is denied", async () => {
    const response = await fetch(`${documents}/shares?key=${config.apiKey}`);
    expect(response.status).toBe(403);
  });

  test("unauthenticated create is denied", async () => {
    const sealed = envelope().envelope;
    const status = await rawWrite(null, newShareId(), {
      ownerUid: { stringValue: "someone" },
      v: { integerValue: "1" },
      iv: { stringValue: sealed.iv },
      ciphertext: { stringValue: sealed.ciphertext },
    });
    expect(status).toBe(403);
  });

  test("create with a foreign owner, extra fields or a bad id is denied", async () => {
    const session = await signUpAnonymously(config);
    const sealed = envelope().envelope;
    const base = {
      v: { integerValue: "1" },
      iv: { stringValue: sealed.iv },
      ciphertext: { stringValue: sealed.ciphertext },
    };
    expect(
      await rawWrite(session, newShareId(), { ...base, ownerUid: { stringValue: "someone" } }),
    ).toBe(403);
    expect(
      await rawWrite(session, newShareId(), {
        ...base,
        ownerUid: { stringValue: session.uid },
        date: { stringValue: "2026-12-10" },
      }),
    ).toBe(403);
    expect(
      await rawWrite(session, "short-id", { ...base, ownerUid: { stringValue: session.uid } }),
    ).toBe(403);
  });

  test("plaintext never reaches the server", async () => {
    const session = await signUpAnonymously(config);
    const shareId = newShareId();
    await createShareDocument(config, session, shareId, envelope().envelope);
    const response = await fetch(`${documents}/shares/${shareId}`);
    const body = await response.text();
    expect(body).not.toContain("Fictitious");
    expect(body).not.toContain("2026-12-10");
  });

  test("tokens refresh", async () => {
    const session = await signUpAnonymously(config);
    const refreshed = await refreshSession(config, { ...session, expiresAt: 0 });
    expect(refreshed.uid).toBe(session.uid);
    expect(refreshed.idToken.length).toBeGreaterThan(10);
  });
});
