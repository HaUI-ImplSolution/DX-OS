// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { useEffect, useRef, useState } from "react";
import { Alert, Box, Button, Card, LinearProgress, Paper, TextField, Typography } from "@mui/material";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import { t } from "../shell/t";
import { ChatError, sendChat, STEPS, type ChatDraft, type ChatMessage, type ChatStatus } from "./chatApi";

const MESSAGE_LENGTH = 8000;
const REPLY_LENGTH = 20000;

// Authoring by conversation: the person describes what they need, the AI asks for what is missing and saves a draft,
// and the draft is reviewed and applied on its own screen. The conversation lives only in this page.
export default function ChatTab({
  status,
  onReview,
  onSaved,
  onHolds,
}: {
  status: ChatStatus;
  onReview: (id: number) => void;
  onSaved: () => void;
  onHolds: (holds: boolean) => void;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState<ChatDraft | null>(null);
  const [input, setInput] = useState("");
  const [step, setStep] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const turn = useRef<AbortController | null>(null);
  const [running, setRunning] = useState(false);

  useEffect(() => () => turn.current?.abort(), []);
  useEffect(() => onHolds(messages.length > 0), [messages, onHolds]);

  const run = async (history: ChatMessage[]) => {
    const controller = new AbortController();
    turn.current = controller;
    setRunning(true);
    setStep(null);
    setError(null);
    const keep = (saved: ChatDraft | null) => {
      if (!saved) return;
      setDraft(saved);
      onSaved();
    };
    try {
      const result = await sendChat(history, draft?.id, setStep, controller.signal);
      if (controller.signal.aborted) return;
      const reply = result.reply || t("Đã lưu bản nháp #{id}", { id: result.draft?.id ?? "" });
      setMessages([...history, { role: "assistant", content: reply.slice(0, REPLY_LENGTH) }]);
      keep(result.draft);
    } catch (e) {
      if (controller.signal.aborted) return;
      if (e instanceof ChatError) keep(e.draft);
      setError(e instanceof ChatError ? e.message : t("Không soạn được, hãy thử lại sau."));
    } finally {
      if (turn.current === controller) setRunning(false);
    }
  };

  const send = () => {
    const text = input.trim();
    if (!text || running) return;
    // A message after a failed turn joins the one that got no answer, so the conversation keeps taking turns.
    const last = messages[messages.length - 1];
    const history: ChatMessage[] =
      last?.role === "user"
        ? [...messages.slice(0, -1), { role: "user", content: `${last.content}\n${text}` }]
        : [...messages, { role: "user", content: text }];
    setMessages(history);
    setInput("");
    void run(history);
  };

  const stop = () => {
    turn.current?.abort();
    setRunning(false);
  };

  const restart = () => {
    stop();
    setMessages([]);
    setDraft(null);
    setError(null);
  };

  const unanswered = !running && messages[messages.length - 1]?.role === "user";

  return (
    <Card sx={{ p: 2 }}>
      <Box sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap", mb: 1.5 }}>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          {t("Soạn bằng lời")}
        </Typography>
        <Button size="small" onClick={restart} disabled={messages.length === 0}>
          {t("Cuộc hội thoại mới")}
        </Button>
      </Box>
      <Alert severity="info" sx={{ mb: 2 }}>
        {t("Lời bạn nhập và các tệp mô hình liên quan được gửi tới dịch vụ AI tại {service} (mô hình {model}). Đừng nhập mật khẩu hay dữ liệu cá nhân.", {
          service: status.service ?? "",
          model: status.model ?? "",
        })}
      </Alert>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mb: 2 }} aria-live="polite">
        {messages.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            {t("Mô tả hệ thống bạn cần hoặc thay đổi cho một mô hình đang chạy. AI hỏi lại chỗ thiếu rồi lưu bản nháp; bạn xem lại và áp dụng.")}
          </Typography>
        )}
        {messages.map((message, index) => (
          <Paper
            key={index}
            variant="outlined"
            sx={{
              p: 1.25,
              maxWidth: "85%",
              alignSelf: message.role === "user" ? "flex-end" : "flex-start",
              bgcolor: message.role === "user" ? "action.hover" : "background.paper",
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
            }}
          >
            <Typography variant="caption" color="text.secondary" display="block">
              {message.role === "user" ? t("Bạn") : t("AI")}
            </Typography>
            <Typography variant="body2">{message.content}</Typography>
          </Paper>
        ))}
      </Box>
      {running && (
        <Box sx={{ mb: 2 }} role="status">
          <LinearProgress />
          <Typography variant="caption" color="text.secondary">
            {(step && STEPS[step]) || t("AI đang soạn")}
          </Typography>
        </Box>
      )}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={
            unanswered && (
              <Button color="inherit" size="small" onClick={() => void run(messages)}>
                {t("Gửi lại")}
              </Button>
            )
          }
        >
          {error}
        </Alert>
      )}
      {draft && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          action={
            <Button color="inherit" size="small" onClick={() => onReview(draft.id)}>
              {t("Xem lại")}
            </Button>
          }
        >
          {t("Bản nháp #{id} của mô hình {model}. Chưa có gì được áp dụng.", { id: draft.id, model: draft.model })}
        </Alert>
      )}
      <Box sx={{ display: "flex", gap: 1, alignItems: "flex-end" }}>
        <TextField
          fullWidth
          multiline
          minRows={2}
          maxRows={8}
          label={t("Yêu cầu")}
          placeholder={t("Ví dụ: nhân viên gửi đề nghị mua sắm, trưởng bộ phận duyệt, kế toán xác nhận đã chi.")}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            send();
          }}
          slotProps={{ htmlInput: { maxLength: MESSAGE_LENGTH } }}
        />
        {running ? (
          <Button variant="outlined" color="warning" onClick={stop}>
            {t("Dừng")}
          </Button>
        ) : (
          <Button variant="contained" onClick={send} disabled={!input.trim()} startIcon={<SendOutlinedIcon />}>
            {t("Gửi")}
          </Button>
        )}
      </Box>
    </Card>
  );
}
