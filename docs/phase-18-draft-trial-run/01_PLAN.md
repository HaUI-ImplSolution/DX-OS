# Plan thực hiện: Phase 18

Plan tổng quan theo từng work package (WP).
Việc chi tiết nằm ở [`02_CHECKLIST.md`](./02_CHECKLIST.md).
Thứ tự làm: Spec → Swagger → Code.

## Thứ tự và phụ thuộc

WP18-01 → WP18-02 → WP18-03; WP18-04 làm song song với WP18-02 và WP18-03 sau WP18-01; WP18-05 sau WP18-03 và WP18-04; WP18-06 cuối cùng.

## WP18-01: Mô hình tạm và vòng đời

- Mục tham chiếu: issue #543.
- Mục tiêu: dựng một bản nháp thành mô hình tạm không có Keycloak, và gỡ sạch nó.

**Hành vi thay đổi**

| Tình huống | Hành vi hiện tại | Hành vi sau thay đổi |
|---|---|---|
| Muốn thử một bản nháp | Chỉ áp dụng thật rồi thao tác bằng nhiều tài khoản | Dựng mô hình tạm `dxtrial_<mã>` từ nội dung bản nháp, không đụng mô hình thật |
| Kết thúc, hết hạn hoặc backend khởi động lại | Không có | Gỡ lược đồ, quy trình, tệp, dòng lịch sử và dòng đếm mã của bản tạm |
| Tệp thật đặt tên bắt đầu bằng `dxtrial_` | Được chấp nhận | Bị từ chối kèm dòng và cột |

**Hướng làm**

- `TrialService` dựng bằng `SchemaTool` và `ProcessDeployer`, bỏ các bước Keycloak của `ApplyService`; ghi một dòng `trial_run` trước khi dựng để dọn được cả khi dựng dở.
- Các bước gỡ (`DROP_SCHEMA`, `UNDEPLOY_PROCESS`, `DROP_FILES`) tách khỏi `ApplyService` thành một lớp dùng chung với gỡ mô hình ở phase 17.
- `ModelRegistry` giữ mô hình tạm ở một bảng riêng: `find` và `require` thấy nó, `all` và `held` không thấy.
- Dọn theo hạn dùng và lúc khởi động bằng cùng đường gỡ; mỗi người và cả hệ thống có số bản chạy thử đồng thời tối đa.
- Lõi và mô hình: tiền tố dành riêng kiểm ở `dx-model`; phần dựng và gỡ ở `dx-engine`.

**Phạm vi ảnh hưởng**

- Module: `dx-model`, `dx-engine`.
- File chính: `ApplyService`, `ModelRegistry`, `ProcessDeployer`, lớp gỡ dùng chung, `TrialService`, `TrialSweep`.
- Bảng DB: `trial_run`.
- Vai và client bị ảnh hưởng: không có; chỉ `ADMIN` gọi.
- Tương thích ngược và dữ liệu cũ: không đổi mô hình đang chạy; không có tên nào trong repository bắt đầu bằng `dxtrial_`.

**Kết quả đầu ra**

- Dựng được mô hình tạm từ một bản nháp mẫu, gỡ xong thì `information_schema`, Flowable, `record_counter` và `trial_run` không còn dấu vết.

**Phụ thuộc, lưu ý**: phase 17; Q1, Q5 ở `00` mục 8; R1, R4 ở `04`.

## WP18-02: Cách ly tác động

- Mục tham chiếu: issue #543.
- Mục tiêu: bản chạy thử không gây tác động thật.

**Hành vi thay đổi**

| Tình huống | Hành vi hiện tại | Hành vi sau thay đổi |
|---|---|---|
| Ghi lịch sử hồ sơ | Vào `record_event`, nối chuỗi hash, đưa vào outbox | Mô hình tạm ghi vào `trial_event`, không nối chuỗi, không gửi gì |
| Webhook, thông báo chat, tín hiệu hộp việc | Gửi theo đích của mô hình | Bỏ qua mô hình tạm |
| Tác vụ nền, báo cáo, danh mục dữ liệu, số liệu | Duyệt `registry.all()` | Không thấy mô hình tạm |
| Người gọi đường thường vào dữ liệu của mô hình tạm | Không áp dụng | Không có vai nào nên bị 403 hoặc 404 |

**Hướng làm**

- `EventLog.record` kiểm tên mô hình ở `ModelRegistry`: là mô hình tạm thì ghi `trial_event` rồi dừng, không gọi `chain` và `publisher`.
- Người dùng đóng vai: một `UserContext` bọc quanh `CurrentUserService`, trả vai đã chọn khi và chỉ khi client là của mô hình tạm đang trong phạm vi chạy thử; ngoài phạm vi thì chuyển nguyên cho người dùng thật.
- Rà từng nơi dùng `registry.find` và `registry.require` (`RecordStatus`, `WebhookHandler`, `RecordEventPublisher`) để bản tạm không phát sinh việc ngoài.
- Dòng đếm mã của bản tạm xóa khi gỡ.

