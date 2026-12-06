// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { useEffect, useRef, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { Alert, Box, Button, Card, Chip, LinearProgress, Link, Typography } from "@mui/material";
import { formatDateTime } from "../shell/format";
import { t } from "../shell/t";
import type { AiReview } from "./api";
import { ChatError, getChatStatus, requestAiReview, type ChatStatus } from "./chatApi";

const KINDS: Record<AiReview["findings"][number]["kind"], string> = {
  removed: t("Mục bị bỏ"),
  access: t("Quyền"),
  process: t("Quy trình"),
  request: t("So với yêu cầu"),
  other: t("Khác"),
};

interface Props {
  id: number;
  open: boolean;
  saved: AiReview | null;
  onReviewed: (review: AiReview) => void;
}

// The warnings of a language model on a draft. It is asked only by the button; the warnings never
// block applying and change nothing.
export default function AiReviewPanel({ id, open, saved, onReviewed }: Props) {
  const [status, setStatus] = useState<ChatStatus | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const turn = useRef<AbortController | null>(null);

  useEffect(() => {
    void getChatStatus().then(setStatus);
    return () => turn.current?.abort();
  }, []);

  const ask = async () => {
    const controller = new AbortController();
    turn.current = controller;
    setRunning(true);
    setError(null);
    try {
      const result = await requestAiReview(id, controller.signal);
      if (!controller.signal.aborted) onReviewed(result);
    } catch (e) {
      if (!controller.signal.aborted) setError(e instanceof ChatError ? e.message : t("Không rà được, hãy thử lại sau."));
    } finally {
      if (!controller.signal.aborted) setRunning(false);
    }
  };

  const offered = open && status?.enabled;
  if (!saved && (!open || !status)) return null;
  const title = t("AI rà bản nháp");
  const how = (
    <>
      {t("Chưa cấu hình dịch vụ AI nên bản nháp này không có rà soát của AI.")}{" "}
      <Link component={RouterLink} to="/console/integrations/ai">
        {t("Xem cách bật")}
      </Link>
    </>
  );
  // Without a service there is nothing to ask, so one line says so and leaves the room to the draft.
  if (!saved && !status?.enabled)
    return (
      <Typography component="section" aria-label={title} variant="body2" color="text.secondary">
        {how}
      </Typography>
    );

  return (
    <Card component="section" aria-label={title} sx={{ p: 2.5, display: "grid", gap: 1.5 }}>
      <Box sx={{ display: "flex", gap: 1.5, alignItems: "center", flexWrap: "wrap" }}>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          {title}
        </Typography>
        {offered && (
          <Button variant="outlined" disabled={running} onClick={() => void ask()}>
            {saved ? t("Rà lại") : t("Nhờ AI rà")}
          </Button>
        )}
      </Box>
      {offered && (
        <Typography variant="body2" color="text.secondary">
          {t("Khi bấm, lời yêu cầu và tệp mô hình của bản nháp cùng bản đang chạy được gửi tới dịch vụ AI.")}
        </Typography>
      )}
      {running && (
        <Box role="status">
          <LinearProgress />
          <Typography variant="caption" color="text.secondary">
            {t("AI đang rà bản nháp")}
          </Typography>
        </Box>
      )}
      {error && <Alert severity="error">{error}</Alert>}
      {saved && (
        <>
          {!saved.current && <Alert severity="info">{t("Kết quả này đã cũ: bản nháp hoặc bản đang chạy đã đổi sau khi rà.")}</Alert>}
          {saved.findings.length === 0 ? (
            <Typography variant="body2">{t("AI không nêu điểm đáng ngờ nào. Bạn vẫn cần tự xem lại.")}</Typography>
          ) : (
            <Box component="ul" sx={{ m: 0, p: 0, listStyle: "none", display: "grid", gap: 1, opacity: saved.current ? 1 : 0.6 }}>
              {saved.findings.map((finding) => (
                <Alert component="li" severity="warning" key={`${finding.kind}-${finding.entity}-${finding.message}`}>
                  <Chip size="small" variant="outlined" label={KINDS[finding.kind] ?? KINDS.other} sx={{ mr: 1 }} />
                  {finding.entity && <strong>{finding.entity}: </strong>}
                  {finding.message}
                </Alert>
              ))}
            </Box>
          )}
          <Typography variant="caption" color="text.secondary">
            {t("AI rà lúc {time} theo yêu cầu của {name}. Cảnh báo có thể sai hoặc thiếu và không chặn việc áp dụng.", {
              time: formatDateTime(saved.reviewedAt),
              name: saved.requestedByName ?? "—",
            })}
          </Typography>
        </>
      )}
    </Card>
  );
}
