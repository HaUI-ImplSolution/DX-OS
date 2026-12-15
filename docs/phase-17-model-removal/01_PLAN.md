# Plan thực hiện: Phase 17

Plan tổng quan theo từng work package (WP).
Việc chi tiết nằm ở [`02_CHECKLIST.md`](./02_CHECKLIST.md).
Thứ tự làm: Spec → Swagger → Code.

## Nhánh và pull request

- Nhánh của phase: `feat/541-retire-remove-model`, tách từ `Khuong/main`.
- Một pull request cho issue #541, mô tả theo `backend/.claude/WORKFLOW.md` mục 15.
- Commit nhắc `#541`; commit và push chỉ khi user ra lệnh cho lần đó.

## Giấy phép và chuẩn mở

- Không thêm thư viện, image, dịch vụ hay dữ liệu nào; `DEPENDENCIES.txt` và `sbom/` không đổi.
- Mọi tệp mới có dòng SPDX.

## Thứ tự và phụ thuộc

WP17-01 → WP17-02 → WP17-03 → WP17-04.
WP17-03 cần API của WP17-01 và WP17-02; WP17-04 làm sau cùng.

## WP17-01: Ngừng dùng và mở lại

- Mục tham chiếu: issue #541.
- Mục tiêu: một mô hình ngừng dùng chỉ còn đọc, chạy lại được bằng mở lại.

**Hành vi thay đổi**

| Tình huống | Hành vi hiện tại | Hành vi sau thay đổi |
|---|---|---|
| `ADMIN` ngừng một mô hình | Không có | Mô hình giữ nguyên dữ liệu, quy trình và client; ghi hồ sơ, hành động, tải tệp lên bị 409 `MODEL_RETIRED` |
| Đọc hồ sơ, lịch sử, báo cáo của mô hình ngừng | Không có | Vẫn đọc được |
| Áp dụng phiên bản mới cho mô hình ngừng | Không có | 409 `MODEL_RETIRED` cho đến khi mở lại |
| Quét hạn, leo thang, tự đóng | Chạy cho mọi mô hình | Bỏ qua mô hình ngừng |
| Khởi động lại dịch vụ | Không có | Trạng thái ngừng còn nguyên |

**Hướng làm**

- Bảng `engine.model_retired(model PK, retired_at, retired_by, retired_by_name)`; có dòng nghĩa là ngừng.
- `ModelRegistry` nạp danh sách ngừng trong `reload()`, thêm `isRetired(name)` và `requireWritable(name)`; `require` giữ nguyên cho đường đọc.
- `requireWritable` gọi ở đầu mọi đường ghi: tạo, sửa, xóa, hành động, giao việc ở `DataController`; tải lên, xóa tệp ở `FileController`; hành động hàng loạt; sinh tài liệu nếu ghi.
- `OverdueSweep`, `EscalationSweep`, `AutoCloseSweep` bỏ qua mô hình ngừng.
- `ApplyService.run` từ chối khi mô hình ngừng.
- `ApplyService.models()` thêm `retired`, `retiredAt`, `retiredByName`; meta trả `retired` để web ẩn nút ghi.
- Endpoint `POST /api/v1/models/{model}/retire` và `POST /api/v1/models/{model}/reopen`; ghi `audit` `MODEL_RETIRED`, `MODEL_REOPENED` và gửi webhook như `announced`.

**Phạm vi ảnh hưởng**

- Module: `dx-engine`.
- File chính: `registry/ModelRegistry.java`, `apply/ApplyService.java`, `apply/ModelController.java`, `data/DataController.java`, `files/FileController.java`, `event/OverdueSweep.java`, `event/EscalationSweep.java`, `process/AutoCloseSweep.java`, `meta/MetaController.java`.
- Endpoint, bảng DB, biến môi trường: hai endpoint mới, bảng `model_retired`, không biến môi trường.
- Vai và client bị ảnh hưởng: `ADMIN` ngừng và mở lại; mọi vai khác chỉ đọc.
- Tương thích ngược và dữ liệu cũ: bảng mới rỗng, mô hình đang chạy không phải sửa.

**Kết quả đầu ra**

- Mọi đường ghi liệt kê ở trên trả 409 `MODEL_RETIRED`, đường đọc trả 200.
- Mở lại thì mô hình ghi được như trước.
- Mô hình ngừng còn nguyên sau khi khởi động lại dịch vụ.

**Phụ thuộc, lưu ý**: Q2 và Q5 ở `00_OVERVIEW.md`; rủi ro R1 ở `04`.

## WP17-02: Gỡ hẳn

- Mục tham chiếu: issue #541.
- Mục tiêu: xóa dữ liệu nghiệp vụ của mô hình, giữ lịch sử, cho phép tạo lại cùng tên.

**Hành vi thay đổi**

