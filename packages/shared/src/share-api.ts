import { SHARE_ENVELOPE_VERSION, type ShareEnvelope } from "./share-envelope";

export type FirebaseConfig = {
  apiKey: string;
  projectId: string;
  emulatorHost?: string;
};

export type AnonymousSession = {
  uid: string;
  idToken: string;
  refreshToken: string;
  expiresAt: number;
};

export class ShareApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const TOKEN_SAFETY_MARGIN_MS = 60_000;

function authBase(config: FirebaseConfig): string {
  return config.emulatorHost
    ? `http://${config.emulatorHost}:9099/identitytoolkit.googleapis.com/v1`
    : "https://identitytoolkit.googleapis.com/v1";
}

function tokenBase(config: FirebaseConfig): string {
  return config.emulatorHost
    ? `http://${config.emulatorHost}:9099/securetoken.googleapis.com/v1`
    : "https://securetoken.googleapis.com/v1";
}

function firestoreBase(config: FirebaseConfig): string {
  const host = config.emulatorHost
    ? `http://${config.emulatorHost}:8080`
    : "https://firestore.googleapis.com";
  return `${host}/v1/projects/${config.projectId}/databases/(default)/documents`;
}

function documentName(config: FirebaseConfig, shareId: string): string {
  return `projects/${config.projectId}/databases/(default)/documents/shares/${shareId}`;
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  const text = await response.text();
  if (!response.ok) {
    throw new ShareApiError(response.status, text.slice(0, 300));
  }
  return text ? (JSON.parse(text) as Record<string, unknown>) : {};
}

function sessionFrom(
  uid: string,
  idToken: unknown,
  refreshToken: unknown,
  expiresIn: unknown,
): AnonymousSession {
  if (typeof idToken !== "string" || typeof refreshToken !== "string") {
    throw new ShareApiError(500, "Malformed auth response");
  }
  const seconds = Number(expiresIn) || 3600;
  return { uid, idToken, refreshToken, expiresAt: Date.now() + seconds * 1000 };
}

export async function signUpAnonymously(config: FirebaseConfig): Promise<AnonymousSession> {
  const response = await fetch(`${authBase(config)}/accounts:signUp?key=${config.apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ returnSecureToken: true }),
  });
  const data = await readJson(response);
  if (typeof data.localId !== "string") {
    throw new ShareApiError(500, "Malformed sign-up response");
  }
  return sessionFrom(data.localId, data.idToken, data.refreshToken, data.expiresIn);
}

export async function refreshSession(
  config: FirebaseConfig,
  session: AnonymousSession,
): Promise<AnonymousSession> {
  if (session.expiresAt - TOKEN_SAFETY_MARGIN_MS > Date.now()) {
    return session;
  }
  const response = await fetch(`${tokenBase(config)}/token?key=${config.apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(session.refreshToken)}`,
  });
  const data = await readJson(response);
  return sessionFrom(session.uid, data.id_token, data.refresh_token, data.expires_in);
}

function envelopeFields(envelope: ShareEnvelope) {
  return {
    v: { integerValue: String(envelope.v) },
    iv: { stringValue: envelope.iv },
    ciphertext: { stringValue: envelope.ciphertext },
  };
}

async function commit(
  config: FirebaseConfig,
  session: AnonymousSession,
  write: Record<string, unknown>,
): Promise<void> {
  const response = await fetch(`${firestoreBase(config)}:commit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.idToken}`,
    },
    body: JSON.stringify({ writes: [write] }),
  });
  await readJson(response);
}

export async function createShareDocument(
  config: FirebaseConfig,
  session: AnonymousSession,
  shareId: string,
  envelope: ShareEnvelope,
  expiresAt: Date,
): Promise<void> {
  await commit(config, session, {
    update: {
      name: documentName(config, shareId),
      fields: {
        ...envelopeFields(envelope),
        ownerUid: { stringValue: session.uid },
        expiresAt: { timestampValue: expiresAt.toISOString() },
      },
    },
    currentDocument: { exists: false },
    updateTransforms: [
      { fieldPath: "createdAt", setToServerValue: "REQUEST_TIME" },
      { fieldPath: "updatedAt", setToServerValue: "REQUEST_TIME" },
    ],
  });
}

export async function updateShareDocument(
  config: FirebaseConfig,
  session: AnonymousSession,
  shareId: string,
  envelope: ShareEnvelope,
): Promise<void> {
  await commit(config, session, {
    update: { name: documentName(config, shareId), fields: envelopeFields(envelope) },
    updateMask: { fieldPaths: ["v", "iv", "ciphertext"] },
    currentDocument: { exists: true },
    updateTransforms: [{ fieldPath: "updatedAt", setToServerValue: "REQUEST_TIME" }],
  });
}

export async function deleteShareDocument(
  config: FirebaseConfig,
  session: AnonymousSession,
  shareId: string,
): Promise<void> {
  const response = await fetch(`${firestoreBase(config)}/shares/${shareId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${session.idToken}` },
  });
  await readJson(response);
}

export async function fetchShareDocument(
  config: FirebaseConfig,
  shareId: string,
): Promise<ShareEnvelope | null> {
  const response = await fetch(`${firestoreBase(config)}/shares/${shareId}?key=${config.apiKey}`);
  if (response.status === 404 || response.status === 403) {
    return null;
  }
  const data = await readJson(response);
  const fields = data.fields as Record<string, Record<string, unknown>> | undefined;
  const iv = fields?.iv?.stringValue;
  const ciphertext = fields?.ciphertext?.stringValue;
  const version = Number(fields?.v?.integerValue);
  if (
    typeof iv !== "string" ||
    typeof ciphertext !== "string" ||
    version !== SHARE_ENVELOPE_VERSION
  ) {
    return null;
  }
  return { v: SHARE_ENVELOPE_VERSION, iv, ciphertext };
}
