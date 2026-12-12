# Folio — Privacy policy (draft)

Status: Draft · 2026-12-12 · Not published yet. Publish it (for example as a page of the viewer) and review it before the Play Store release; the Play Console asks for its URL and for a matching Data safety form. `<contact email>` is a placeholder.

This page explains what Folio does with your data. Short version: your diary stays on your phone. Only a day you choose to share leaves it, and it leaves encrypted.

## Your diary

- Pages, emotions and settings are stored only on your phone, in the app's private storage. Folio has no account and no server for your diary.
- Folio has no analytics, ads, crash reporting or tracking.
- **Android backup.** Android may back up the app's data to your own Google account (Android Auto Backup). That copy is handled by Google under your Google account; Folio cannot read it. You can turn it off in Android settings.
- **Exported backups.** "Save to device" and "Share backup" create one plain-text file with every page. It is not encrypted. Where it goes is your choice.

## Sharing a day (optional)

Nothing below happens unless you tap "Create link".

- **What is sent:** the day you share (text, date and emotion), encrypted on your phone with a random key (AES-256-GCM). The key is only in the link you send, after the `#`, and browsers never send that part to a server. Neither Folio nor its providers can read a shared page.
- **Where it is stored:** Google Firebase (Cloud Firestore, São Paulo region, `southamerica-east1`). Stored with the encrypted page: a random link id, creation, update and expiry times, and the id of an anonymous Firebase account.
- **Anonymous account:** the first time you share, the app creates an anonymous Firebase account. It has no name, email or phone number; it only lets your phone update or stop its own links. Its token is kept on your phone.
- **Who can read it:** anyone who has the full link, until it expires or you stop sharing. Send it only to someone you trust.
- **How long:** every link expires 7 days after it is created and stops working at that moment. "Stop sharing" deletes the page right away. When you open the app, it also deletes your expired pages from the server. If you uninstall the app or clear its data first, an expired page can stay stored, still encrypted and unreadable, because nobody holds the anonymous account that owns it any more.
- **The web page:** shared pages open on a static site hosted by Cloudflare Pages. It sets no cookies, runs no analytics and loads no third-party fonts or scripts.
- **Technical data:** like any internet service, Google (Firebase) and Cloudflare receive technical data such as IP addresses when the app or the web page talks to them. They process it under their own terms as service providers.

## Your choices

- Stop sharing any day from the share sheet or Settings → Shared pages.
- Delete a day, or uninstall the app, to remove the diary from the phone.
- Questions: `<contact email>`.

## Changes

Changes to this policy are published on this page with a new date.
