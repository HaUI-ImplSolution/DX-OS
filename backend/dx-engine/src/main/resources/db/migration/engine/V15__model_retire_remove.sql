-- SPDX-License-Identifier: Apache-2.0
-- A model is retired while it has a row in model_retired: its records can be read but not written.
-- When a model is removed its stored versions move to model_version_removed, and model_removal
-- keeps what a model of the same name needs to go on counting: the last version and, per entity,
-- the last record id, so that a new record never takes the number of a record whose history stays.
-- kind tells an apply run from a removal, because a removal that stopped is finished by running its
-- steps again.

CREATE TABLE model_retired (
  model           TEXT        PRIMARY KEY,
  retired_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  retired_by      TEXT        NOT NULL,
  retired_by_name TEXT
);

CREATE TABLE model_removal (
  model           TEXT        PRIMARY KEY,
  last_version    INT         NOT NULL DEFAULT 0,
  last_ids        JSONB       NOT NULL DEFAULT '{}'::jsonb,
  removed_at      TIMESTAMPTZ,
  removed_by      TEXT,
  removed_by_name TEXT
);

CREATE TABLE model_version_removed (
  model           TEXT        NOT NULL,
  version         INT         NOT NULL,
  hash            TEXT        NOT NULL,
  content         TEXT        NOT NULL,
  applied_by      TEXT        NOT NULL,
  applied_by_name TEXT,
  applied_at      TIMESTAMPTZ NOT NULL,
  removed_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX model_version_removed_model ON model_version_removed (model, version);

ALTER TABLE apply_run
  ADD COLUMN kind TEXT NOT NULL DEFAULT 'apply' CHECK (kind IN ('apply', 'remove'));
