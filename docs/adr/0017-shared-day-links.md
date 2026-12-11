# 0017 — Share a day by link, end-to-end encrypted

Status: Proposed · 2026-12-10 · Implemented on branch `share-link` (needs a real Firebase project to go live)

## Context

The user wants to send one day to a trusted person (for example a psychologist) as a simple web link. The page must not identify the writer, and the writer must be able to stop sharing at any time, after which nobody with the link can read it.

The diary is local-first ([0001](0001-local-first-no-backend-mvp.md)) and holds personal, arguably health-related text. A shared link puts that text on a server and in the hands of anyone who gets the URL.

## Decision

- **Snapshot, not live.** Sharing uploads a copy of the day (content, date, emotion) as it is at that moment. The app offers "Update shared page" when the day changed since, and "Stop sharing".
- **End-to-end encryption, key in the URL fragment.**
  - On share, the app generates a random 256-bit key and a random 128-bit share id (`expo-crypto` secure random).
  - The payload is encrypted with AES-256-GCM (`@noble/ciphers`, audited, pure JS); the server stores only `{ v, iv, ciphertext }`.
  - Link: `https://<host>/s/<shareId>#<key>`. Browsers never send the fragment to the server, so neither Firebase nor the project owner can read shared pages. The viewer decrypts with WebCrypto.
  - Consequence: whoever holds the full link can read the page until it is revoked. The UI says so before the first share.
- **Backend: Firebase Spark (free) plan**, Cloud Firestore in `southamerica-east1`, Anonymous Authentication, Hosting for the viewer. No Cloud Functions (they require the paid Blaze plan). Quotas are generous for this use; check current Spark limits before release.
  - The user asked to avoid anything paid; Firestore is included in Spark. If that changes, Realtime Database is the fallback (same document shape, rules rewritten).
- **No account needed.** The app signs in anonymously the first time the user shares. The anonymous uid owns the shares; nothing in Firebase ties it to a person. If the user later signs in with Google ([0019](0019-optional-google-sign-in.md)), the anonymous account is linked so existing shares keep working.
- **Firestore document** `shares/{shareId}`: `ownerUid`, `v` (envelope version), `iv`, `ciphertext` (base64url), `createdAt`, `updatedAt` (server timestamps).
- **Security rules** (tested against the emulator):
  - `get`: anyone (the id is unguessable). `list`: nobody, so ids cannot be enumerated.
  - `create`: signed-in user, `ownerUid == auth.uid`, exact field set, size caps.
  - `update`: owner only, cannot change `ownerUid` or `createdAt`.
  - `delete`: owner only. Revoking deletes the document; the viewer then shows "This page is no longer shared".
- **Local record:** a `shares` table (date, share id, key, timestamps) so the app can show the link again, detect changes and revoke. Settings lists every shared day with "Stop sharing". Deleting a day also revokes its share (best effort; if offline, the share stays listed in Settings until revoked).
- **Client:** Firebase is reached through its REST APIs (Identity Toolkit sign-up and token refresh, Firestore `:commit`/`GET`/`DELETE`) from `@folio/shared`, used by the app, the viewer and the rules tests. No Firebase SDK in the app.
- **Tests:** `@folio/shared` (envelope, base64url) and the Firestore rules (against the emulator) use `bun test`. This is a deliberate, narrow exception to the no-unit-tests rule of [0011](0011-testing-and-builds.md): security rules and crypto are not observable through Maestro.
- **Viewer:** a static web page (`apps/web`, see [0018](0018-monorepo.md)) that reads the document through the Firestore REST API, decrypts in the browser and renders the Tiptap JSON with plain React elements (no `innerHTML`). `noindex`, no analytics, no cookies, no third-party fonts at runtime.

## Consequences

- First backend dependency. Needs: a Firebase project, its web config in the app and viewer, Anonymous Auth enabled, Firestore created in `southamerica-east1`, rules deployed, Hosting site. Until then the share action is hidden (`EXPO_PUBLIC_FIREBASE_*` absent) except against the local emulator.
- Native dependency `expo-crypto` → dev client rebuild.
- Privacy: shared text leaves the device, encrypted. Validate with the DPO before release: consent wording, data location, Google as processor (DPA), retention (revoked shares are deleted immediately; consider an automatic expiry).
- Until Google sign-in ([0019](0019-optional-google-sign-in.md), deferred) exists, the anonymous session lives only on the phone (MMKV, usually restored by Android Auto Backup). If it is lost (reinstall, cleared data, new phone without restore), existing links stay readable but can no longer be updated or revoked from the app. Settings → Shared pages should be emptied before switching phones.
- A link forwarded by the recipient works for anyone until revoked. Optional expiry is a backlog item.

## Alternatives rejected

- Plain text in Firestore protected by rules: the project owner and anyone with console access could read diaries.
- Key derived from the share id: the server would hold everything needed to decrypt.
- Live document synced with every edit: more writes, and the writer loses control over what the reader sees.
- Password-protected page: one more secret to transmit; the fragment key already gives "possession of the link" semantics.
- Cloud Functions to render pages: requires Blaze (paid).
