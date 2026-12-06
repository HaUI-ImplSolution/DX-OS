// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { useEffect, useState } from "react";
import { Alert, Box, Button } from "@mui/material";
import { getDataQuality, type DataCatalog, type DataQuality } from "./api";
import { t } from "../shell/t";

const STALE_DAYS = 90;

// What is wrong in the records of one entity, one phrase per kind of problem.
function problems({ metrics }: DataQuality): string[] {
  const count = <T,>(rows: T[] | undefined, bad: (row: T) => boolean) => (rows ?? []).filter(bad).length;
  const empty = count(metrics.completeness?.fields, (row) => row.required && row.missing > 0);
  const conditional = count(metrics.requiredWhen?.fields, (row) => row.missing > 0);
  const violating = count(metrics.constraints?.fields, (row) => row.violating > 0);
  const stale = metrics.freshness?.stale ?? 0;
  return [
    empty > 0 ? t("{n} trường bắt buộc còn bị bỏ trống", { n: empty }) : "",
    conditional > 0 ? t("{n} trường thiếu giá trị theo điều kiện", { n: conditional }) : "",
    violating > 0 ? t("{n} trường có giá trị sai ràng buộc", { n: violating }) : "",
    stale > 0 ? t("{n} hồ sơ chưa xong không cập nhật quá {days} ngày", { n: stale, days: STALE_DAYS }) : "",
  ].filter(Boolean);
}

// The data quality problems of a whole model, shown before its details.
export default function QualityAlerts({ catalog, onOpen }: { catalog: DataCatalog; onOpen: (entity: string) => void }) {
  const [found, setFound] = useState<{ entity: string; label: string; problems: string[] }[] | null>(null);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    let current = true;
    setFound(null);
    // An entity the caller may not read is left out, and then nothing is called clean.
    Promise.allSettled(catalog.entities.map((entity) => getDataQuality(catalog.model, entity.name, STALE_DAYS))).then((results) => {
      if (!current) return;
      setComplete(results.every((result) => result.status === "fulfilled"));
      setFound(
        results.flatMap((result, index) => {
          const entity = catalog.entities[index];
          if (!entity || result.status !== "fulfilled") return [];
          const list = problems(result.value);
          return list.length ? [{ entity: entity.name, label: entity.label || entity.name, problems: list }] : [];
        }),
      );
    });
    return () => {
      current = false;
    };
  }, [catalog]);

  if (!found) return null;
  if (found.length === 0) return complete ? <Alert severity="success">{t("Chưa thấy vấn đề về chất lượng dữ liệu.")}</Alert> : null;
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
      {found.map((item) => (
        <Alert
          key={item.entity}
          severity="warning"
          action={
            <Button color="inherit" size="small" onClick={() => onOpen(item.entity)}>
              {t("Xem chất lượng")}
            </Button>
          }
        >
          {`${item.label}: ${item.problems.join("; ")}`}
        </Alert>
      ))}
    </Box>
  );
}
