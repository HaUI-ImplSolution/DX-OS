// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Skeleton,
  Tooltip,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CloseIcon from "@mui/icons-material/Close";
import OpenInFullIcon from "@mui/icons-material/OpenInFull";
import { formatDateTime } from "../shell/format";
import { t } from "../shell/t";
import { applyDraft, discardDraft, reviewDraft, runDraftScenario, type Draft, type DraftReview as Review, type Plan } from "./api";
import AiReviewPanel from "./AiReviewPanel";
import ChangeSummary from "./ChangeSummary";
import { DRAFT_SOURCE, DraftChips } from "./DraftsTab";
import { CHANGE_KIND, label } from "./labels";
import PlanPanel from "./PlanPanel";
import TrialPanel from "./TrialPanel";
import { failedSteps } from "./trialModel";
import { removalText } from "./removalText";
import { summarize } from "./reviewSummary";
import YamlDiff from "./YamlDiff";

interface Props {
  id: number;
  onBack: () => void;
  onEdit: (draft: Draft) => void;
  onApplied: (id: number, message: string) => void;
  onDiscarded: (id: number, message: string) => void;
}

const message = (error: unknown) => (error instanceof Error ? error.message : t("Không xử lý được"));

// The changes of a plan that the sentences of the summary do not spell out.
const UNSPOKEN = ["CHANGE_UI", "CHANGE_DOCUMENTS", "CHANGE_AI_TASKS"];

function unspoken(plan: Plan | null): Record<string, string[]> {
  const notes: Record<string, string[]> = {};
  for (const change of plan?.changes ?? []) {
    if (UNSPOKEN.includes(change.kind)) notes[change.entity] = [...(notes[change.entity] ?? []), label(CHANGE_KIND, change.kind)];
  }
  return notes;
}

