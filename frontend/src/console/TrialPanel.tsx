// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { useEffect, useRef, useState } from "react";
import { Alert, Box, Button, Card, Chip, MenuItem, TextField, Typography } from "@mui/material";
import { formatDateTime } from "../shell/format";
import { t } from "../shell/t";
import {
  callTrial,
  closeTrial,
  runDraftScenario,
  saveDraft,
  startTrial,
  type Draft,
  type ScenarioReport,
  type Trial,
  type TrialCall,
} from "./api";
import { needsBody, needsId, parseBody } from "./trialModel";

const message = (error: unknown) => (error instanceof Error ? error.message : t("Không xử lý được"));

interface Props {
  draft: Draft;
  // Called with the saved draft when the scenario is saved.
  onSaved: () => void;
}

// Try an open draft before it is applied: call its operations as one of its roles in a temporary
// copy, or run the scenario that tests it. Nothing reaches the real records, history or webhooks.
export default function TrialPanel({ draft, onSaved }: Props) {
  const [trial, setTrial] = useState<Trial | null>(null);
  const [role, setRole] = useState("");
  const [entity, setEntity] = useState("");
  const [operation, setOperation] = useState("");
  const [recordId, setRecordId] = useState("");
  const [body, setBody] = useState("{}");
  const [answer, setAnswer] = useState<TrialCall | null>(null);
  const [report, setReport] = useState<ScenarioReport | null>(null);
  const [scenario, setScenario] = useState(draft.scenario ?? "");
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const open = useRef<string | null>(null);

  // The copy is thrown away when the person leaves the page.
  useEffect(
    () => () => {
      if (open.current) void closeTrial(open.current).catch(() => undefined);
    },
    [],
  );

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setProblem(null);
    try {
      await work();
    } catch (error) {
      setProblem(message(error));
    } finally {
      setBusy(false);
    }
  };

  const start = () =>
    run(async () => {
      const started = await startTrial(draft.id);
      open.current = started.id;
      const first = Object.keys(started.operations)[0] ?? "";
      setTrial(started);
      setRole(started.roles[0] ?? "");
      setEntity(first);
      setOperation(started.operations[first]?.[0] ?? "");
      setAnswer(null);
    });

  const stop = () =>
    run(async () => {
      if (trial) await closeTrial(trial.id);
      open.current = null;
      setTrial(null);
      setAnswer(null);
    });

  const call = () =>
    run(async () => {
      if (!trial) return;
      let payload: unknown = undefined;
      if (needsBody(operation)) {
        try {
          payload = parseBody(body);
        } catch {
          throw new Error(t("Nội dung gọi phải là JSON hợp lệ"));
        }
      }
      setAnswer(await callTrial(trial.id, role, operation, needsId(operation) ? { id: recordId } : {}, payload));
    });

  const scenarioRun = () =>
    run(async () => {
      setReport(await runDraftScenario(draft.id));
    });

  const saveScenario = () =>
    run(async () => {
      await saveDraft(draft.id, draft.content ?? "", draft.revision, undefined, scenario);
      onSaved();
    });

  return (
    <Card component="section" aria-label={t("Chạy thử bản nháp")} sx={{ p: 2.5, display: "grid", gap: 1.5 }} data-testid="trial-panel">
      <Typography variant="h6">{t("Chạy thử bản nháp")}</Typography>
      <Typography variant="body2" color="text.secondary">
        {t("Dựng bản nháp thành một bản tạm, gọi các thao tác của nó với một vai, rồi xóa. Hồ sơ, lịch sử và webhook thật không bị chạm tới.")}
      </Typography>
      {problem && <Alert severity="error">{problem}</Alert>}
      {!trial ? (
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Button variant="outlined" disabled={busy} onClick={start}>
            {t("Chạy thử")}
          </Button>
          {draft.scenario && (
            <Button variant="outlined" disabled={busy} onClick={scenarioRun}>
              {t("Chạy kịch bản")}
            </Button>
          )}
        </Box>
      ) : (
        <>
          <Typography variant="body2">
            {t("Bản tạm hết hạn lúc {time}", { time: formatDateTime(trial.expiresAt) })}
          </Typography>
          <Box sx={{ display: "grid", gap: 1.5, gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" } }}>
            <TextField select size="small" label={t("Vai đóng")} value={role} onChange={(e) => setRole(e.target.value)}>
              {trial.roles.map((name) => (
                <MenuItem key={name} value={name}>
                  {name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              size="small"
              label={t("Loại hồ sơ")}
              value={entity}
              onChange={(e) => {
                setEntity(e.target.value);
                setOperation(trial.operations[e.target.value]?.[0] ?? "");
              }}
            >
              {Object.keys(trial.operations).map((name) => (
                <MenuItem key={name} value={name}>
                  {name}
                </MenuItem>
              ))}
            </TextField>
            <TextField select size="small" label={t("Thao tác")} value={operation} onChange={(e) => setOperation(e.target.value)}>
              {(trial.operations[entity] ?? []).map((name) => (
                <MenuItem key={name} value={name}>
                  {name}
                </MenuItem>
              ))}
            </TextField>
          </Box>
          {needsId(operation) && <TextField size="small" label={t("Mã hồ sơ (id)")} value={recordId} onChange={(e) => setRecordId(e.target.value)} />}
          {needsBody(operation) && (
            <TextField size="small" multiline minRows={3} label={t("Nội dung gọi (JSON)")} value={body} onChange={(e) => setBody(e.target.value)} slotProps={{ htmlInput: { style: { fontFamily: "monospace" } } }} />
          )}
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button variant="contained" disabled={busy || !role || !operation} onClick={call}>
              {t("Gọi")}
            </Button>
            <Button disabled={busy} onClick={stop}>
              {t("Kết thúc chạy thử")}
            </Button>
          </Box>
          {answer && (
            <Box>
              <Chip size="small" color={answer.success ? "success" : "warning"} label={answer.status} />
              {answer.message && !answer.success && <Typography variant="body2">{answer.message}</Typography>}
              <Box component="pre" sx={{ m: 0, mt: 1, p: 1, maxHeight: 260, overflow: "auto", bgcolor: "action.hover", borderRadius: 1, fontSize: 12 }}>
                {JSON.stringify(answer.data, null, 2)}
              </Box>
            </Box>
          )}
        </>
      )}
      {report && (
        <Box data-testid="scenario-report">
          <Alert severity={report.ok ? "success" : "error"}>{report.ok ? t("Kịch bản chạy đúng") : t("Kịch bản có bước hỏng")}</Alert>
          {report.workflows.map((workflow) => (
            <Box key={workflow.id} sx={{ mt: 1 }}>
              <Typography variant="subtitle2">{workflow.id}</Typography>
              {workflow.steps.map((step) => (
                <Typography key={step.id} variant="body2" color={step.ok ? "text.primary" : "error"}>
                  {step.ok ? "✓" : "✗"} {step.id} ({step.operationId}, {step.role}, {step.status}){step.problem ? `: ${step.problem}` : ""}
                </Typography>
              ))}
            </Box>
          ))}
        </Box>
      )}
      <TextField
        size="small"
        multiline
        minRows={4}
        label={t("Kịch bản kiểm (Arazzo)")}
        helperText={t("Tập con của Arazzo 1.0: mỗi bước gọi một operationId, có parameters, requestBody, successCriteria dạng simple và outputs. Vai của bước đặt bằng x-dxos-role. Khai báo khác bị từ chối kèm dòng.")}
        value={scenario}
        onChange={(e) => setScenario(e.target.value)}
        slotProps={{ htmlInput: { style: { fontFamily: "monospace" } } }}
      />
      <Box>
        <Button disabled={busy || scenario === (draft.scenario ?? "")} onClick={saveScenario}>
          {t("Lưu kịch bản")}
        </Button>
      </Box>
    </Card>
  );
}
