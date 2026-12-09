# Compatibility between releases

This document says what a party that uses DX-OS can rely on when moving to a new release: applications that call the API, webhook receivers, model files, the database and operational metrics.
Every change a user can see is recorded per release in [`CHANGELOG.md`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/CHANGELOG.md) (Vietnamese).

## Numbering

A release is numbered `X.Y.Z` and tagged `vX.Y.Z` on the `main` branch.

- **Patch (`Z`):** bug fixes, no change in how the system is used.
- **Minor (`Y`):** new features, new paths, new fields; whatever already runs keeps running.
- **Major (`X`):** may remove or change the meaning of something that exists, and always comes with a section in `CHANGELOG.md` that says how to move.

## API

Every path is under `/api/v1`; responses share one shape with `success`, `data`, `message` and `errorCode`.

Within the same `v1`, these changes are allowed and do not break callers:

- adding a path;
- adding a field to a response, adding a value to a choice field;
- adding an optional parameter;
- adding an `errorCode` for a new error.

Removing a path, removing or renaming a field, changing the type or meaning of a field, and changing the `errorCode` of an existing error happen only in the next major release.
Callers should ignore fields they do not know.

The full specification is the OpenAPI document (`/v3/api-docs`) of the running backend.

## Operational metrics

The name, type and labels of the `dxos_*` metrics at `/actuator/prometheus` (the table is in [`docs/04_operate/MONITORING.md`](./MONITORING_EN.md)) stay the same within a major release; adding a metric or adding a value to a label is allowed in a minor release.
Removing or renaming a metric, changing its type or meaning, and adding a new label to an existing metric happen only in the next major release.
The standard JVM, database and HTTP metrics are produced by libraries and follow the library release, so the DX-OS table does not cover them.

## Model files

A model file records `format`, the number of the format; it is currently `1`.

- Adding an optional key to the format does not change `format`.
- A change to the format that makes old files invalid raises `format`, and `CHANGELOG.md` says how to move.
- Within a major release, a file that was valid in the previous release stays valid.
- When a check rule is tightened, a new file that breaks it is refused at once; the change must say how the rule treats saved versions, and a running model must not disappear silently.
- A saved version that breaks the rule, but is still safe once the offending part is dropped, keeps running with that part dropped and a warning (today only an `auto_close` that calls an action requiring a note); if it cannot be dropped, the model is left out of operation, listed with the reason and measured by `dxos_models_left_out`.
- The core upgrades a file of an older format in memory when it reads it; `dxos model upgrade` previews and writes the upgraded file (see `docs/02_build/MODEL.md`).
- `dxos lint` reads the file with the same reader, so it accepts the same formats as the core and refuses a format newer than the core (see `docs/02_build/MODEL.md`).

Changing a running model goes through a plan: the core says beforehand which changes can move the data and which are refused, and why (see [`docs/02_build/MODEL.md`](../02_build/MODEL_EN.md)).

## Webhooks and events

Every message has a `schemaVersion`, currently `1`.

- Adding a field to a message does not change `schemaVersion`.
- Removing a field or changing its meaning raises `schemaVersion` in the next major release.
- Receivers should ignore unknown fields and read `schemaVersion` before interpreting the content.

The `X-Dxos-Signature` signature and the convention of de-duplicating by `eventId` stay the same within a major release; details are in [`docs/03_integrate/INTEGRATIONS.md`](../03_integrate/INTEGRATIONS_EN.md).

## Database

Migration steps only move forward, and a released step is never edited, because Flyway checks the checksum of every file.
Upgrading runs the new migrations; there is no way back to the previous release other than restoring from a backup.

## When something is about to be removed

A part that is going to be removed is listed under "Sắp bỏ" (Deprecated) in the `CHANGELOG.md` of at least one minor release before the major release removes it, together with its replacement.
Nothing is removed in a patch release.