**Phạm vi ảnh hưởng**

- Module: `dx-engine`.
- File chính: `EventLog`, `ModelRegistry`, lớp người dùng đóng vai, `RecordStatus`, `RecordEventPublisher`.
- Bảng DB: `trial_event`.
- Tương thích ngược và dữ liệu cũ: đường ghi của mô hình thật không đổi một dòng nào.

**Kết quả đầu ra**

- Chạy một vòng tạo hồ sơ và duyệt trên mô hình tạm: `history/verify` đạt, `record_event`, `outbox` và `audit_log` không tăng, webhook không gọi.

**Phụ thuộc, lưu ý**: WP18-01; Q4 ở `00` mục 8; R2 ở `04`.

## WP18-03: API đóng vai và bộ thực thi thao tác

- Mục tham chiếu: issue #543.
- Mục tiêu: một bộ thực thi gọi thao tác của mô hình tạm theo vai, dùng chung cho Console và bộ chạy Arazzo.

**Hành vi thay đổi**

| Tình huống | Hành vi hiện tại | Hành vi sau thay đổi |
|---|---|---|
| Người soạn muốn thử | Không có | `ADMIN` mở bản chạy thử từ bản nháp, chọn vai, thao tác, xem trạng thái và lịch sử |
| Gọi thao tác | Mỗi thao tác một endpoint với token thật | Một lệnh gọi nêu vai, `operationId` và tham số |

**Hướng làm**

- `TrialExecutor` ánh xạ `operationId` sang các hàm của `DataService` (danh sách, đọc, tạo, sửa, xóa, hành động, giao việc, lịch sử); tên `operationId` lấy từ một nơi chung với `ModelOpenApi` để không lệch.
- Phản hồi cùng dạng với API thật (`status`, `body`), lỗi nghiệp vụ giữ nguyên mã và `data.reason`.
- Màn Console: danh sách vai, ô chọn thao tác, bảng hồ sơ và dòng thời gian; nút đóng bản chạy thử.
- Mọi lệnh gọi làm mới hạn dùng của bản chạy thử.

**Phạm vi ảnh hưởng**

- Module: `dx-engine`, frontend.
- File chính: `ModelOpenApi` (tách `operationId`), `TrialExecutor`, `TrialController`, màn chạy thử ở trang Bản nháp.
- Endpoint: xem bảng hợp đồng.
- Vai và client bị ảnh hưởng: chỉ `ADMIN`, qua web Console.

**Kết quả đầu ra**

- Từ Console: đóng vai người nộp tạo hồ sơ, đóng vai người duyệt duyệt nó, thấy đúng trạng thái; lỗi phân quyền của một vai hiện đúng như ở bản thật.

**Phụ thuộc, lưu ý**: WP18-02; R3 ở `04`.

## WP18-04: Bộ chạy Arazzo

- Mục tham chiếu: issue #543.
- Mục tiêu: đọc, kiểm và chạy kịch bản Arazzo trên bộ thực thi, chỉ với tập con đã công bố.

**Hành vi thay đổi**

| Tình huống | Hành vi hiện tại | Hành vi sau thay đổi |
|---|---|---|
| Kịch bản đúng tập con | Không có | Chạy từng bước, báo bước đạt hay trượt và lý do |
| Kịch bản dùng tính năng ngoài tập con | Không có | Từ chối kèm vị trí và tên tính năng, không bỏ qua im lặng |

**Hướng làm**

- Chuẩn Arazzo 1.0.x, đọc bằng Jackson và SnakeYAML đã có; không thêm thư viện.
- Tập con: `sourceDescriptions` kiểu `openapi` (nguồn là OpenAPI của chính mô hình), `workflows` với `steps` dùng `operationId`, `parameters`, `requestBody`, `successCriteria` kiểu `simple` với `$statusCode` và `$response.body#/<con trỏ JSON>`, `outputs`, `$inputs`, `$steps.<id>.outputs`.
- Vai của bước ghi bằng trường mở rộng `x-dxos-role`, mặc định theo `x-dxos-role` của workflow.
- Ngoài tập con (từ chối): `operationPath`, bước gọi `workflowId`, `onSuccess` và `onFailure`, điều kiện `jsonpath`, `regex`, `xpath`, nguồn `asyncapi` hay `arazzo`.
- Bộ chạy đọc kịch bản ở `dx-model` (không phụ thuộc engine), chạy ở `dx-engine`.

**Phạm vi ảnh hưởng**

- Module: `dx-model`, `dx-engine`.
- File chính: bộ đọc kịch bản, `ScenarioRunner`.
- Endpoint: kiểm tĩnh và chạy kịch bản, xem bảng hợp đồng.

**Kết quả đầu ra**

- Kịch bản mẫu đạt trên bản nháp; sửa sai quy trình thì trượt đúng bước; tính năng ngoài tập con bị từ chối kèm vị trí.

**Phụ thuộc, lưu ý**: WP18-01 (song song với WP18-02, WP18-03); chạy thật cần WP18-03; R5 ở `04`.

