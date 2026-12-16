// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { useState } from "react";
import { Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, Card, Chip, TextField, Typography } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { t } from "../shell/t";
import { runDraftScenario, saveDraft, type Draft, type ScenarioReport } from "./api";
import { callTitle, stepSentence, suggestedSteps, type TrialContext } from "./trialModel";

const message = (error: unknown) => (error instanceof Error ? error.message : t("Không xử lý được"));

interface Props {
  draft: Draft;
  context: TrialContext;
  report: ScenarioReport | null;
  onReport: (report: ScenarioReport | null) => void;
  // Called when the scenario is saved.
  onSaved: () => void;
}

// The scenario that tests a draft: its steps and their results first, the Arazzo file on demand.
export default function ScenarioPanel({ draft, context, report, onReport, onSaved }: Props) {
  const [scenario, setScenario] = useState(draft.scenario ?? "");
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const open = draft.status === "open";
  const dirty = scenario !== (draft.scenario ?? "");
  const written = draft.scenario && !dirty ? suggestedSteps(draft.scenario, context) : [];

  const start = async () => {
    setBusy(true);
    setProblem(null);
    onReport(null);
    try {
      if (dirty) await saveDraft(draft.id, draft.content ?? "", draft.revision, undefined, scenario);
      if (scenario.trim()) onReport(await runDraftScenario(draft.id));
      if (dirty) onSaved();
    } catch (error) {
      setProblem(message(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card component="section" aria-label={t("Kịch bản kiểm")} sx={{ p: 2.5, display: "grid", gap: 1.5 }} data-testid="scenario-panel">
      <Typography variant="body2" color="text.secondary">
        {t("Kịch bản làm lại các bước của quy trình và kiểm kết quả, không ảnh hưởng dữ liệu thật.")}
      </Typography>
      {problem && <Alert severity="error">{problem}</Alert>}
      {open && (
        <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
          <Button variant="contained" disabled={busy || (!dirty && !draft.scenario)} onClick={start}>
            {dirty ? t("Lưu và chạy") : t("Chạy kịch bản")}
          </Button>
          {dirty && <Chip size="small" color="warning" label={t("Chưa lưu")} />}
        </Box>
      )}
      {!draft.scenario && !dirty && (
        <Typography variant="body2">{t("Bản nháp chưa có kịch bản. Dán tệp Arazzo vào phần bên dưới.")}</Typography>
      )}
      {report && !dirty ? (
        <Box data-testid="scenario-report">
          <Alert severity={report.ok ? "success" : "error"}>{report.ok ? t("Kịch bản chạy đúng") : t("Kịch bản có bước hỏng")}</Alert>
          {report.workflows.map((workflow) => (
            <Box key={workflow.id} sx={{ mt: 1.5 }}>
              <Typography variant="subtitle2">{workflow.id}</Typography>
              {workflow.steps.map((step, index) =>
                step.ok ? (
                  <Typography key={step.id} variant="body2">
                    ✓ {index + 1}. {callTitle(step.operationId, step.role, context)}
                  </Typography>
                ) : (
                  <Box key={step.id}>
                    <Typography variant="body2" color="error">
                      ✗ {stepSentence(step, index + 1, context)}
                    </Typography>
                    <details>
                      <summary style={{ cursor: "pointer" }}>{t("Chi tiết")}</summary>
                      <Typography variant="caption" sx={{ fontFamily: "monospace", overflowWrap: "anywhere" }}>
                        {step.id} ({step.operationId}, {step.status}): {step.problem}
                      </Typography>
                    </details>
                  </Box>
                ),
              )}
            </Box>
          ))}
        </Box>
      ) : (
        written.length > 0 && (
          <Box component="ol" sx={{ m: 0, pl: 3 }}>
            {written.map((step, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: the same call may come twice
              <Typography key={index} component="li" variant="body2">
                {callTitle(step.operationId, step.role, context)}
              </Typography>
            ))}
          </Box>
        )
      )}
      <Accordion disableGutters variant="outlined">
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="body2">{t("Tệp kịch bản (Arazzo)")}</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <TextField
            fullWidth
            size="small"
            multiline
            minRows={8}
            maxRows={24}
            label={t("Kịch bản kiểm (Arazzo)")}
            helperText={t("Tập con của Arazzo 1.0: mỗi bước gọi một operationId, có parameters, requestBody, successCriteria dạng simple và outputs. Vai của bước đặt bằng x-dxos-role. Khai báo khác bị từ chối kèm dòng.")}
            value={scenario}
            disabled={!open}
            onChange={(e) => setScenario(e.target.value)}
            slotProps={{ htmlInput: { style: { fontFamily: "monospace" } } }}
          />
        </AccordionDetails>
      </Accordion>
    </Card>
  );
}
