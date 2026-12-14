# 0021 — Staging and production environments

Status: Accepted · 2026-12-12

## Context

Shared links ([0017](0017-shared-day-links.md)) went live with one Firebase project and one viewer, both production. Testing a viewer change or a rules change meant touching real links.

## Decision

- **Two environments, staging and production**, each with its own backend:

  |                    | Staging                                                   | Production                    |
  | ------------------ | --------------------------------------------------------- | ----------------------------- |
  | Git branch         | `staging`                                                 | `main`                        |
  | Firebase project   | separate Spark project                                    | `folio-b3379`                 |
  | Viewer             | Pages branch deploy `https://staging.folio-7rv.pages.dev` | `https://folio-7rv.pages.dev` |
  | GitHub environment | `staging`                                                 | `production`                  |

- **Flow:** feature branches → PR into `staging` (deploys the staging viewer) → PR `staging` → `main` (deploys production). Only `main` reaches production.
- **Branch protection:** a repository ruleset ("Protect main and staging") blocks deleting or force-pushing `main` and `staging`. The release PR uses `staging` as its head branch, so GitHub offers to delete it after the merge; the ruleset refuses.
- **One Pages project**, two deploys: `main` is the production branch, `staging` publishes a branch deployment with a stable alias. Both builds get their own Firebase config.
- **GitHub secrets:** values shared by both environments (Cloudflare account id, Pages project name) at repository level; anything that can publish the site (API token) or differs per environment (Firebase config) in the GitHub environment, restricted to its branch.
- **Rules:** deployed to staging first, then production, from the same `firestore.rules`.
- Local development points at staging (or the emulators).
- The mobile app joins this split with EAS Build and app variants in a later ADR.

## Consequences

- One more Firebase project and GitHub environment to maintain.
- The staging viewer is public like production (unguessable share ids, `noindex`); it only holds test links.

## Alternatives rejected

- Staging in the production Firebase project: test data mixed with real links, rules changes untestable.
- `main` = staging, tags = production: `main` would no longer match production.
- A second Pages project for staging: more secrets and setup for the same result as a branch alias.
