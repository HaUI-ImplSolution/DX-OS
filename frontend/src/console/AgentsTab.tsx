// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { clearSession, getCachedUser, signIn } from "../shell/auth";
import { formatDateTime } from "../shell/format";
import { t } from "../shell/t";
import { disconnectAgents, endAgentSession, getAgentConnection, listAgentSessions, type AgentConnection, type AgentSession } from "./api";

const message = (error: unknown) => (error instanceof Error ? error.message : t("Không xử lý được"));

type Pending = { session: AgentSession } | { everyAgentOf: AgentSession };

// The commands and the values an agent is connected with, filled in for this installation.
function Connection({ connection }: { connection: AgentConnection }) {
  const [copied, setCopied] = useState("");
  const claude = `claude mcp add --transport http --client-id ${connection.clientId} --callback-port ${connection.callbackPort} dxos ${connection.url}\nclaude mcp login dxos`;
  const codex = `codex mcp add -c mcp_oauth_callback_port=${connection.callbackPort} dxos --url ${connection.url} --oauth-client-id ${connection.clientId}`;
  const antigravityConfig = JSON.stringify(
    { mcpServers: { dxos: { serverUrl: connection.url, oauth: { clientId: connection.clientId } } } },
    null,
    2,
  );
  const values = [
    { label: t("Địa chỉ MCP"), value: connection.url },
    { label: t("Mã ứng dụng"), value: connection.clientId },
    { label: t("Địa chỉ callback"), value: `http://localhost:${connection.callbackPort}/callback` },
  ];
  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
    } catch {
      setCopied("");
    }
  };
  const snippet = (title: string, text: string, label: string) => (
    <>
      <Typography variant="body2">{title}</Typography>
      <Box
        component="pre"
        sx={{ m: 0, p: 1.5, bgcolor: "action.hover", borderRadius: 1, fontSize: 13, whiteSpace: "pre", overflowX: "auto" }}
      >
        {text}
      </Box>
      <Box>
        <Button variant="outlined" size="small" onClick={() => void copy(text)}>
          {copied === text ? t("Đã sao chép") : label}
        </Button>
      </Box>
    </>
  );
  return (
    <>
      {snippet(t("Claude Code: chạy hai lệnh này trên máy của bạn:"), claude, t("Sao chép lệnh"))}
      {snippet(t("Codex: chạy lệnh này trên máy của bạn (không dùng lệnh của Claude Code):"), codex, t("Sao chép lệnh"))}
      <Typography variant="body2" color="text.secondary">
        {t("Codex tự mở trình duyệt đăng nhập ngay sau khi thêm; lần sau cần đăng nhập lại thì chạy: codex mcp login -c mcp_oauth_callback_port={port} dxos --scopes openid,offline_access", { port: connection.callbackPort })}
      </Typography>
      {snippet(t("Antigravity: thêm vào mcp_config.json rồi bấm Authenticate:"), antigravityConfig, t("Sao chép cấu hình"))}
      <Typography variant="body2" color="text.secondary">
        {t("Trước khi đăng nhập Antigravity, người cài đặt khai https://antigravity.google/oauth-callback ở AUTHORING_AGENT_REDIRECT_URIS trong deploy/.env và chạy lại dxos start (hoặc docker compose up -d).")}
      </Typography>
      <Typography variant="body2">{t("Hoặc thêm một máy chủ MCP vào Agent khác, kiểu streamable HTTP, đăng nhập OAuth, với ba giá trị sau:")}</Typography>
      {values.map((item) => (
        <Box key={item.label} sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <TextField size="small" margin="none" label={item.label} value={item.value} slotProps={{ htmlInput: { readOnly: true } }} sx={{ maxWidth: 640 }} fullWidth />
          <Button variant="outlined" size="small" aria-label={t("Sao chép {what}", { what: item.label })} onClick={() => void copy(item.value)} sx={{ flexShrink: 0, whiteSpace: "nowrap" }}>
            {copied === item.value ? t("Đã sao chép") : t("Sao chép")}
          </Button>
        </Box>
      ))}
      <Typography variant="body2" color="text.secondary">
        {t("Khi kết nối, Agent mở trang đăng nhập trên trình duyệt. Chỉ đồng ý cấp quyền cho DX-OS agent khi chính bạn vừa kết nối.")}
      </Typography>
    </>
  );
}

