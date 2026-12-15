// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.engine.registry;

import HaUI.ImplSolution.dxos.model.Model;
import HaUI.ImplSolution.dxos.model.Model.Process;

// The process rules a record runs and the model they come from, which holds the calendars the
// rules use. Nothing else of that model is to be read.
public record RecordRules(Model model, Process process) {}
