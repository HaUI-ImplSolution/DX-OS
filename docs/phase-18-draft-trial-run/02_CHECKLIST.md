# Checklist: Phase 18

Giống `01_PLAN.md` nhưng bẻ nhỏ để làm và tick.
Ký hiệu: `[ ]` chưa làm, `[~]` đang làm, `[x]` xong, `[-]` bỏ (ghi lý do).
Mã dòng: `WP18-{xx}-{lớp}-{nn}`.
Dòng BE và DATA ghi module trong ngoặc vuông.

## WP18-01: Mô hình tạm và vòng đời

Kết quả đầu ra: dựng được mô hình tạm từ một bản nháp, gỡ xong thì không còn dấu vết ở cơ sở dữ liệu và Flowable.

**Spec và tài liệu**

- [ ] WP18-01-DOC-01 Chốt Q1 và Q5 ở `00_OVERVIEW.md`, rồi viết `@Operation` cho các endpoint chạy thử trước khi code.

**Backend**

- [ ] WP18-01-BE-01 [dx-model] Từ chối tên mô hình bắt đầu bằng `dxtrial_`, kèm dòng và cột.
- [ ] WP18-01-BE-02 [dx-engine] Tách các bước gỡ (`DROP_SCHEMA`, `UNDEPLOY_PROCESS`, `DROP_FILES`) khỏi `ApplyService` thành một lớp dùng chung; gỡ mô hình ở phase 17 dùng lại lớp này.
- [ ] WP18-01-BE-03 [dx-engine] `ModelRegistry`: bảng mô hình tạm, `find` và `require` thấy, `all` và `held` không thấy.
- [ ] WP18-01-BE-04 [dx-engine] `TrialService`: ghi `trial_run`, dựng bằng `SchemaTool` và `ProcessDeployer` (không Keycloak), gỡ.
- [ ] WP18-01-BE-05 [dx-engine] `TrialSweep`: gỡ bản hết hạn, và mọi dòng `trial_run` còn lại lúc khởi động; giới hạn số bản đồng thời.

**Data, migration**

- [ ] WP18-01-DATA-01 [dx-engine] `V16__model_trial.sql`: `trial_run`, `trial_event`, cột `model_draft.scenario`.

**Test** (chi tiết ở `03_TEST_PLAN.md`)

- [ ] WP18-01-TEST-01 Case T18-01 đến T18-04.

## WP18-02: Cách ly tác động

Kết quả đầu ra: một vòng tạo và duyệt hồ sơ trên mô hình tạm không đổi `record_event`, outbox, audit, webhook; chuỗi hash vẫn đạt.

**Backend**

- [ ] WP18-02-BE-01 [dx-engine] `EventLog.record`: mô hình tạm ghi `trial_event` và dừng, không gọi chuỗi hash và `publisher`.
- [ ] WP18-02-BE-02 [dx-engine] Lớp người dùng đóng vai bọc `CurrentUserService`, chỉ có hiệu lực với client của mô hình tạm trong phạm vi chạy thử.
- [ ] WP18-02-BE-03 [dx-engine] Rà `RecordStatus`, `WebhookHandler`, `RecordEventPublisher`, `InboxSignal`: mô hình tạm không sinh việc ngoài.
- [ ] WP18-02-BE-04 [dx-engine] Gỡ bản tạm xóa dòng đếm mã (`record_counter`), `trial_event`, tệp đính kèm.

**Test**

- [ ] WP18-02-TEST-01 Case T18-05 đến T18-09.

## WP18-03: API đóng vai và bộ thực thi thao tác

Kết quả đầu ra: từ Console, đóng vai người nộp và người duyệt đi hết một quy trình trên bản nháp.

**Spec và tài liệu**

- [ ] WP18-03-DOC-01 `@Operation` bằng tiếng Anh cho `trials`, `calls`, đóng bản chạy thử.

**Backend**

- [ ] WP18-03-BE-01 [dx-engine] Tách `operationId` của `ModelOpenApi` thành một nơi chung.
- [ ] WP18-03-BE-02 [dx-engine] `TrialExecutor`: ánh xạ `operationId` sang `DataService`, trả `status` và `body` cùng dạng API thật.
- [ ] WP18-03-BE-03 [dx-engine] `TrialController`: dựng, gọi, xem, đóng; chỉ `ADMIN`; mỗi lệnh gọi làm mới hạn dùng.

**Frontend (web)**

- [ ] WP18-03-FE-01 Nút Chạy thử ở trang Bản nháp; màn chọn vai, thao tác, bảng hồ sơ và dòng thời gian.
- [ ] WP18-03-FE-02 Thông báo lỗi tiếng Việt cho các lý do mới; đóng bản chạy thử khi rời màn.

