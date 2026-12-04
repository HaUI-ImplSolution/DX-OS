// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { useEffect, useRef } from "react";
import { Box, useTheme } from "@mui/material";
import { monaco } from "./monacoSetup";

interface Props {
  // Null for a file with nothing to compare with.
  before: string | null;
  after: string;
  // Folds the stretches that are the same in both files.
  folded?: boolean;
  height?: number | string;
}

// A model file to read, or two of them with what differs marked: side by side where there is room,
// in one column otherwise.
export default function YamlDiff({ before, after, folded = false, height = 480 }: Props) {
  const host = useRef<HTMLDivElement | null>(null);
  const dark = useTheme().palette.mode === "dark";

  useEffect(() => {
    if (!host.current) return undefined;
    const options = { automaticLayout: true, readOnly: true, minimap: { enabled: false }, scrollBeyondLastLine: false };
    const modified = monaco.editor.createModel(after, "yaml");
    if (before === null) {
      const editor = monaco.editor.create(host.current, { ...options, model: modified });
      return () => {
        editor.dispose();
        modified.dispose();
      };
    }
    const original = monaco.editor.createModel(before, "yaml");
    const editor = monaco.editor.createDiffEditor(host.current, { ...options, hideUnchangedRegions: { enabled: folded } });
    editor.setModel({ original, modified });
    return () => {
      editor.dispose();
      original.dispose();
      modified.dispose();
    };
  }, [before, after, folded]);

  useEffect(() => {
    monaco.editor.setTheme(dark ? "vs-dark" : "vs");
  }, [dark]);

  return <Box ref={host} sx={{ height, border: 1, borderColor: "divider", borderRadius: 1, overflow: "hidden" }} />;
}
