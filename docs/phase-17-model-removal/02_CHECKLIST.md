# Checklist: Phase 17

Giống `01_PLAN.md` nhưng bẻ nhỏ để làm và tick.
Ký hiệu: `[ ]` chưa làm, `[~]` đang làm, `[x]` xong, `[-]` bỏ (ghi lý do).
Mã dòng: `WP17-{xx}-{lớp}-{nn}`.
Dòng BE và DATA ghi module trong ngoặc vuông.

## WP17-01: Ngừng dùng và mở lại

Kết quả đầu ra: mọi đường ghi bị 409 `MODEL_RETIRED` khi mô hình ngừng, đường đọc vẫn chạy, mở lại thì ghi được.

**Spec và tài liệu**

- [ ] WP17-01-DOC-01 Chốt Q2 và Q5 ở `00_OVERVIEW.md`, rồi viết `@Operation` cho `retire` và `reopen` trước khi code.

**Backend**

- [ ] WP17-01-BE-01 [dx-engine] `ModelRegistry`: nạp `model_retired` trong `reload()`, thêm `isRetired` và `requireWritable`.
- [ ] WP17-01-BE-02 [dx-engine] `ApplyService`: `retire`, `reopen`, từ chối `run` khi mô hình ngừng, trường `retired` trong `models()`.
- [ ] WP17-01-BE-03 [dx-engine] `ModelController`: `POST /{model}/retire` và `/reopen`; audit và webhook `MODEL_RETIRED`, `MODEL_REOPENED`.
- [ ] WP17-01-BE-04 [dx-engine] Gọi `requireWritable` ở tạo, sửa, xóa, hành động, giao việc (`DataController`), tải lên và xóa tệp (`FileController`), hành động hàng loạt.
- [ ] WP17-01-BE-05 [dx-engine] `OverdueSweep`, `EscalationSweep`, `AutoCloseSweep` bỏ qua mô hình ngừng.
- [ ] WP17-01-BE-06 [dx-engine] `MetaController` trả `retired`.

**Data, migration**

- [ ] WP17-01-DATA-01 [dx-engine] `V15__model_retire_remove.sql`: bảng `model_retired`.

**Test** (chi tiết ở `03_TEST_PLAN.md`)

- [ ] WP17-01-TEST-01 Các case T17-01 đến T17-05.

## WP17-02: Gỡ hẳn

Kết quả đầu ra: gỡ hẳn dọn đủ, giữ lịch sử, tạo lại cùng tên đếm tiếp, gỡ dở làm tiếp được.

**Spec và tài liệu**

- [ ] WP17-02-DOC-01 Chốt Q1, Q3, Q4; viết `@Operation` cho `remove/plan` và `remove` trước khi code.

**Backend**

- [ ] WP17-02-BE-01 [dx-engine] `ApplyService.planRemove`: số hồ sơ theo thực thể, hồ sơ mở (`openRecords`), tệp, ứng dụng ngoài, bản nháp, người giữ vai, đã ngừng hay chưa.
- [ ] WP17-02-BE-02 [dx-engine] `ApplyService.remove`: các bước `RECORD_FLOORS`, `UNDEPLOY_PROCESS`, `PURGE_FILES`, `DELETE_APP_CLIENTS`, `DROP_SCHEMA`, `DROP_CLIENT`, `ARCHIVE_VERSIONS` qua `execute`; kiểm `confirm`.
- [ ] WP17-02-BE-03 [dx-engine] Ghi `apply_run.kind`; `resume` chạy lại bước gỡ khi `kind = 'remove'`; `abandon` trả 409.
- [ ] WP17-02-BE-04 [dx-engine] `AppClientService`: liệt kê và xóa client máy theo mô hình.
- [ ] WP17-02-BE-05 [dx-engine] `ModelDraftService`: hủy bản nháp mở của mô hình; `ProjectService`: gỡ liên kết dự án.
- [ ] WP17-02-BE-06 [dx-engine] Áp dụng lần đầu của tên đã gỡ: `setval` theo `next_ids`, `nextVersion` lấy `last_version` làm sàn.
- [ ] WP17-02-BE-07 [dx-engine] `ModelController`: `POST /{model}/remove/plan` và `/remove?confirm=`; audit và webhook `MODEL_REMOVED`.

**Data, migration**

- [ ] WP17-02-DATA-01 [dx-engine] `V15`: `model_removal`, `model_version_removed`, cột `apply_run.kind`.

**Test**

- [ ] WP17-02-TEST-01 Các case T17-06 đến T17-14.

## WP17-03: Console và `dxos`

Kết quả đầu ra: ngừng, mở lại, gỡ hẳn làm được từ Console và `dxos`.

**Frontend (web)**

- [ ] WP17-03-FE-01 `api.ts`: `retireModel`, `reopenModel`, `planRemove`, `removeModel`.
- [ ] WP17-03-FE-02 `ModelsTab.tsx`: thẻ "Đã ngừng", nút Ngừng, Mở lại, Gỡ hẳn; hộp thoại gỡ hẳn nêu số liệu, nhắc `dxos archive`, gõ tên mô hình để bấm.
- [ ] WP17-03-FE-03 Web nghiệp vụ: banner và ẩn nút ghi khi `retired`.
- [ ] WP17-03-FE-04 Nhãn các bước gỡ mới ở `labels.ts` (`STEP_KIND`).

**Infra, deploy, CI**

- [ ] WP17-03-INFRA-01 `deploy/lib/model.sh`: `dxos model retire`, `reopen`, `remove` (`--yes`); trợ giúp ở `deploy/dxos`.

**Test**

- [ ] WP17-03-TEST-01 Các case T17-15 đến T17-17.

## WP17-04: Tài liệu

Kết quả đầu ra: tài liệu nêu đúng trạng thái cuối.

- [ ] WP17-04-DOC-01 `docs/02_build/MODEL.md`, `docs/03_integrate/API.md`, `docs/04_operate/OPERATIONS.md`.
- [ ] WP17-04-DOC-02 `website/static/openapi.json`, `CHANGELOG.md`.
- [ ] WP17-04-DOC-03 `docs/dynamic-core/BACKLOG.md`: xóa dòng #541.
- [ ] WP17-04-DOC-04 `website/scripts/sync-docs.mjs` và `check_translations.py --stamp`.

## Đóng phase

- [ ] `./mvnw spotless:apply`, rồi `./mvnw spotless:check` và `./mvnw compile` đạt cho toàn bộ module (backend), `npx tsc --noEmit` đạt (web) và đã đọc lại diff.
- [ ] Comment mới trong diff ngắn, chỉ nêu hành vi hiện tại, bằng tiếng Anh.
- [ ] Swagger khớp code, `@Operation` bằng tiếng Anh, không nhắc nhãn milestone.
- [ ] Migration `V15` chạy được trên cơ sở dữ liệu rỗng và trên cơ sở dữ liệu đang có mô hình.
- [ ] `dx-model` không phụ thuộc module nào, `dx-core` không phụ thuộc `dx-engine`, mã lõi không chứa tên thực thể, vai hay luồng của một lĩnh vực.
- [ ] Không có secret, mật khẩu hay dữ liệu thật trong diff.
- [ ] Dọn dữ liệu và ảnh test không còn dùng.
- [ ] README, CHANGELOG cập nhật (chỉ trạng thái cuối).
- [ ] Mọi tiêu chí ở `00_OVERVIEW.md` mục 6 đã đạt và có bằng chứng.
- [ ] Xóa thư mục `docs/phase-17-model-removal/` và ghi việc còn lại vào `docs/dynamic-core/BACKLOG.md`.
