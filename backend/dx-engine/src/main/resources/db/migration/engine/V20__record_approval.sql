-- SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
-- SPDX-License-Identifier: Apache-2.0
-- The agreements given to an action that needs several parties. A party agrees once and a person
-- agrees once; the rows of a record are removed when its status changes.

CREATE TABLE record_approval (
  model         TEXT        NOT NULL,
  entity        TEXT        NOT NULL,
  record_id     BIGINT      NOT NULL,
  action        TEXT        NOT NULL,
  party         TEXT        NOT NULL,
  approved_by   TEXT        NOT NULL,
  approved_name TEXT,
  approved_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (model, entity, record_id, action, party),
  UNIQUE (model, entity, record_id, action, approved_by)
);
