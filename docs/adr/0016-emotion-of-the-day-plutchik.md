# 0016 — Emotion of the day, based on Plutchik's primary emotions

Status: Accepted · 2026-12-10 · Implemented (UI in [screens.md](../design/screens.md#emotion-of-the-day))

## Context

The user wants to record, for each day, the emotion that stood out most. It must come from an established model in emotion psychology, not a set invented for the app, and it should be usable in the visual design (for example a marker per day in the Days list).

Models considered (references to be confirmed against the primary sources before being quoted in user-facing text):

| Model                      | Source                                                                                                                 | Shape                                                                |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Basic emotions             | Paul Ekman, "An argument for basic emotions", _Cognition and Emotion_, 1992                                            | 6 categories: happiness, sadness, fear, anger, surprise, disgust     |
| Wheel of emotions          | Robert Plutchik, _Emotion: A Psychoevolutionary Synthesis_, 1980; "The Nature of Emotions", _American Scientist_, 2001 | 8 primary emotions in 4 opposite pairs, each with 3 intensity levels |
| Circumplex model of affect | James A. Russell, "A circumplex model of affect", _Journal of Personality and Social Psychology_, 1980                 | Continuous: valence × arousal                                        |

## Decision

Use **Plutchik's 8 primary emotions**, one per day, optional:

| Key            | Label        | Opposite     |
| -------------- | ------------ | ------------ |
| `joy`          | Joy          | sadness      |
| `trust`        | Trust        | disgust      |
| `fear`         | Fear         | anger        |
| `surprise`     | Surprise     | anticipation |
| `sadness`      | Sadness      | joy          |
| `disgust`      | Disgust      | trust        |
| `anger`        | Anger        | fear         |
| `anticipation` | Anticipation | surprise     |

- Stored as the key (never a translated label), so labels can be localized and visuals remapped.
- One emotion per day, the most striking one. Choosing is optional and can be changed or cleared at any time.
- Not a mood score: no numbers, no averages, no "good/bad day" judgment, no insights that read as clinical assessment.
- Plutchik's intensity levels (for example serenity → joy → ecstasy) are **out of scope for now**; the key set leaves room to add an optional intensity later without migrating data.

## Consequences

- Data: the day record gains an optional `emotion` column (nullable text, one of the 8 keys). A row now exists when a day has content **or** an emotion. Clearing all text keeps the row if an emotion is set; "Delete this day" removes both. This refines the empty-row rule of [0009](0009-day-model.md).
- Backup ([0015](0015-single-json-backup.md)): optional `emotion` key per entry; `backupVersion` stays 1 (older backups simply have no emotion). Unknown keys are dropped on import.
- Days list: a written day (text or emotion) shows an emotion marker. Visual form (color dot, glyph or icon) is decided in a design round; Plutchik's wheel is commonly drawn with a color per emotion, which can inspire but not dictate the palette, since colors must fit the paper themes and pass contrast in light and dark.
- Privacy: a daily emotion record is personal and arguably health-adjacent. It stays local like the rest of the diary ([0001](0001-local-first-no-backend-mvp.md), [0003](0003-no-local-encryption.md)) and is included in the plain-text backup; the export caption already warns that the file is not encrypted. Validate the wording with the DPO before release.

## Alternatives rejected

- **Ekman's 6:** four of six are negative, so good days collapse into one option.
- **Russell's circumplex / Mood Meter style picker:** richer, but needs two steps (quadrant, then word) and a much larger vocabulary for a single daily tap.
- **Custom set ("happy, calm, tired…")**: no scientific grounding, which the product explicitly asked for.
