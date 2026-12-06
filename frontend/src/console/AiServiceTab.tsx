// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Box, Button, Card, Chip, LinearProgress, Skeleton, Typography } from "@mui/material";
import { t } from "../shell/t";
import { ChatError, readChatStatus, testChat, type ChatStatus } from "./chatApi";

const PROBLEMS: Record<NonNullable<ChatStatus["problem"]>, string> = {
  incomplete: t("Mới đặt một trong hai biến AUTHORING_LLM_BASE_URL và AUTHORING_LLM_MODEL; cần đặt cả hai."),
  address: t("AUTHORING_LLM_BASE_URL phải là địa chỉ http hoặc https, không kèm tên người dùng."),
};

const SETTINGS = `# deploy/.env
AUTHORING_LLM_BASE_URL=http://host.docker.internal:8080/v1
AUTHORING_LLM_MODEL=${t("<tên mô hình của dịch vụ>")}
AUTHORING_LLM_API_KEY=`;

function state(status: ChatStatus) {
  if (status.enabled) return { color: "success" as const, label: t("Đã bật") };
  if (status.problem) return { color: "error" as const, label: t("Cấu hình chưa dùng được") };
  return { color: "default" as const, label: t("Chưa cấu hình") };
}

// The language model service of model authoring, as the installation is configured. The page only reads: the settings
// stay with whoever deploys, and the key never leaves the server.
export default function AiServiceTab() {
  const [status, setStatus] = useState<ChatStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const turn = useRef<AbortController | null>(null);

  const load = useCallback(() => {
    setError(null);
    readChatStatus().then(setStatus, () => setError(t("Không đọc được trạng thái từ dịch vụ soạn mô hình.")));
  }, []);

  useEffect(() => {
    load();
    return () => turn.current?.abort();
  }, [load]);

  const test = async () => {
    const controller = new AbortController();
    turn.current = controller;
    setTesting(true);
    setResult(null);
    try {
      await testChat(controller.signal);
      if (!controller.signal.aborted) setResult({ ok: true, text: t("Dịch vụ AI đã trả lời.") });
    } catch (e) {
      if (!controller.signal.aborted) setResult({ ok: false, text: e instanceof ChatError ? e.message : t("Không thử được, hãy thử lại sau.") });
    } finally {
      if (!controller.signal.aborted) setTesting(false);
    }
  };

  if (error) {
    return (
      <Alert severity="error" action={<Button color="inherit" size="small" onClick={load}>{t("Thử lại")}</Button>}>
        {error}
      </Alert>
    );
  }
  if (!status) return <Skeleton height={48} />;

  const { color, label } = state(status);
  const values = status.enabled
    ? [
        { name: t("Dịch vụ nhận nội dung"), value: status.service },
        { name: t("Mô hình AI"), value: status.model },
        { name: t("Khóa API"), value: status.keySet ? t("Đã đặt") : t("Không đặt") },
        { name: t("Số lượt mỗi giờ của một người"), value: status.hourlyLimit },
      ]
    : [];

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      <Card component="section" aria-label={t("Trạng thái")} sx={{ p: 2.5, display: "grid", gap: 1.5 }}>
        <Box sx={{ display: "flex", gap: 1.5, alignItems: "center", flexWrap: "wrap" }}>
          <Typography variant="h6">{t("Trạng thái")}</Typography>
          <Chip size="small" color={color} label={label} />
          <Box sx={{ flexGrow: 1 }} />
          {status.enabled && (
            <Button variant="outlined" disabled={testing} onClick={() => void test()}>
              {t("Thử kết nối")}
            </Button>
          )}
        </Box>
        <Typography variant="body2" color="text.secondary">
          {status.enabled
            ? t("Dùng cho Sinh mô hình từ mô tả và Nhờ AI rà. Khi dùng hai chức năng này, lời yêu cầu và tệp mô hình được gửi tới dịch vụ dưới đây.")
            : t("Sinh mô hình từ mô tả và Nhờ AI rà đang tắt. Phần còn lại của hệ thống không cần dịch vụ AI.")}
        </Typography>
        {status.problem && <Alert severity="error">{PROBLEMS[status.problem]}</Alert>}
        {values.length > 0 && (
          <Box component="dl" sx={{ m: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "max-content 1fr" }, columnGap: 3, rowGap: 0.5 }}>
            {values.map((item) => (
              <Box key={item.name} sx={{ display: "contents" }}>
                <Typography component="dt" variant="body2" color="text.secondary">
                  {item.name}
                </Typography>
                <Typography component="dd" variant="body2" sx={{ m: 0, wordBreak: "break-all" }}>
                  {item.value}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
        {status.enabled && (
          <Typography variant="caption" color="text.secondary">
            {t("Thử kết nối gửi một câu ngắn, không gửi dữ liệu của hệ thống, và tính là một lượt.")}
          </Typography>
        )}
        {testing && (
          <Box role="status">
            <LinearProgress />
            <Typography variant="caption" color="text.secondary">
              {t("Đang gọi dịch vụ AI")}
            </Typography>
          </Box>
        )}
        {result && <Alert severity={result.ok ? "success" : "error"}>{result.text}</Alert>}
      </Card>
      <Card component="section" aria-label={t("Cách cấu hình")} sx={{ p: 2.5, display: "grid", gap: 1.5 }}>
        <Typography variant="h6">{t("Cách cấu hình")}</Typography>
        <Typography variant="body2">
          {t("Người triển khai đặt dịch vụ AI trên máy chủ, không đặt trên giao diện. Dịch vụ cần phục vụ chat/completions kiểu OpenAI và gọi được công cụ; máy chủ tự vận hành không đòi khóa thì để trống khóa.")}
        </Typography>
        <Box component="pre" sx={{ m: 0, p: 1.5, bgcolor: "action.hover", borderRadius: 1, fontSize: 13, overflowX: "auto" }}>
          {SETTINGS}
        </Box>
        <Typography variant="body2">{t("Sau khi sửa, chạy docker compose up -d trong thư mục deploy rồi tải lại trang.")}</Typography>
      </Card>
    </Box>
  );
}
