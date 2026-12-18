-- SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
-- SPDX-License-Identifier: Apache-2.0
-- When a retired model is reopened, the records that waited through the pause start the clock of
-- auto_close again from this time, so the pause is not counted against their owners.

CREATE TABLE model_reopened (
  model       TEXT        PRIMARY KEY,
  reopened_at TIMESTAMPTZ NOT NULL
);
