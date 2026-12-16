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
import { useAddress, useAddressSearch } from "../shell/back";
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
  const [params, change] = useAddress();
  const asked = params.get("status");
  const status: DraftStatus | typeof ALL = asked !== null && asked in DRAFT_STATUS ? (asked as DraftStatus) : ALL;
  const page = Math.max(0, Math.trunc(Number(params.get("page"))) || 0);
  const size = [10, 50].find((value) => value === Number(params.get("size"))) ?? 20;
  const [typed, setTyped, search] = useAddressSearch("q", "page");
  const setStatus = (next: DraftStatus | typeof ALL) => change({ status: next === ALL ? null : next, page: null });
  const setPage = (next: number) => change({ page: next > 0 ? String(next) : null });
  const [loaded, setLoaded] = useState<DraftPage | null>(null);
  const [error, setError] = useState<string | null>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: setPage is made again on every render
  useEffect(() => {
    let current = true;
    setError(null);
    listDrafts(status === ALL ? undefined : status, page, size, search).then(
      (result) => {
        if (!current) return;
        // The page asked for emptied since it was left.
        if (result.items.length === 0 && page > 0) setPage(Math.max(0, Math.ceil(result.totalElements / size) - 1));
        else setLoaded(result);
      },
      (e: unknown) => current && setError(e instanceof Error ? e.message : t("Không đọc được dữ liệu của bảng điều khiển")),
    );
    return () => {
      current = false;
    };
  }, [status, page, size, search, refresh]);

  return (
    <Card sx={{ p: 2 }}>
      <Box sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap", mb: 1.5 }}>
        <TextField
          size="small"
          type="search"
          label={t("Tìm theo mã")}
          placeholder={t("Số bản nháp hoặc tên mô hình")}
          value={typed}
          sx={{ width: 320, maxWidth: "100%" }}
          onChange={(event) => setTyped(event.target.value)}
        />
        <TextField
          select
          size="small"
          label={t("Trạng thái")}
          value={status}
          sx={{ width: 200 }}
          onChange={(event) => {
            setStatus(event.target.value as DraftStatus | typeof ALL);
          }}
        >
          <MenuItem value={ALL}>{t("Tất cả")}</MenuItem>
          {(Object.keys(DRAFT_STATUS) as DraftStatus[]).map((key) => (
            <MenuItem key={key} value={key}>
              {DRAFT_STATUS[key].label}
            </MenuItem>
          ))}
        </TextField>
      </Box>
      {error && <Alert severity="error">{error}</Alert>}
      {!error && !loaded && <Skeleton height={48} />}
      {!error && loaded && loaded.items.length === 0 && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
          <Typography variant="body2" color="text.secondary">
            {search ? t("Không có bản nháp nào khớp “{search}”.", { search }) : status === ALL ? t("Chưa có bản nháp nào.") : t("Chưa có bản nháp nào ở trạng thái này.")}
          </Typography>
          {search && status !== ALL && (
            <Button size="small" onClick={() => setStatus(ALL)}>
              {t("Tìm ở mọi trạng thái")}
            </Button>
          )}
        </Box>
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
                  <TableRow
                    key={draft.id}
                    hover
                    sx={{ cursor: "pointer" }}
                    // A click that ends a text selection keeps the list.
                    onClick={() => !window.getSelection()?.toString() && onReview(draft.id)}
                  >
                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      #{draft.id} {draft.model}
                      <Typography variant="caption" color="text.secondary" display="block">
                        {draft.baseVersion === 0 ? t("Mô hình mới") : t("Viết trên phiên bản {version}", { version: draft.baseVersion })}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ minWidth: 200, maxWidth: 360, overflowWrap: "anywhere" }}>{draft.request ?? "—"}</TableCell>
                    <TableCell>
                      <DraftChips draft={draft} />
                    </TableCell>
                    <TableCell sx={{ whiteSpace: "nowrap" }}>{DRAFT_SOURCE[draft.source] ?? draft.source}</TableCell>
                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      {formatDateTime(draft.updatedAt)}
                      <Typography variant="caption" color="text.secondary" display="block">
                        {draft.updatedByName}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Button size="small" variant="outlined" sx={{ whiteSpace: "nowrap" }}>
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
            labelDisplayedRows={({ from, to, count }) => t("{from}–{to} trên {count}", { from, to, count })}
            onPageChange={(_, next) => setPage(next)}
            onRowsPerPageChange={(event) => {
              change({ size: Number(event.target.value) === 20 ? null : String(event.target.value), page: null });
            }}
          />
        </>
      )}
    </Card>
  );
}
