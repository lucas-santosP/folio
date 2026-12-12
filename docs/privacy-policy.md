# Privacy policy

The policy text lives in code so the app and the web viewer show the same version ([ADR 0020](adr/0020-privacy-policy-shared-source.md)):

- Source: `packages/shared/src/privacy-policy/en.ts` (one file per locale).
- In the app: Settings → Privacy policy (works offline).
- On the web: `https://folio-7rv.pages.dev/privacy` (URL for the Play Console).

## Changing it

1. Edit `en.ts` and every translation; update `lastUpdated`.
2. Keep it true to the code: what leaves the device, where it is stored, for how long, who processes it (today Google Firebase and Cloudflare). Check `docs/architecture.md` and [ADR 0017](adr/0017-shared-day-links.md).
3. Update the Play Console Data safety form if what is sent or stored changes.
4. Merge to `main`: the web copy deploys; the app copy ships with the next build.

## Adding a language

Add `<locale>.ts` typed as `PrivacyPolicy`, register it in `privacyPolicies` (`index.ts`), run `bun run --filter @folio/shared test`.

## Before the Play Store release

- Review the text (it is a subsidy, not legal advice).
- Fill the Data safety form to match it.
