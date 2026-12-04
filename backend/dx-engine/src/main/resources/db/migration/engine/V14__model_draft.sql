-- SPDX-License-Identifier: Apache-2.0
-- A model file saved for a person to look at and apply. base_version is the version of the model
-- the file was written on, 0 when the model was not running; the draft is out of date once the
-- model runs another version. revision counts the changes of the file, so an apply names the one
-- that was read. review holds the answer of a review of the file whose hash is review_hash.

CREATE TABLE model_draft (
  id              BIGSERIAL PRIMARY KEY,
  model           TEXT        NOT NULL,
  content         TEXT        NOT NULL,
  base_version    INTEGER     NOT NULL CHECK (base_version >= 0),
  revision        INTEGER     NOT NULL DEFAULT 1,
  source          TEXT        NOT NULL CHECK (source IN ('console', 'agent')),
  request         TEXT,
  status          TEXT        NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'applied', 'discarded')),
  applied_version INTEGER,
  review          TEXT,
  review_hash     TEXT,
  created_by      TEXT        NOT NULL,
  created_by_name TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by_name TEXT,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  closed_by_name  TEXT,
  closed_at       TIMESTAMPTZ
);

CREATE INDEX model_draft_status ON model_draft (status, id DESC);