**Test**

- [ ] WP18-03-TEST-01 Case T18-10 đến T18-13.

## WP18-04: Bộ chạy Arazzo

Kết quả đầu ra: kịch bản mẫu đạt; phần ngoài tập con bị từ chối kèm vị trí.

**Backend**

- [ ] WP18-04-BE-01 [dx-model] Bộ đọc kịch bản Arazzo 1.0.x bằng Jackson và SnakeYAML: kiểm cấu trúc, từ chối ngoài tập con kèm dòng và cột.
- [ ] WP18-04-BE-02 [dx-engine] `ScenarioRunner`: chạy từng bước qua `TrialExecutor`, giải `$inputs`, `$steps.<id>.outputs`, `$statusCode`, `$response.body#/…`.
- [ ] WP18-04-BE-03 [dx-engine] Kiểm tĩnh: `operationId` có trong OpenAPI của bản nháp, `x-dxos-role` là vai của bản nháp.
- [ ] WP18-04-BE-04 [dx-engine] `POST /models/scenario/check` và `/models/scenario/run`.

**Test**

- [ ] WP18-04-TEST-01 Case T18-14 đến T18-18.

## WP18-05: Kịch bản đi kèm bản nháp và mẫu

Kết quả đầu ra: `dxos model test` đạt cho mọi mẫu có kịch bản.

**Backend**

- [ ] WP18-05-BE-01 [dx-engine] `ModelDraftService` lưu và trả `scenario`; đổi kịch bản tăng `revision`.
- [ ] WP18-05-BE-02 [dx-engine] Áp dụng tùy chọn chạy kịch bản trước; trượt thì từ chối.

**Frontend (web)**

- [ ] WP18-05-FE-01 Ô soạn kịch bản ở bản nháp, ô chọn chạy kịch bản trước khi áp dụng, kết quả theo bước.
- [ ] WP18-05-FE-02 `formGuide.ts`: tập con Arazzo và ví dụ.

**Data, migration**

- [ ] WP18-05-DATA-01 [dx-engine] Kịch bản `<tên>.arazzo.yaml` cho các mẫu có `process`, cạnh tệp mẫu.

**Infra, deploy, CI**

- [ ] WP18-05-INFRA-01 `deploy/lib/model.sh` và `deploy/dxos`: `dxos model test`, `dxos apply --scenario`.

**Test**

- [ ] WP18-05-TEST-01 Case T18-19 đến T18-22.

## WP18-06: Tài liệu và kiểm

Kết quả đầu ra: tài liệu khớp mã, các script kiểm tài liệu đạt.

**Spec và tài liệu**

- [ ] WP18-06-DOC-01 `MODEL.md` (kịch bản, tập con), `API.md`, `OPERATIONS.md`, `TESTING.md` (mục kiểm tay), `ARCHITECTURE.md`, `CHANGELOG.md`, README nếu cần, bản tiếng Anh tương ứng.
- [ ] WP18-06-DOC-02 `website/static/openapi.json`, `sync-docs.mjs`, stamp bản dịch, `check_doc_refs.py`.
- [ ] WP18-06-DOC-03 Xóa hàng #543 khỏi `docs/dynamic-core/BACKLOG.md`.

## Đóng phase

- [ ] `./mvnw spotless:apply`, rồi `./mvnw spotless:check` và `./mvnw verify` đạt cho toàn bộ module (backend), `npx tsc --noEmit` đạt (web) và đã đọc lại diff.
- [ ] Comment mới trong diff ngắn, chỉ nêu hành vi hiện tại, bằng tiếng Anh.
- [ ] Swagger khớp code, `@Operation` bằng tiếng Anh, không nhắc nhãn milestone.
- [ ] Migration `V16` chạy được trên cơ sở dữ liệu rỗng và trên cơ sở dữ liệu đang có mô hình.
- [ ] `dx-model` không phụ thuộc module nào, `dx-core` không phụ thuộc `dx-engine`, mã lõi không chứa tên thực thể, vai hay luồng của một lĩnh vực.
- [ ] Không có secret, mật khẩu hay dữ liệu thật trong diff.
- [ ] Dọn dữ liệu và ảnh test không còn dùng.
- [ ] README, CHANGELOG cập nhật (chỉ trạng thái cuối).
- [ ] Mọi tiêu chí ở `00_OVERVIEW.md` mục 6 đã đạt và có bằng chứng.
- [ ] Xóa thư mục `docs/phase-18-draft-trial-run/` và ghi việc còn lại vào `docs/dynamic-core/BACKLOG.md`.
