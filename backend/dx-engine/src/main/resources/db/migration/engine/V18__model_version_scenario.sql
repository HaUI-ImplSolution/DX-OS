-- SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
-- SPDX-License-Identifier: Apache-2.0
-- scenario is the test scenario of a model version, null when it has none. A new version keeps the
-- one of the version before unless the apply brings another, and apply_run carries it so that a
-- resumed apply stores the same.

ALTER TABLE model_version ADD COLUMN scenario TEXT;
ALTER TABLE model_version_removed ADD COLUMN scenario TEXT;
ALTER TABLE apply_run ADD COLUMN scenario TEXT;
