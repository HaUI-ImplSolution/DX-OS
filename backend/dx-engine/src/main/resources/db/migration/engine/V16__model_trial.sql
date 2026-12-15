-- SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
-- SPDX-License-Identifier: Apache-2.0
-- A trial run of a draft: a model built under a temporary name, thrown away when it ends.
-- trial_event holds the history of its records, apart from the chain of the real records.
-- scenario is the test scenario saved with a draft.

CREATE TABLE trial_run (
  id              TEXT        PRIMARY KEY,
  model           TEXT        NOT NULL UNIQUE,
  draft_id        BIGINT,
  created_by      TEXT        NOT NULL,
  created_by_name TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at      TIMESTAMPTZ NOT NULL
);

CREATE TABLE trial_event (
  id          BIGSERIAL   PRIMARY KEY,
  model       TEXT        NOT NULL,
  entity      TEXT        NOT NULL,
  record_id   BIGINT      NOT NULL,
  action      TEXT        NOT NULL,
  actor       TEXT,
  actor_name  TEXT,
  at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  from_status TEXT,
  to_status   TEXT,
  note        TEXT,
  detail      TEXT
);

CREATE INDEX trial_event_record ON trial_event (model, entity, record_id, id);

ALTER TABLE model_draft ADD COLUMN scenario TEXT;
