-- SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
-- SPDX-License-Identifier: Apache-2.0

-- The model version in which the rules of an entity's process last changed. A record keeps the
-- number it was created under, so it finishes the process it started.
CREATE TABLE process_version (
    model   TEXT    NOT NULL,
    entity  TEXT    NOT NULL,
    version INTEGER NOT NULL,
    PRIMARY KEY (model, entity)
);
