// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
// The chat of model authoring. Its refusals do not end the session of the console: the rest of it works without them.
import { API_BASE } from "../shell/api";
import { getToken, getTokenLasting } from "../shell/auth";
import { t } from "../shell/t";

const CHAT = `${API_BASE}/authoring-api/v1/chat`;
// A turn is bounded by the life of its token, so one with most of its five minutes left is sent.
const TOKEN_SECONDS = 240;

export interface ChatStatus {
  enabled: boolean;
  service: string | null;
  model: string | null;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatDraft {
  id: number;
  revision: number;
  model: string;
}

type ChatEvent =
  | { type: "ping" }
  | { type: "step"; tool: string }
  | { type: "done"; reply: string; draft: ChatDraft | null }
  | { type: "error"; errorCode: string; draft: ChatDraft | null };

const ERRORS: Record<string, string> = {
  ERR_UNAUTHORIZED: t("Phiên đăng nhập đã hết hạn, hãy đăng nhập lại."),
  ERR_FORBIDDEN: t("Bạn không đủ quyền thực hiện thao tác này."),
  ERR_TOO_MANY_REQUESTS: t("Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút."),
  ERR_CHAT_OFF: t("Chưa cấu hình dịch vụ AI."),
  ERR_CHAT_BUSY: t("Lượt trước của bạn còn đang chạy, hãy đợi nó xong."),
  ERR_CHAT_LIMIT: t("Đã hết số lượt hội thoại trong giờ này."),
  ERR_CHAT_TOO_LONG: t("Cuộc hội thoại quá dài, hãy bắt đầu cuộc mới."),
  ERR_LLM_KEY: t("Dịch vụ AI từ chối khóa; người triển khai cần kiểm tra cấu hình."),
  ERR_LLM_CONFIG: t("Dịch vụ AI không có địa chỉ hoặc mô hình đã cấu hình."),
  ERR_LLM_UNAVAILABLE: t("Không gọi được dịch vụ AI, hãy thử lại sau."),
  ERR_LLM_BUSY: t("Dịch vụ AI đang quá tải hoặc hết hạn mức, hãy thử lại sau."),
  ERR_LLM_REFUSED: t("Dịch vụ AI từ chối yêu cầu; hãy mở cuộc hội thoại mới, hoặc nhờ người triển khai xem log của dịch vụ soạn."),
  ERR_LLM_RESPONSE: t("Câu trả lời của dịch vụ AI không dùng được, hãy thử lại hoặc diễn đạt khác."),
  ERR_LLM_TIMEOUT: t("Dịch vụ AI không trả lời kịp, hãy thử lại hoặc chia nhỏ yêu cầu."),
  ERR_AUTHORING_GAVE_UP: t("AI chưa viết được tệp hợp lệ, hãy diễn đạt lại hoặc chia nhỏ yêu cầu."),
};

export const STEPS: Record<string, string> = {
  list_models: t("Đang đọc danh sách mô hình"),
  read_model: t("Đang đọc mô hình đang chạy"),
  list_families: t("Đang đọc các họ quy trình"),
  list_templates: t("Đang đọc danh sách mẫu"),
  read_template: t("Đang đọc một mẫu"),
  check_model: t("Đang kiểm tệp mô hình"),
  show_process: t("Đang dựng quy trình"),
  list_drafts: t("Đang đọc danh sách bản nháp"),
  read_draft: t("Đang đọc bản nháp"),
  save_draft: t("Đang lưu bản nháp"),
  update_draft: t("Đang cập nhật bản nháp"),
};

export class ChatError extends Error {
  constructor(
    code: string | undefined,
    // The draft that the turn saved before it failed.
    readonly draft: ChatDraft | null = null,
  ) {
    super((code && ERRORS[code]) || t("Không soạn được, hãy thử lại sau."));
    this.name = "ChatError";
  }
}

// Off when the authoring service does not answer, so the console never offers a chat that cannot run.
export async function getChatStatus(): Promise<ChatStatus> {
  const off: ChatStatus = { enabled: false, service: null, model: null };
  try {
    const response = await fetch(CHAT, { headers: { Authorization: `Bearer ${await getToken()}` }, signal: AbortSignal.timeout(5000) });
    return response.ok ? (((await response.json()) as { data: ChatStatus }).data ?? off) : off;
  } catch {
    return off;
  }
}

// One turn: the whole conversation goes up, the steps come back while the language model works.
export async function sendChat(
  messages: ChatMessage[],
  draft: number | undefined,
  onStep: (tool: string) => void,
  signal: AbortSignal,
): Promise<{ reply: string; draft: ChatDraft | null }> {
  const response = await fetch(CHAT, {
    method: "POST",
    headers: { Authorization: `Bearer ${await getTokenLasting(TOKEN_SECONDS)}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messages, draft }),
    signal,
  });
  if (!response.ok || !response.body) {
    const body = (await response.json().catch(() => null)) as { errorCode?: string } | null;
    throw new ChatError(response.status === 429 && !body?.errorCode ? "ERR_TOO_MANY_REQUESTS" : body?.errorCode);
  }
  let result: { reply: string; draft: ChatDraft | null } | undefined;
  await readLines(response.body, (line) => {
    const event = JSON.parse(line) as ChatEvent;
    if (event.type === "step") onStep(event.tool);
    if (event.type === "done") result = { reply: event.reply, draft: event.draft };
    if (event.type === "error") throw new ChatError(event.errorCode, event.draft);
  });
  if (!result) throw new ChatError(undefined);
  return result;
}

export async function readLines(body: ReadableStream<Uint8Array>, onLine: (line: string) => void): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let rest = "";
  for (;;) {
    const next = await reader.read();
    rest += next.done ? decoder.decode() : decoder.decode(next.value, { stream: true });
    const lines = rest.split("\n");
    rest = next.done ? "" : (lines.pop() ?? "");
    for (const line of lines) if (line.trim()) onLine(line);
    if (next.done) return;
  }
}
