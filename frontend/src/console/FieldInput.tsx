// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { Checkbox, FormControlLabel, MenuItem, TextField } from "@mui/material";
import type { FieldFacts } from "./api";

export default function FieldInput({ field, value, options, onChange }: { field: FieldFacts; value: unknown; options: { value: string; label: string }[] | null; onChange: (value: unknown) => void }) {
  const name = field.required ? `${field.label} *` : field.label;
  if (field.type === "boolean") {
    return <FormControlLabel control={<Checkbox checked={value === true} onChange={(e) => onChange(e.target.checked)} />} label={name} />;
  }
  if (options) {
    return (
      <TextField select size="small" label={name} value={value ?? (field.multiple ? [] : "")} onChange={(e) => onChange(e.target.value)} slotProps={{ select: { multiple: field.multiple } }}>
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </TextField>
    );
  }
  const type = field.type === "number" ? "number" : field.type === "date" ? "date" : field.type === "datetime" ? "datetime-local" : "text";
  const shrink = type === "date" || type === "datetime-local" ? true : undefined;
  return <TextField size="small" type={type} label={name} value={value ?? ""} onChange={(e) => onChange(e.target.value)} slotProps={{ inputLabel: { shrink } }} />;
}