// How a person connects an agent, and the agent sessions that can be ended: their own and those of others.
export default function AgentsTab() {
  const [connection, setConnection] = useState<AgentConnection | null | undefined>(undefined);
  const [sessions, setSessions] = useState<AgentSession[] | null>(null);
  const [more, setMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [busy, setBusy] = useState(false);
  const me = getCachedUser()?.id;

  const load = useCallback(() => {
    setError(null);
    listAgentSessions().then(
      (found) => {
        setSessions(found.items);
        setMore(found.more);
      },
      (e: unknown) => setError(message(e)),
    );
  }, []);

  useEffect(() => {
    void getAgentConnection().then(setConnection);
    load();
  }, [load]);

  const confirm = async () => {
    if (!pending) return;
    setBusy(true);
    setError(null);
    try {
      if ("session" in pending) {
        await endAgentSession(pending.session);
        // The sign-in of this browser ended with the session.
        if (pending.session.current) {
          clearSession();
          await signIn();
          return;
        }
      } else {
        await disconnectAgents(pending.everyAgentOf.userId);
      }
      load();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
      setPending(null);
    }
  };

  const people = [...new Set((sessions ?? []).map((session) => session.userId))];
  const own = (sessions ?? []).filter((session) => session.userId === me);
  const others = people.filter((id) => id !== me).map((id) => (sessions ?? []).filter((session) => session.userId === id));

  const table = (rows: AgentSession[], title: string) => (
    <Card component="section" aria-label={title} key={title} sx={{ p: 2.5, display: "grid", gap: 1.5 }}>
      <Box sx={{ display: "flex", gap: 1.5, alignItems: "center", flexWrap: "wrap" }}>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          {title}
        </Typography>
        {rows.length > 0 && (
          <Button color="error" variant="outlined" disabled={busy} onClick={() => setPending({ everyAgentOf: rows[0] })}>
            {t("Ngắt mọi Agent")}
          </Button>
        )}
      </Box>
      {rows.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {t("Chưa có Agent nào đang kết nối.")}
        </Typography>
      ) : (
        <Box sx={{ overflowX: "auto" }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t("Kết nối lúc")}</TableCell>
                <TableCell>{t("Dùng gần nhất")}</TableCell>
                <TableCell>{t("Trình duyệt đã kết nối")}</TableCell>
                <TableCell align="right" />
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((session) => (
                <TableRow key={session.id}>
                  <TableCell>{formatDateTime(session.connectedAt)}</TableCell>
                  <TableCell>{formatDateTime(session.lastUsedAt)}</TableCell>
                  <TableCell>
                    {session.current ? (
                      <Chip size="small" color="warning" variant="outlined" label={t("Trình duyệt này, đang đăng nhập")} />
                    ) : session.sharesBrowser ? (
                      <Chip size="small" variant="outlined" label={t("Đang đăng nhập")} />
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell align="right">
                    <Button size="small" color="error" disabled={busy} onClick={() => setPending({ session })}>
                      {t("Thu hồi")}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}
    </Card>
  );

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      <Card component="section" aria-label={t("Kết nối Agent")} sx={{ p: 2.5, display: "grid", gap: 1.5 }}>
        <Typography variant="h6">{t("Kết nối Agent")}</Typography>
        <Typography variant="body2">{t("Agent trên máy bạn đọc mô hình, soạn tệp và lưu bản nháp. Áp dụng vẫn do người làm.")}</Typography>
        {connection === undefined && <Skeleton height={48} />}
        {connection === null && <Alert severity="info">{t("Dịch vụ soạn mô hình chưa sẵn sàng nên chưa kết nối được Agent mới.")}</Alert>}
        {connection && <Connection connection={connection} />}
      </Card>
      {error && <Alert severity="error">{error}</Alert>}
      {more && <Alert severity="info">{t("Chỉ hiện một phần các phiên.")}</Alert>}
      {!sessions && !error && <Skeleton height={48} />}
      {sessions && table(own, t("Phiên Agent của bạn"))}
      {others.map((rows) => table(rows, t("Phiên Agent của {name}", { name: rows[0].username })))}
      <Dialog open={pending !== null} onClose={() => !busy && setPending(null)} maxWidth="xs" fullWidth>
        <DialogTitle>
          {pending && "session" in pending
            ? t("Thu hồi phiên Agent?")
            : t("Ngắt mọi Agent của {name}?", { name: pending?.everyAgentOf.username ?? "" })}
        </DialogTitle>
        <DialogContent>
          {pending && "session" in pending ? (
            <>
              <DialogContentText>{t("Agent dùng phiên này bị từ chối ngay và phải đăng nhập lại.")}</DialogContentText>
              {pending.session.sharesBrowser && (
                <Alert severity="warning" sx={{ mt: 1.5 }}>
                  {pending.session.current
                    ? t("Phiên này chung với đăng nhập của trình duyệt này, nên bạn cũng bị đăng xuất. Dùng “Ngắt mọi Agent” nếu không muốn đăng xuất.")
                    : t("Phiên này chung với đăng nhập của trình duyệt đã kết nối Agent, nên trình duyệt đó cũng bị đăng xuất. Dùng “Ngắt mọi Agent” nếu không muốn đăng xuất ai.")}
                </Alert>
              )}
            </>
          ) : (
            <DialogContentText>{t("Mọi Agent của người này bị từ chối ngay và phải kết nối lại. Không trình duyệt nào bị đăng xuất.")}</DialogContentText>
          )}
        </DialogContent>
        <DialogActions>
          <Button disabled={busy} onClick={() => setPending(null)}>
            {t("Hủy")}
          </Button>
          <Button color="error" variant="contained" disabled={busy} onClick={() => void confirm()}>
            {pending && "session" in pending ? t("Thu hồi") : t("Ngắt mọi Agent")}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
