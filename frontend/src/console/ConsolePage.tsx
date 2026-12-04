// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, MenuItem, Skeleton, Snackbar, Tab, Tabs, TextField } from "@mui/material";
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import AutoAwesomeMosaicOutlinedIcon from "@mui/icons-material/AutoAwesomeMosaicOutlined";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import LayersOutlinedIcon from "@mui/icons-material/LayersOutlined";
import ApiOutlinedIcon from "@mui/icons-material/ApiOutlined";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import SmartToyOutlinedIcon from "@mui/icons-material/SmartToyOutlined";
import SyncAltIcon from "@mui/icons-material/SyncAlt";
import { Title } from "react-admin";
import PageHeader from "../shell/PageHeader";
import { getProjectScope, getSchema, listTemplates, type Draft, type ProjectScope, type Template } from "./api";
import { getChatStatus, type ChatStatus } from "./chatApi";
import AgentsTab from "./AgentsTab";
import ChatTab from "./ChatTab";
import DraftReview from "./DraftReview";
import DraftsTab from "./DraftsTab";
import { describeSchema } from "./formGuide";
import EditorTab, { type EditedDraft } from "./EditorTab";
import ModelsTab from "./ModelsTab";
import { registerModelSchema } from "./monacoSetup";
import OutboxTab from "./OutboxTab";
import ProjectMembersPanel from "./ProjectMembersPanel";
import ProjectsTab from "./ProjectsTab";
import TemplatesTab from "./TemplatesTab";
import AppsTab from "./AppsTab";
import DataCatalogTab from "./DataCatalogTab";
import UsersTab from "./UsersTab";
import { guardUnsavedWork } from "../shell/locale";
import { t } from "../shell/t";

const BLANK = `# SPDX-License-Identifier: Apache-2.0
format: 1
name: my_model
roles:
  - name: USER
entities:
  item:
    fields:
      title: {type: text, label: ${t("Tiêu đề")}, required: true}
    access: {USER: all}
`;

// The whole control panel for the platform administrator; an administrator of projects gets only
// the people of those projects.
export default function ConsolePage() {
  const [scope, setScope] = useState<ProjectScope | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getProjectScope().then(setScope, (e: unknown) => setError(e instanceof Error ? e.message : t("Không đọc được dữ liệu của bảng điều khiển")));
  }, []);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!scope) return <Skeleton height={48} />;
  if (scope.global) return <FullConsole />;
  const administered = scope.projects.filter((project) => project.level === "ADMIN");
  if (administered.length === 0) return <Alert severity="warning">{t("Tài khoản này không quản trị dự án nào.")}</Alert>;
  return <ScopedConsole projects={administered} />;
}

// What an administrator of projects does: gives the roles of their models and keeps the members.
function ScopedConsole({ projects }: { projects: ProjectScope["projects"] }) {
  const [tab, setTab] = useState(0);
  const [project, setProject] = useState(projects[0].name);
  return (
    <Box sx={{ contain: "inline-size" }}>
      <Title title={t("Bảng điều khiển")} />
      <PageHeader title={t("Bảng điều khiển")} subtitle={t("Quản lý người dùng của các dự án bạn quản trị.")} />
      <Tabs value={tab} onChange={(_, next) => setTab(next)} sx={{ mb: 2.5, borderBottom: 1, borderColor: "divider" }}>
        <Tab icon={<PeopleOutlineIcon fontSize="small" />} iconPosition="start" label={t("Người dùng")} />
        <Tab icon={<FolderOutlinedIcon fontSize="small" />} iconPosition="start" label={t("Thành viên dự án")} />
      </Tabs>
      {tab === 0 && <UsersTab limited />}
      {tab === 1 && (
        <Box>
          {projects.length > 1 && (
            <TextField select size="small" label={t("Dự án")} value={project} onChange={(event) => setProject(event.target.value)} sx={{ width: 260, maxWidth: "100%", mb: 2 }}>
              {projects.map((item) => (
                <MenuItem key={item.name} value={item.name}>
                  {item.label}
                </MenuItem>
              ))}
            </TextField>
          )}
          <ProjectMembersPanel project={project} global={false} />
        </Box>
      )}
    </Box>
  );
}

const DRAFTS_TAB = 8;
const CHAT_TAB = 9;
const AGENTS_TAB = 10;

