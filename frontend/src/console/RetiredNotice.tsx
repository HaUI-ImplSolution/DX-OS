// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { useEffect, useState } from "react";
import { Alert, Button } from "@mui/material";
import { t } from "../shell/t";
import { listApplied, reopenModel } from "./api";

// Whether the named model is retired, and the way to reopen it; false while unknown.
export function useRetired(model: string | null) {
  const [retired, setRetired] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    setRetired(false);
    setProblem(null);
    if (model) {
      // A list that cannot be read leaves the screen as it is; the backend still refuses to write.
      listApplied().then(
        (models) => current && setRetired(models.some((item) => item.model === model && item.retired)),
        () => undefined,
      );
    }
    return () => {
      current = false;
    };
  }, [model]);

  const reopen = async () => {
    if (!model) return false;
    setProblem(null);
    try {
      await reopenModel(model);
      setRetired(false);
      return true;
    } catch (error) {
      setProblem(error instanceof Error ? error.message : t("Không xử lý được"));
      return false;
    }
  };

  return { retired, reopen, problem };
}

export default function RetiredNotice({ problem, onReopen }: { problem: string | null; onReopen: () => void }) {
  return (
    <Alert
      severity={problem ? "error" : "info"}
      action={
        <Button color="inherit" size="small" onClick={onReopen}>
          {t("Mở lại")}
        </Button>
      }
    >
      {problem ?? t("Mô hình đã ngừng dùng, mở lại để sửa.")}
    </Alert>
  );
}