function ModelFile({ before, after, version }: { before: string | null; after: string; version: number | null }) {
  const [zoomed, setZoomed] = useState(false);
  const title = version === null ? t("Tệp mô hình") : t("Tệp mô hình so với phiên bản {version}", { version });
  return (
    <Card component="section" aria-label={title} sx={{ p: 2.5, minWidth: 0 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          {title}
        </Typography>
        <Tooltip title={t("Mở to")}>
          <IconButton size="small" onClick={() => setZoomed(true)} aria-label={t("Mở to tệp mô hình")}>
            <OpenInFullIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
      <YamlDiff before={before} after={after} folded height={520} />
      <Dialog open={zoomed} onClose={() => setZoomed(false)} maxWidth="xl" fullWidth>
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box sx={{ flexGrow: 1 }}>{title}</Box>
          <IconButton onClick={() => setZoomed(false)} aria-label={t("Đóng")}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <YamlDiff before={before} after={after} height="74vh" />
        </DialogContent>
      </Dialog>
    </Card>
  );
}

// Everything to check before a draft is applied: what it drops, what applying would do with the
// apply, discard and edit actions, the model file, and what changes in words.
export default function DraftReview({ id, onBack, onEdit, onApplied, onDiscarded }: Props) {
  const [review, setReview] = useState<Review | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  // Run the scenario of the draft first and apply only when it passes.
  const [testFirst, setTestFirst] = useState(true);
  // Counts the reads, so that a review read again asks for its confirmation again.
  const [reading, setReading] = useState(0);

  useEffect(() => {
    let current = true;
    setReview(null);
    setFailure(null);
    reviewDraft(id).then(
      (result) => current && setReview(result),
      (e: unknown) => current && setFailure(message(e)),
    );
    return () => {
      current = false;
    };
  }, [id, reading]);

  const summary = useMemo(() => {
    if (!review?.facts) return null;
    const { previous } = review;
    return summarize(previous, { facts: review.facts, processes: review.processes });
  }, [review]);

  const back = (
    <Button startIcon={<ArrowBackIcon />} onClick={onBack} sx={{ justifySelf: "start" }}>
      {t("Quay lại")}
    </Button>
  );
  if (failure) {
    return (
      <Box sx={{ display: "grid", gap: 2 }}>
        {back}
        <Alert severity="error">{failure}</Alert>
      </Box>
    );
  }
  if (!review) {
    return (
      <Box sx={{ display: "grid", gap: 2 }}>
        {back}
        <Skeleton height={48} />
        <Skeleton height={48} />
      </Box>
    );
  }

  const { draft, plan, facts, previous, removed } = review;
  const open = draft.status === "open";

  const apply = async (accept?: string) => {
    setBusy(true);
    setProblem(null);
    try {
      if (draft.scenario && testFirst) {
        const report = await runDraftScenario(draft.id);
        if (!report.ok) {
          setProblem(t("Kịch bản kiểm không đạt, chưa áp dụng gì: {steps}", { steps: failedSteps(report).join("; ") }));
          return;
        }
      }
      const done = await applyDraft(draft.id, draft.revision, accept);
      onApplied(draft.id, t("Đã áp dụng {model} phiên bản {version}", { model: done.model, version: done.version }));
    } catch (error) {
      // The draft or the model may have moved on, so the review is read again.
      setProblem(message(error));
      setReading((value) => value + 1);
    } finally {
      setBusy(false);
    }
  };
  const discard = async () => {
    setAsking(false);
    setBusy(true);
    setProblem(null);
    try {
      await discardDraft(draft.id);
      onDiscarded(draft.id, t("Đã bỏ bản nháp #{id}", { id: draft.id }));
    } catch (error) {
      setProblem(message(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 2 }}>
      {back}
      <Card sx={{ p: 2.5 }}>
        <Box sx={{ display: "flex", gap: 1.5, alignItems: "center", flexWrap: "wrap" }}>
          <Typography variant="h6">{t("Bản nháp #{id}: {model}", { id: draft.id, model: draft.model })}</Typography>
          <DraftChips draft={draft} />
          <Chip size="small" variant="outlined" label={DRAFT_SOURCE[draft.source] ?? draft.source} />
          <Box sx={{ flexGrow: 1 }} />
          {open && (
            <>
              <Button variant="outlined" disabled={busy} onClick={() => onEdit(draft)}>
                {t("Mở trong trình soạn")}
              </Button>
              <Button color="warning" disabled={busy} onClick={() => setAsking(true)} sx={{ whiteSpace: "nowrap" }}>
                {t("Bỏ bản nháp")}
              </Button>
            </>
          )}
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {draft.baseVersion === 0 ? t("Mô hình mới") : t("Viết trên phiên bản {version}", { version: draft.baseVersion })}
          {" · "}
          {t("Sửa lần cuối {time} bởi {name}", { time: formatDateTime(draft.updatedAt), name: draft.updatedByName ?? "—" })}
          {draft.appliedVersion !== null && ` · ${t("Đã thành phiên bản {version}", { version: draft.appliedVersion })}`}
        </Typography>
        {draft.request && (
          <Typography variant="body2" sx={{ mt: 1, whiteSpace: "pre-line", overflowWrap: "anywhere" }}>
            <strong>{t("Yêu cầu")}: </strong>
            {draft.request}
          </Typography>
        )}
      </Card>
      {problem && <Alert severity="error">{problem}</Alert>}
      {review.problems.length > 0 && (
        <Alert severity="error">
          {facts ? t("Chưa lập được kế hoạch cho bản nháp này:") : t("Tệp của bản nháp không còn được chấp nhận:")}
          {review.problems.map((text) => (
            <div key={text}>{text}</div>
          ))}
        </Alert>
      )}
      {draft.stale && (
        <Alert severity="warning">
          {t("Bản nháp viết trên phiên bản {base} nhưng mô hình đang chạy phiên bản {current}, nên chưa áp dụng được. Mở trong trình soạn, đối chiếu với bản đang chạy rồi lưu lại.", {
            base: draft.baseVersion,
            current: draft.currentVersion,
          })}
        </Alert>
      )}
      {removed.length > 0 && (
        <Alert severity={removed.some((item) => item.losesData) ? "error" : "warning"} data-testid="draft-removed">
          <strong>{t("Bản nháp bỏ {n} mục so với bản đang chạy:", { n: removed.length })}</strong>
          <Box component="ul" sx={{ m: 0, pl: 2.5, columns: { md: removed.length > 3 ? 2 : 1 } }}>
            {removed.map((item) => (
              <li key={`${item.kind}-${item.entity}-${item.name}`}>
                {removalText(item)}
                {item.losesData && ` — ${t("dữ liệu đã lưu bị xóa")}`}
              </li>
            ))}
          </Box>
        </Alert>
      )}
      <AiReviewPanel
        key={`${draft.id}-${reading}`}
        id={draft.id}
        open={open}
        saved={review.aiReview}
        onReviewed={(aiReview) => setReview((current) => current && { ...current, aiReview })}
      />
      {open && <TrialPanel key={`${draft.id}-${draft.revision}`} draft={draft} onSaved={() => setReading((value) => value + 1)} />}
      <Box sx={{ display: "grid", gap: 2, alignItems: "start", gridTemplateColumns: { xs: "minmax(0, 1fr)", lg: plan ? "minmax(0, 3fr) minmax(0, 2fr)" : "minmax(0, 1fr)" } }}>
        {/* On a narrow window the plan and its apply button come before the long file. */}
        <ModelFile before={previous?.content ?? null} after={review.content} version={previous?.version ?? null} />
        {plan && (
          <Card sx={{ p: 2.5, minWidth: 0, overflowX: "auto", order: { xs: -1, lg: 0 } }}>
            {open && draft.scenario && (
              <FormControlLabel
                control={<Checkbox checked={testFirst} onChange={(e) => setTestFirst(e.target.checked)} />}
                label={t("Chạy kịch bản kiểm trước khi áp dụng")}
              />
            )}
            <PlanPanel key={reading} actionFirst plan={plan} busy={busy} applyLabel={t("Áp dụng bản nháp")} onApply={draft.stale ? undefined : apply} />
          </Card>
        )}
      </Box>
      {facts && summary && <ChangeSummary summary={summary} previous={previous?.version ?? null} notes={unspoken(plan)} />}
      <Dialog open={asking} onClose={() => setAsking(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{t("Bỏ bản nháp?")}</DialogTitle>
        <DialogContent>
          <DialogContentText>{t("Bản nháp #{id} được giữ lại ở trạng thái đã bỏ và không áp dụng được nữa.", { id: draft.id })}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAsking(false)}>{t("Hủy")}</Button>
          <Button color="warning" variant="contained" onClick={discard}>
            {t("Bỏ bản nháp")}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