| Tình huống | Hành vi hiện tại | Hành vi sau thay đổi |
|---|---|---|
| Xem trước việc gỡ | Không có | Kế hoạch nêu số hồ sơ theo thực thể, hồ sơ đang mở, tệp, ứng dụng ngoài, bản nháp, người giữ vai |
| Gỡ hẳn, không còn hồ sơ mở | Không có | Gỡ BPMN, tệp, ứng dụng ngoài, schema, client, rồi dời phiên bản đã lưu sang bảng lưu trữ |
| Gỡ hẳn khi còn hồ sơ mở | Không có | 409 kèm số hồ sơ mở theo thực thể |
| Gỡ dở dang (một bước lỗi) | Không có | Mô hình bị giữ; `resume` làm tiếp; `abandon` bị từ chối |
| Áp dụng lại cùng tên | Số hồ sơ, mã và phiên bản bắt đầu từ 1 | Hồ sơ đếm tiếp sau số cũ, mã tự đánh số đếm tiếp, phiên bản đếm tiếp |

**Hướng làm**

- Migration `V15`: bảng `model_retired` (WP17-01), `model_removal(model PK, last_version, next_ids JSONB, removed_at, removed_by, removed_by_name)`, `model_version_removed` cùng cột với `model_version`, cột `apply_run.kind` (`apply` hoặc `remove`, mặc định `apply`).
- Kế hoạch gỡ: `POST /api/v1/models/{model}/remove/plan`, chỉ đọc.
- Gỡ: `POST /api/v1/models/{model}/remove?confirm=<tên mô hình>`; `confirm` khác tên thì 400.
- Các bước, chạy qua `execute` và `apply_step` để có nhật ký và làm tiếp được:
  1. `RECORD_FLOORS`: lưu số `id` kế tiếp của từng bảng vào `model_removal` (lấy lớn hơn giữa giá trị cũ và số hiện tại).
  2. `UNDEPLOY_PROCESS`: `processes.undeploy`.
  3. `PURGE_FILES`: `attachments.purgeEntity` cho từng thực thể; tệp trong kho xóa sau `DXOS_FILE_DELETE_DELAY`.
  4. `DELETE_APP_CLIENTS`: xóa client máy của mô hình và dòng `client_project` (Q4).
  5. `DROP_SCHEMA`: như `removeUnfinished`.
  6. `DROP_CLIENT`: như `removeUnfinished`.
  7. `ARCHIVE_VERSIONS`: một giao dịch dời `model_version` sang `model_version_removed`, hủy bản nháp mở của mô hình (`model_draft.status = 'discarded'`), xóa `model_project`.
- Giữ nguyên: `record_event`, `admin_event`, `apply_run`, `apply_step`, `record_counter`, `outbox` (tin chờ gửi, kể cả xóa tệp), nhóm đơn vị dùng chung.
- Sau bước 7 `registry.reload()` bỏ mô hình khỏi bộ nhớ.
- Áp dụng lần đầu của một tên đã gỡ: sau khi dựng bảng, đặt lại dãy `id` theo `next_ids` bằng `setval`; `nextVersion` nhận `last_version` làm sàn để phiên bản tiếp theo là `last_version + 1`.
- `resume` đọc `apply_run.kind`: với `remove` chạy lại các bước gỡ (mọi bước chạy lặp được), không dựng lại mô hình từ `content`.
- `abandon` với lần gỡ dở dang trả 409, vì phần đã gỡ không quay lại được.
- `announced("MODEL_REMOVED", …)` ghi audit và gửi webhook.
- Điều kiện chặn: `openRecords` của mọi thực thể có quy trình (Q3); mô hình đang được áp dụng hoặc đang giữ thì 409 như các thao tác khác.

**Phạm vi ảnh hưởng**

- Module: `dx-engine`.
- File chính: `apply/ApplyService.java`, `apply/ModelController.java`, `registry/ModelRegistry.java`, `files/AttachmentCleaner.java`, `clients/AppClientService.java`, `drafts/ModelDraftService.java`, `projects/ProjectService.java`.
- Endpoint, bảng DB, biến môi trường: hai endpoint mới; bảng `model_removal`, `model_version_removed`; cột `apply_run.kind`; không biến môi trường.
- Vai và client bị ảnh hưởng: `ADMIN`; người giữ vai của mô hình mất vai cùng client.
- Tương thích ngược và dữ liệu cũ: dòng `apply_run` cũ mang `kind = 'apply'`; mô hình đang chạy không phải sửa.

**Kết quả đầu ra**

- Sau gỡ không còn schema, client, BPMN, ứng dụng ngoài, bản nháp mở, dòng `model_version` của tên đó.
- Chuỗi hash của lịch sử vẫn đạt.
- Tạo lại cùng tên: `id`, mã tự đánh số và phiên bản đều lớn hơn số cũ.
- Một bước lỗi giữa chừng: `resume` hoàn tất, kết quả như chạy không lỗi.

**Phụ thuộc, lưu ý**: Q1, Q3, Q4; rủi ro R2, R3, R4 ở `04`; #543 dùng đường gỡ này.

## WP17-03: Console và `dxos`

- Mục tham chiếu: issue #541.
- Mục tiêu: `ADMIN` ngừng, mở lại, gỡ hẳn không cần gọi API tay.

**Hành vi thay đổi**

