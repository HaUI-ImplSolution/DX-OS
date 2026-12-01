// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0

interface ModelOptions {
  roles: { name: string; unitScoped: boolean }[];
  units: string[];
}

// The roles of a model that the person holds and that reach only the rows of their units, when the person belongs to
// none of the units the model declares: their list of records is empty, and nothing else says why.
export function unitNotice(model: ModelOptions, held: string[], personUnits: string[]): string[] {
  const reaching = model.roles.filter((role) => role.unitScoped && held.includes(role.name)).map((role) => role.name);
  return reaching.length > 0 && !model.units.some((unit) => personUnits.includes(unit)) ? reaching : [];
}
