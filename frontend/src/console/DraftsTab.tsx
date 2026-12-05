// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  MenuItem,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { formatDateTime } from "../shell/format";
import { t } from "../shell/t";
import { listDrafts, type Draft, type DraftPage, type DraftStatus } from "./api";

export const DRAFT_STATUS: Record<DraftStatus, { label: string; color: "info" | "success" | "default" }> = {
  open: { label: t("Đang chờ xem"), color: "info" },
  applied: { label: t("Đã áp dụng"), color: "success" },
  discarded: { label: t("Đã hủy bỏ"), color: "default" },
};

export const DRAFT_SOURCE: Record<string, string> = { console: t("Bảng điều khiển"), agent: t("Agent") };

export function DraftChips({ draft }: { draft: Draft }) {
  const status = DRAFT_STATUS[draft.status];
  return (
    <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap" }}>
      <Chip size="small" color={status.color} label={status.label} />
      {draft.stale && <Chip size="small" color="warning" label={t("Mô hình đã đổi")} />}
    </Box>
  );
}

const ALL = "all";

// The saved drafts, newest first; opening one shows its review.
export default function DraftsTab({ refresh, onReview }: { refresh: number; onReview: (id: number) => void }) {
  const [status, setStatus] = useState<DraftStatus | typeof ALL>("open");
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [loaded, setLoaded] = useState<DraftPage | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    setError(null);
    listDrafts(status === ALL ? undefined : status, page, size).then(
      (result) => current && setLoaded(result),
      (e: unknown) => current && setError(e instanceof Error ? e.message : t("Không đọc được dữ liệu của bảng điều khiển")),
    );
    return () => {
      current = false;
    };
  }, [status, page, size, refresh]);

  return (
    <Card sx={{ p: 2 }}>
      <Box sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap", mb: 1.5 }}>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          {t("Bản nháp mô hình")}
        </Typography>
        <TextField
          select
          size="small"
          label={t("Trạng thái")}
          value={status}
          sx={{ width: 200 }}
          onChange={(event) => {
            setStatus(event.target.value as DraftStatus | typeof ALL);
            setPage(0);
          }}
        >
          {(Object.keys(DRAFT_STATUS) as DraftStatus[]).map((key) => (
            <MenuItem key={key} value={key}>
              {DRAFT_STATUS[key].label}
            </MenuItem>
          ))}
          <MenuItem value={ALL}>{t("Tất cả")}</MenuItem>
        </TextField>
      </Box>
      {error && <Alert severity="error">{error}</Alert>}
      {!error && !loaded && <Skeleton height={48} />}
      {!error && loaded && loaded.items.length === 0 && (
        <Typography variant="body2" color="text.secondary">
          {t("Chưa có bản nháp nào ở trạng thái này.")}
        </Typography>
      )}
      {!error && loaded && loaded.items.length > 0 && (
        <>
          <Box sx={{ overflowX: "auto" }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t("Mã bản nháp")}</TableCell>
                  <TableCell>{t("Yêu cầu")}</TableCell>
                  <TableCell>{t("Trạng thái")}</TableCell>
                  <TableCell>{t("Nguồn")}</TableCell>
                  <TableCell>{t("Sửa lần cuối")}</TableCell>
                  <TableCell />
                </TableRow>
              </TableHead>
              <TableBody>
                {loaded.items.map((draft) => (
                  <TableRow key={draft.id} hover>
                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      #{draft.id} {draft.model}
                      <Typography variant="caption" color="text.secondary" display="block">
                        {draft.baseVersion === 0 ? t("Mô hình mới") : t("Viết trên phiên bản {version}", { version: draft.baseVersion })}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ maxWidth: 360, overflowWrap: "anywhere" }}>{draft.request ?? "—"}</TableCell>
                    <TableCell>
                      <DraftChips draft={draft} />
                    </TableCell>
                    <TableCell>{DRAFT_SOURCE[draft.source] ?? draft.source}</TableCell>
                    <TableCell>
                      {formatDateTime(draft.updatedAt)}
                      <Typography variant="caption" color="text.secondary" display="block">
                        {draft.updatedByName}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Button size="small" variant="outlined" onClick={() => onReview(draft.id)}>
                        {t("Xem lại")}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
          <TablePagination
            component="div"
            count={loaded.totalElements}
            page={page}
            rowsPerPage={size}
            rowsPerPageOptions={[10, 20, 50]}
            labelRowsPerPage={t("Số dòng mỗi trang")}
            onPageChange={(_, next) => setPage(next)}
            onRowsPerPageChange={(event) => {
              setSize(Number(event.target.value));
              setPage(0);
            }}
          />
        </>
      )}
    </Card>
  );
}
