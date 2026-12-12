# Contributing to Folio

Thanks for helping. Folio is a small, opinionated diary; read [`docs/product.md`](docs/product.md) before proposing a feature, and open an issue first for anything larger than a fix.

## License of contributions

Folio is licensed under the [GNU General Public License v3.0 or later](LICENSE). By opening a pull request you agree that your contribution is licensed under the same terms (GPL-3.0-or-later). Only submit code you wrote or have the right to submit.

Bundled fonts keep their own license (SIL Open Font License 1.1, next to each font file).

## Before you open a pull request

- Follow the rules in [`CLAUDE.md`](CLAUDE.md) (architecture, code style, English everywhere) and the decisions in [`docs/adr/`](docs/adr/). To change a decision, propose a new ADR.
- Run from the root: `bun run lint`, `bun run typecheck`, `bun run format:check`, `bun run --filter @folio/shared test`.
- Touching `firebase/firestore.rules` or the share envelope: also `bun run --filter @folio/firebase test` (needs Java 21+).
- Touching the editor, pager, persistence or backup: run the Maestro flows (`bun run e2e`).
- Changing what data leaves the device: update the privacy policy (`docs/privacy-policy.md` explains how).
- Commits follow Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`).

## Privacy

Never put real diary content, personal data, API keys or other secrets in issues, pull requests, tests or screenshots. Use made-up text.
