# 0017 — Share a day by link, end-to-end encrypted

Status: Accepted · 2026-12-10 · Live since 2026-12-12 (Firebase project on Spark, viewer on Cloudflare Pages)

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
- **Backend: Firebase Spark (free) plan**, Cloud Firestore in `southamerica-east1` and Anonymous Authentication. The viewer is a static site on **Cloudflare Pages**, deployed by GitHub Actions (`.github/workflows/deploy-web.yml`); Firebase Hosting is not used. No Cloud Functions (they require the paid Blaze plan). Quotas are generous for this use; check current Spark limits before release.
  - The user asked to avoid anything paid; Firestore is included in Spark. If that changes, Realtime Database is the fallback (same document shape, rules rewritten).
- **No account needed.** The app signs in anonymously the first time the user shares. The anonymous uid owns the shares; nothing in Firebase ties it to a person. If the user later signs in with Google ([0019](0019-optional-google-sign-in.md)), the anonymous account is linked so existing shares keep working.
- **Expiry: 7 days at most.** Every link carries `expiresAt`, set by the app at creation (7 days minus a 15-minute clock margin). Rules refuse reads and updates after it, so an expired link stops working at that exact moment even if nobody revokes it; this also bounds the exposure when the anonymous session is lost. Updating a shared page never extends it; after expiry the user creates a new link. The user can also stop any link earlier from the share sheet or Settings → Shared pages. The app hides expired links and deletes their local records and Firestore documents. No Firestore TTL policy: TTL deletes have no free quota and require billing, which Spark does not have (confirmed by the deploy failing with `403 billing disabled`, 2026-12-12).
- **Firestore document** `shares/{shareId}`: `ownerUid`, `v` (envelope version), `iv`, `ciphertext` (base64url), `createdAt`, `updatedAt` (server timestamps), `expiresAt`.
- **Security rules** (tested against the emulator):
  - `get`: anyone while `expiresAt` is in the future (the id is unguessable). `list`: nobody, so ids cannot be enumerated.
  - `create`: signed-in user, `ownerUid == auth.uid`, exact field set, size caps, `expiresAt` in the future and at most 7 days ahead.
  - `update`: owner only, before expiry, only `v`, `iv`, `ciphertext`, `updatedAt` may change.
  - `delete`: owner only. Revoking deletes the document; the viewer then shows "This page is no longer shared".
- **Local record:** a `shares` table (date, share id, key, timestamps) so the app can show the link again, detect changes and revoke. Settings lists every shared day with "Stop sharing". Deleting a day also revokes its share (best effort; if offline, the share stays listed in Settings until revoked).
- **Client:** Firebase is reached through its REST APIs (Identity Toolkit sign-up and token refresh, Firestore `:commit`/`GET`/`DELETE`) from `@folio/shared`, used by the app, the viewer and the rules tests. No Firebase SDK in the app.
- **Tests:** `@folio/shared` (envelope, base64url) and the Firestore rules (against the emulator) use `bun test`. This is a deliberate, narrow exception to the no-unit-tests rule of [0011](0011-testing-and-builds.md): security rules and crypto are not observable through Maestro.
- **Viewer:** a static web page (`apps/web`, see [0018](0018-monorepo.md)) that reads the document through the Firestore REST API, decrypts in the browser and renders the Tiptap JSON with plain React elements (no `innerHTML`). `noindex`, no analytics, no cookies, no third-party fonts at runtime.

## Consequences

- First backend dependency. Needs: a Firebase project, its web config in the app and viewer, Anonymous Auth enabled, Firestore created in `southamerica-east1`, rules deployed, a Cloudflare Pages project with the GitHub secrets/variables listed in the README. Until then the share action is hidden (`EXPO_PUBLIC_FIREBASE_*` absent) except against the local emulator.
- Native dependency `expo-crypto` → dev client rebuild.
- Privacy: shared text leaves the device, encrypted. The share sheet explains it before the first link (7 days, anyone with the link, server can't read it). What is processed and by whom is in the privacy policy, shown in the app and at `/privacy` on the viewer ([0020](0020-privacy-policy-shared-source.md)); review it before the Play Store release (consent wording, data location, Google and Cloudflare as processors, retention).
- Until Google sign-in ([0019](0019-optional-google-sign-in.md), deferred) exists, the anonymous session lives only on the phone (MMKV, usually restored by Android Auto Backup). If it is lost (reinstall, cleared data, new phone without restore), existing links stay readable but can no longer be updated or revoked from the app. Settings → Shared pages should be emptied before switching phones.
- A link forwarded by the recipient works for anyone until it is revoked or expires (7 days at most).
- Without TTL, an expired document stays stored (unreadable, encrypted) when the app cannot delete it: the anonymous session was lost, or the delete failed. Accepted limitation; the volume is far below the 1 GiB Spark quota. Moving to Blaze would allow adding the TTL policy back.

## Alternatives rejected

- Plain text in Firestore protected by rules: the project owner and anyone with console access could read diaries.
- Key derived from the share id: the server would hold everything needed to decrypt.
- Live document synced with every edit: more writes, and the writer loses control over what the reader sees.
- Password-protected page: one more secret to transmit; the fragment key already gives "possession of the link" semantics.
- Cloud Functions to render pages: requires Blaze (paid).
