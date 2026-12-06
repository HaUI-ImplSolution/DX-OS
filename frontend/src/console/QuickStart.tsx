// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { Alert, Button, Card, Tooltip, Typography } from "@mui/material";
import AutoAwesomeMosaicOutlinedIcon from "@mui/icons-material/AutoAwesomeMosaicOutlined";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import SmartToyOutlinedIcon from "@mui/icons-material/SmartToyOutlined";
import { t } from "../shell/t";

// The ways to start a model, above the list of models, with the unfinished work first.
export default function QuickStart({
  chat,
  chatOff,
  talking,
  writing,
  onTemplate,
  onChat,
  onAgent,
  onBlank,
  onResume,
  onAiService,
}: {
  chat: boolean;
  // Known to have no language model, so the way by conversation is named with how to turn it on.
  chatOff: boolean;
  talking: boolean;
  // What the editor holds that is not applied, if anything.
  writing: string | null;
  onTemplate: () => void;
  onChat: () => void;
  onAgent: () => void;
  onBlank: () => void;
  onResume: () => void;
  onAiService: () => void;
}) {
  const ways = [
    { label: t("Từ mẫu có sẵn"), hint: t("Chọn một mẫu gần với nghiệp vụ rồi sửa."), icon: <AutoAwesomeMosaicOutlinedIcon />, onClick: onTemplate },
    ...(chat
      ? [{ label: t("Sinh mô hình từ mô tả"), hint: t("Gõ yêu cầu bằng lời, AI hỏi lại chỗ thiếu rồi sinh tệp mô hình thành bản nháp."), icon: <ForumOutlinedIcon />, onClick: onChat }]
      : []),
    { label: t("Soạn bằng Agent qua MCP"), hint: t("Kết nối Agent hỗ trợ MCP trên máy bạn; Agent đọc mô hình, soạn tệp và lưu bản nháp."), icon: <SmartToyOutlinedIcon />, onClick: onAgent },
    { label: t("Tự viết"), hint: t("Soạn tệp YAML hoặc điền biểu mẫu từ một tệp trống."), icon: <EditNoteOutlinedIcon />, onClick: onBlank },
  ];
  const resume = (action: () => void, label: string) => (
    <Button color="inherit" size="small" onClick={action}>
      {label}
    </Button>
  );
  return (
    <>
      {writing !== null && (
        <Alert severity="info" sx={{ mb: 2 }} action={resume(onResume, t("Soạn tiếp"))}>
          {t("Bản đang soạn “{source}” chưa áp dụng.", { source: writing })}
        </Alert>
      )}
      {talking && (
        <Alert severity="info" sx={{ mb: 2 }} action={resume(onChat, t("Nói tiếp"))}>
          {t("Cuộc hội thoại soạn mô hình còn đang mở.")}
        </Alert>
      )}
      <Card sx={{ px: 2, py: 1.5, mb: 2, display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
        <Typography variant="body2" sx={{ fontWeight: 700 }}>
          {t("Tạo mô hình mới:")}
        </Typography>
        {ways.map((way) => (
          <Tooltip key={way.label} title={way.hint} describeChild>
            <Button variant="outlined" size="small" startIcon={way.icon} onClick={way.onClick}>
              {way.label}
            </Button>
          </Tooltip>
        ))}
        {chatOff && (
          <Button size="small" onClick={onAiService}>
            {t("Bật sinh mô hình từ mô tả")}
          </Button>
        )}
      </Card>
    </>
  );
}
