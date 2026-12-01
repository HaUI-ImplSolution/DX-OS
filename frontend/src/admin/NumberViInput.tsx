// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import TextField from "@mui/material/TextField";
import { useEffect, useState } from "react";
import { FieldTitle, InputHelperText, useInput, useResourceContext, type Validator } from "react-admin";
import { intlLocale } from "../shell/format";
import { t } from "../shell/t";

// The native number field takes no thousands separator and reads 15.000.000 as 15, so this one is typed the way the
// language writes numbers: 15.000.000 and 1,5 in Vietnamese, 15,000,000 and 1.5 in English.
// The form keeps a number when the whole text is one, and the text as typed otherwise, so the field can show the problem.
const NUMBER = /^-?\d+(\.\d+)?$/;

// The characters this language puts between groups of digits and before the decimals.
function separators(): { group: string; decimal: string } {
  const parts = new Intl.NumberFormat(intlLocale()).formatToParts(1234567.5);
  return {
    group: parts.find((part) => part.type === "group")?.value ?? ",",
    decimal: parts.find((part) => part.type === "decimal")?.value ?? ".",
  };
}

const regexEscape = (char: string) => char.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// The text as a number, or null when it is not one. A group separator counts only between groups of three digits
// (1.500 is 1500 in Vietnamese); the other separator after digits, such as 1.5 in Vietnamese, is read as the decimal point.
export function parseNumber(text: string): number | null {
  const typed = text.trim().replace(/\s/g, "");
  const { group, decimal } = separators();
  const g = regexEscape(group);
  const d = regexEscape(decimal);
  let normal: string | null = null;
  if (new RegExp(`^-?\\d{1,3}(${g}\\d{3})+(${d}\\d+)?$`).test(typed) || new RegExp(`^-?\\d+(${d}\\d+)?$`).test(typed)) {
    normal = typed.split(group).join("").replace(decimal, ".");
  } else if (NUMBER.test(typed)) {
    normal = typed;
  }
  return normal !== null && NUMBER.test(normal) ? Number(normal) : null;
}

// A number as digits with the decimal separator of the language.
export function showNumber(value: unknown): string {
  if (typeof value === "number" && Number.isFinite(value)) {
    return new Intl.NumberFormat(intlLocale(), { useGrouping: false, maximumFractionDigits: 20 }).format(value);
  }
  return typeof value === "string" ? value : "";
}

// A whole number is stored, nothing else: an empty field is no value, and a number past 2^53 would be rounded in the browser.
export function readNumber(text: string): number | string | null {
  if (text.trim() === "") return null;
  const number = parseNumber(text);
  return number !== null && Number.isSafeInteger(Math.trunc(number)) ? number : text;
}

const typedCorrectly: Validator = (value) => {
  if (typeof value !== "string" || value === "") return undefined;
  return parseNumber(value) === null
    ? t("Nhập số, ví dụ 15.000.000 hoặc 1,5")
    : t("Số quá lớn, tối đa {max}", { max: new Intl.NumberFormat(intlLocale()).format(Number.MAX_SAFE_INTEGER) });
};

export default function NumberViInput({
  source,
  label,
  validate,
  helperText,
}: {
  source: string;
  label: string;
  validate?: Validator[];
  helperText?: string;
}) {
  const resource = useResourceContext();
  const { field, fieldState, formState, isRequired } = useInput({ source, validate: [typedCorrectly, ...(validate ?? [])] });
  // The field keeps the text as typed, so the keystrokes of 15.000.000 are not rewritten half way; the form keeps the number.
  const [text, setText] = useState(() => showNumber(field.value));
  // A value that arrives from outside (a saved record, a reset) replaces the text; a value the text already stands for does not.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only a change of the form value may replace the text
  useEffect(() => {
    if (readNumber(text) !== field.value && !(field.value === undefined && text === "")) setText(showNumber(field.value));
  }, [field.value]);
  const shown = fieldState.invalid && (fieldState.isTouched || formState.isSubmitted);
  return (
    <TextField
      id={field.name}
      name={field.name}
      inputRef={field.ref}
      value={text}
      onChange={(event) => {
        setText(event.target.value);
        field.onChange(readNumber(event.target.value));
      }}
      onBlur={field.onBlur}
      label={<FieldTitle label={label} source={source} resource={resource} isRequired={isRequired} />}
      error={shown}
      helperText={<InputHelperText error={shown ? fieldState.error?.message : undefined} helperText={helperText} />}
      slotProps={{ htmlInput: { inputMode: "decimal" } }}
      variant="filled"
      size="small"
      margin="dense"
      fullWidth
    />
  );
}