// The control panel of the implementer: pick a template, write the model, see the plan, apply, and
// review the saved drafts. ?draft=<id> opens the review of that draft.
function FullConsole() {
  const [params, setParams] = useSearchParams();
  const asked = Number(params.get("draft"));
  const reviewed = Number.isInteger(asked) && asked > 0 ? asked : null;
  const [tab, setTab] = useState(reviewed === null ? 0 : DRAFTS_TAB);
  // The draft whose file is in the editor, if it came from one.
  const [draft, setDraft] = useState<EditedDraft | null>(null);
  const [schema, setSchema] = useState<Record<string, unknown> | null>(null);
  const [templates, setTemplates] = useState<Template[]>([]);
  // Offered only when a language model is configured.
  const [chat, setChat] = useState<ChatStatus | null>(null);
  const [text, setText] = useState(BLANK);
  const [source, setSource] = useState(t("Tệp mới"));
  const [refresh, setRefresh] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // The text as it was loaded or last applied; a different text in the editor is work not yet applied.
  const textRef = useRef(text);
  const baselineRef = useRef(text);
  textRef.current = text;

  const chatHeld = useRef(false);
  const holdChat = useCallback((holds: boolean) => {
    chatHeld.current = holds;
  }, []);
  useEffect(() => guardUnsavedWork(() => textRef.current !== baselineRef.current || chatHeld.current), []);

  useEffect(() => {
    Promise.all([getSchema(), listTemplates()]).then(
      ([loadedSchema, loadedTemplates]) => {
        const described = describeSchema(loadedSchema);
        registerModelSchema(described);
        setSchema(described);
        setTemplates(loadedTemplates);
      },
      (e: unknown) => setError(e instanceof Error ? e.message : t("Không đọc được dữ liệu của bảng điều khiển")),
    );
  }, []);

  useEffect(() => {
    void getChatStatus().then(setChat);
  }, []);

  // What waits for an answer while the editor holds changes that are not applied.
  const [pending, setPending] = useState<{ content: string; label: string; draft: EditedDraft | null } | null>(null);

  const open = (content: string, label: string, from: EditedDraft | null) => {
    setDraft(from);
    baselineRef.current = content;
    setText(content);
    setSource(label);
    setTab(2);
  };

  // Opening a model or a template replaces the text; the editor asks first when that would lose changes.
  const edit = (content: string, label: string, from: EditedDraft | null = null) => {
    if (textRef.current === baselineRef.current) open(content, label, from);
    else setPending({ content, label, draft: from });
  };

  const review = (id: number | null) => {
    setParams(id === null ? {} : { draft: String(id) });
    setTab(DRAFTS_TAB);
  };
  const editDraft = (item: Draft) =>
    edit(item.content ?? "", t("Bản nháp #{id}: {model}", { id: item.id, model: item.model }), {
      id: item.id,
      revision: item.revision,
      baseVersion: item.baseVersion,
      currentVersion: item.currentVersion,
      stale: item.stale,
    });
  // A draft that is applied or discarded no longer takes what the editor holds.
  const closed = (id: number, text: string) => {
    if (draft?.id === id) setDraft(null);
    setNote(text);
    setRefresh((value) => value + 1);
  };

  if (error) return <Alert severity="error">{error}</Alert>;

  // The layout grows to the narrowest width of its content, so the page stays as wide as the screen.
  return (
    <Box sx={{ contain: "inline-size" }}>
      <Title title={t("Bảng điều khiển")} />
      <PageHeader
        title={t("Bảng điều khiển")}
        subtitle={t("Dựng, thay đổi và theo dõi các mô hình nghiệp vụ. Sửa tệp mô hình là đổi nghiệp vụ, không đổi mã.")}
      />
      <Tabs
        value={tab}
        onChange={(_, next) => setTab(next)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ mb: 2.5, borderBottom: 1, borderColor: "divider" }}
      >
        <Tab value={0} icon={<LayersOutlinedIcon fontSize="small" />} iconPosition="start" label={t("Mô hình đang chạy")} />
        <Tab value={1} icon={<AutoAwesomeMosaicOutlinedIcon fontSize="small" />} iconPosition="start" label={t("Thư viện mẫu")} />
        {chat?.enabled && <Tab value={CHAT_TAB} icon={<ForumOutlinedIcon fontSize="small" />} iconPosition="start" label={t("Soạn bằng lời")} />}
        <Tab value={2} icon={<EditNoteOutlinedIcon fontSize="small" />} iconPosition="start" label={t("Soạn và áp dụng")} />
        <Tab value={DRAFTS_TAB} icon={<FactCheckOutlinedIcon fontSize="small" />} iconPosition="start" label={t("Bản nháp")} />
        <Tab value={AGENTS_TAB} icon={<SmartToyOutlinedIcon fontSize="small" />} iconPosition="start" label={t("Kết nối Agent")} />
        <Tab value={3} icon={<SyncAltIcon fontSize="small" />} iconPosition="start" label={t("Hàng đợi sự kiện")} />
        <Tab value={4} icon={<PeopleOutlineIcon fontSize="small" />} iconPosition="start" label={t("Người dùng")} />
        <Tab value={5} icon={<ApiOutlinedIcon fontSize="small" />} iconPosition="start" label={t("Ứng dụng ngoài")} />
        <Tab value={6} icon={<AccountTreeOutlinedIcon fontSize="small" />} iconPosition="start" label={t("Danh mục dữ liệu")} />
        <Tab value={7} icon={<FolderOutlinedIcon fontSize="small" />} iconPosition="start" label={t("Dự án")} />
      </Tabs>
      {!schema && (
        <Box>
          <Skeleton height={48} />
          <Skeleton height={48} />
          <Skeleton height={48} />
        </Box>
      )}
      {schema && tab === 0 && (
        <ModelsTab
          refresh={refresh}
          onBrowse={() => setTab(1)}
          onOpen={(model, content, version) => edit(content, t("{model}, phiên bản {version}", { model, version }))}
          onChanged={(message) => {
            setNote(message);
            setRefresh((value) => value + 1);
          }}
        />
      )}
      {schema && tab === 1 && (
        <TemplatesTab templates={templates} onUse={(template) => edit(template.content, t("Mẫu {name}", { name: template.name }))} />
      )}
      {/* Kept while another tab shows, so the conversation is still there after a review. */}
      {schema && chat?.enabled && (
        <Box sx={{ display: tab === CHAT_TAB ? "block" : "none" }}>
          <ChatTab status={chat} onReview={review} onSaved={() => setRefresh((value) => value + 1)} onHolds={holdChat} />
        </Box>
      )}
      {schema && tab === 2 && (
        <EditorTab
          text={text}
          source={source}
          changed={text !== baselineRef.current}
          schema={schema}
          draft={draft}
          onDraftSaved={(id) => {
            baselineRef.current = textRef.current;
            setDraft(null);
            setNote(t("Đã lưu bản nháp #{id}", { id }));
            setRefresh((value) => value + 1);
            review(id);
          }}
          onText={setText}
          onApplied={(message) => {
            baselineRef.current = textRef.current;
            setNote(message);
            setRefresh((value) => value + 1);
            setTab(0);
          }}
        />
      )}
      {schema && tab === 3 && <OutboxTab />}
      {schema && tab === 4 && <UsersTab />}
      {schema && tab === 5 && <AppsTab />}
      {schema && tab === 6 && <DataCatalogTab />}
      {schema && tab === 7 && <ProjectsTab />}
      {schema && tab === AGENTS_TAB && <AgentsTab />}
      {schema && tab === DRAFTS_TAB && reviewed === null && <DraftsTab refresh={refresh} onReview={review} />}
      {schema && tab === DRAFTS_TAB && reviewed !== null && (
        <DraftReview
          key={reviewed}
          id={reviewed}
          onBack={() => review(null)}
          onEdit={editDraft}
          onApplied={(id, text) => {
            // The editor held the file that now runs, so nothing in it waits to be applied.
            if (draft?.id === id) baselineRef.current = textRef.current;
            closed(id, text);
            setParams({});
            setTab(0);
          }}
          onDiscarded={(id, text) => {
            closed(id, text);
            review(null);
          }}
        />
      )}
      <Dialog open={pending !== null} onClose={() => setPending(null)} maxWidth="xs" fullWidth>
        <DialogTitle>{t("Thay bản đang soạn?")}</DialogTitle>
        <DialogContent>
          <DialogContentText>{t("Bản đang soạn có thay đổi chưa áp dụng. Mở “{source}” sẽ thay nó và các thay đổi đó sẽ mất.", { source: pending?.label ?? "" })}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPending(null)}>{t("Hủy")}</Button>
          <Button
            color="warning"
            variant="contained"
            onClick={() => {
              if (pending) open(pending.content, pending.label, pending.draft);
              setPending(null);
            }}
          >
            {t("Thay thế")}
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar open={note !== null} autoHideDuration={6000} onClose={() => setNote(null)} message={note ?? ""} />
    </Box>
  );
}