| Tình huống | Hành vi hiện tại | Hành vi sau thay đổi |
|---|---|---|
| Tab Mô hình ở Console | Áp dụng, quay lui, làm tiếp, bỏ dở | Thêm Ngừng, Mở lại, Gỡ hẳn; thẻ "Đã ngừng" |
| Gỡ hẳn ở Console | Không có | Hộp thoại nêu số liệu của kế hoạch, nhắc xuất trước bằng `dxos archive`, gõ tên mô hình mới bấm được |
| Web nghiệp vụ với mô hình ngừng | Không có | Banner "Mô hình đã ngừng", ẩn nút tạo, sửa, hành động |
| `dxos` | Chỉ `uninstall --purge` cho cả bản cài | `dxos model retire`, `reopen`, `remove` |

**Hướng làm**

- `frontend/src/console/api.ts`: `retireModel`, `reopenModel`, `planRemove`, `removeModel`; `ModelsTab.tsx` và `PlanPanel` dùng lại; chữ mới qua `t()` và `labels.ts`.
- Web nghiệp vụ đọc `retired` từ meta rồi ẩn nút ghi.
- `deploy/lib/model.sh`: thêm `dxos model retire`, `reopen` và `remove` cạnh `upgrade` và `merge`, gọi API bằng hàm `api` sẵn có; `remove` in kế hoạch, hỏi gõ tên mô hình, có `--yes` cho script.

**Phạm vi ảnh hưởng**

- Module: frontend, deploy.
- File chính: `frontend/src/console/ModelsTab.tsx`, `api.ts`, `labels.ts`, `frontend/src/admin/*` (nơi dựng nút ghi), `deploy/lib/model.sh`, `deploy/dxos` (phần trợ giúp).
- Tương thích ngược và dữ liệu cũ: không.

**Kết quả đầu ra**

- Mọi thao tác của WP17-01 và WP17-02 làm được từ Console và từ `dxos`.
- `npx tsc --noEmit` đạt.

**Phụ thuộc, lưu ý**: cần endpoint của WP17-01, WP17-02.

## WP17-04: Tài liệu

- Mục tham chiếu: issue #541.
- Mục tiêu: tài liệu nêu đúng trạng thái cuối.

**Hướng làm**

- `docs/02_build/MODEL.md`: vòng đời mô hình gồm ngừng, mở lại, gỡ hẳn, và điều giữ lại sau khi gỡ.
- `docs/03_integrate/API.md`, `website/static/openapi.json`, `docs/04_operate/OPERATIONS.md`, `CHANGELOG.md`.
- `docs/dynamic-core/BACKLOG.md`: xóa dòng #541.
- Chạy `website/scripts/sync-docs.mjs` và đóng dấu `docs/translations.json` (`check_translations.py --stamp`).

**Kết quả đầu ra**

- `check_docs.py`, `check_translations.py` và build website không báo lỗi.

## Thay đổi hợp đồng (API, schema, cấu hình)

| Loại | Đối tượng | Thay đổi | Phá tương thích? |
|---|---|---|---|
| Endpoint | `POST /api/v1/models/{model}/retire`, `/reopen` | Mới | Không |
| Endpoint | `POST /api/v1/models/{model}/remove/plan`, `/remove` | Mới | Không |
| Endpoint | `GET /api/v1/models`, meta của mô hình | Thêm `retired`, `retiredAt`, `retiredByName` | Không |
| Mã lỗi | `MODEL_RETIRED` (409) | Mới | Không |
| Tệp mô hình | | Không đổi | Không |
| Bảng DB | `model_retired`, `model_removal`, `model_version_removed`, cột `apply_run.kind` | Mới | Không |
| Biến môi trường | | Không | Không |

## Dữ liệu, migration và rollback

- Migration: `V15__model_retire_remove.sql` ở `db/migration/engine`, chạy khi dịch vụ khởi động.
- Dữ liệu cũ: giữ nguyên; `apply_run.kind` mặc định `apply`.
- Rollback: bỏ bản phát hành thì ba bảng mới và cột mới còn đó, không ảnh hưởng bản cũ; mô hình đã gỡ hẳn khôi phục từ bản sao lưu.

## Quyết định thiết kế đã chốt

| # | Quyết định | Lý do ngắn |
|---|---|---|
| D1 | Hai mức: ngừng (đọc được) và gỡ hẳn | Ngừng an toàn và đảo ngược được; gỡ hẳn để dọn |
| D2 | Không xóa dòng `record_event` | Chuỗi hash nối mọi dòng theo thứ tự |
| D3 | Giữ `record_counter`, lưu số `id` kế tiếp | Hồ sơ và mã của mô hình tạo lại không trùng số cũ ở lịch sử |
| D4 | Dời `model_version` sang bảng lưu trữ, giữ `last_version` | Mô hình tạo lại bắt đầu sạch mà số phiên bản không lùi |
| D5 | `apply_run.kind` để `resume` biết đang gỡ hay áp dụng | Làm tiếp một lần gỡ không được dựng lại mô hình |
| D6 | Giữ tin chờ gửi trong `outbox` | Xóa tệp và webhook của hồ sơ cũ vẫn phải chạy |