## WP18-05: Kịch bản đi kèm bản nháp và mẫu

- Mục tham chiếu: issue #543.
- Mục tiêu: kịch bản đi theo mô hình và chạy được trước khi áp dụng.

**Hành vi thay đổi**

| Tình huống | Hành vi hiện tại | Hành vi sau thay đổi |
|---|---|---|
| Lưu bản nháp | Chỉ nội dung mô hình | Kèm kịch bản (tùy chọn) |
| Áp dụng | Không có bước thử | Tùy chọn chạy kịch bản trước; trượt thì không áp dụng |
| Chạy từ máy người soạn | Không có | `dxos model test <mô hình> <kịch bản>` |

**Hướng làm**

- Cột `scenario` ở `model_draft`; `ModelDraftService` lưu và trả kịch bản.
- `dxos model test` gọi API chạy một lần (dựng, chạy, gỡ trong một lệnh).
- `dxos apply --scenario <tệp>` và ô chọn ở Console chạy kịch bản trước khi áp dụng.
- Viết kịch bản cho các mẫu có quy trình ở `backend/dx-engine/src/main/resources/templates/` (8 trong 10 mẫu có `process`); mỗi mẫu một kịch bản ngắn đi hết đường chính.
- Hướng dẫn cú pháp `formGuide.ts` nói tập con và ví dụ.

**Phạm vi ảnh hưởng**

- Module: `dx-engine`, frontend, deploy.
- File chính: `ModelDraftService`, `deploy/lib/model.sh`, `deploy/dxos`, các mẫu, `formGuide.ts`.
- Bảng DB: `model_draft.scenario`.
- Tương thích ngược và dữ liệu cũ: bản nháp cũ có `scenario` rỗng; không đổi gì ở mô hình đang chạy.

**Kết quả đầu ra**

- `dxos model test` đạt cho mọi mẫu có kịch bản; bản nháp lưu và trả lại kịch bản.

**Phụ thuộc, lưu ý**: WP18-03, WP18-04; Q2, Q3 ở `00` mục 8.

## WP18-06: Tài liệu và kiểm

- Mục tham chiếu: issue #543.
- Mục tiêu: tài liệu khớp mã, kịch bản kiểm ghi lại cách chạy.

**Hướng làm**

- Cập nhật tài liệu theo `00` mục 9; viết tập con Arazzo thành bảng "dùng được" và "bị từ chối".
- Sinh lại `website/static/openapi.json`, chạy `sync-docs.mjs` và stamp bản dịch.

**Kết quả đầu ra**

- `check_docs.py`, `check_translations.py` và `check_doc_refs.py` đạt.

**Phụ thuộc, lưu ý**: các WP trước.

## Thay đổi hợp đồng (API, schema, cấu hình)

| Loại | Đối tượng | Thay đổi | Phá tương thích? |
|---|---|---|---|
| Endpoint | `POST /api/v1/model-drafts/{id}/trials` | Dựng bản chạy thử, trả `trialId`, vai, loại hồ sơ, hạn dùng | Không |
| Endpoint | `POST /api/v1/model-trials/{trialId}/calls` | Gọi một thao tác theo vai | Không |
| Endpoint | `GET /api/v1/model-trials/{trialId}`, `DELETE` | Xem và đóng bản chạy thử | Không |
| Endpoint | `POST /api/v1/models/scenario/check`, `/models/scenario/run` | Kiểm tĩnh kịch bản; dựng, chạy và gỡ trong một lần | Không |
| Tệp mô hình | tên mô hình ở `dx-model` | Tiền tố `dxtrial_` dành riêng | Chỉ mô hình đặt tên như vậy |
| Bảng DB | `trial_run`, `trial_event`, `model_draft.scenario` | Bảng và cột mới | Không |
| Biến môi trường | không | Hạn dùng và số bản đồng thời là hằng số | Không |

## Dữ liệu, migration và rollback

- Migration: `V16__model_trial.sql` ở `db/migration/engine`, chạy khi backend khởi động.
- Dữ liệu cũ: không đổi; bản nháp cũ có kịch bản rỗng.
- Rollback: bỏ ba bảng và cột; không mất dữ liệu nghiệp vụ vì bản chạy thử không ghi gì vào chỗ khác.

## Quyết định thiết kế đã chốt

| # | Quyết định | Lý do ngắn |
|---|---|---|
| D1 | Dùng chuẩn Arazzo, vai ghi bằng `x-dxos-role` | Chuẩn mở, cho phép trường mở rộng `x-` |
| D2 | Bộ chạy tự viết, chỉ tập con, không thêm thư viện | Công cụ có sẵn kéo phụ thuộc không rõ giấy phép |
| D3 | Bản chạy thử ghi lịch sử ở bảng riêng ngay từ đầu | Dòng đã vào chuỗi hash không xóa được |
| D4 | Đóng vai chỉ với client của mô hình tạm | Không bao giờ cấp vai trên mô hình thật |
