# Checklist: Phase 19

Giống `01_PLAN.md` nhưng bẻ nhỏ để làm và tick.
Ký hiệu: `[ ]` chưa làm, `[~]` đang làm, `[x]` xong, `[-]` bỏ (ghi lý do).
Mã dòng: `WP19-{xx}-{lớp}-{nn}`.
Dòng BE và DATA ghi module trong ngoặc vuông.

## WP19-01: Kiểm nền trước khi sửa

Kết quả đầu ra: bộ kiểm tự động cho đường đổi luật đạt trên mã hiện tại.

**Test** (chi tiết ở `03_TEST_PLAN.md`)

- [ ] WP19-01-TEST-01 [dx-engine] `ApplyIntegrationTest`: từng loại trong `PROCESS_RULE_CHANGES` bị từ chối khi còn hồ sơ mở, và được phép khi không còn.
- [ ] WP19-01-TEST-02 [dx-engine] `ApplyIntegrationTest`: áp dụng trong lúc luồng khác tạo và xử lý hồ sơ, không mất hồ sơ, không hồ sơ nào mang trạng thái ngoài luật.
- [ ] WP19-01-TEST-03 [dx-engine] `WorkflowIntegrationTest`: hành động trên hồ sơ mở sau khi áp dụng một thay đổi không đụng quy trình.
- [ ] WP19-01-TEST-04 [dx-engine] Đổi nhãn, vai của hành động, người xử lý, leo thang, tự đóng khi còn hồ sơ mở: tới mọi hồ sơ ngay (hành vi phải giữ).

## WP19-02: Phiên bản luật của hồ sơ

Kết quả đầu ra: hồ sơ mang đúng phiên bản luật và tra cứu trả đúng luật của hồ sơ.

**Spec và tài liệu**

- [ ] WP19-02-DOC-01 Viết `@Operation` cho trường mới trước khi code.

**Backend**

- [ ] WP19-02-BE-01 [dx-engine] `DdlGenerator`: cột `process_version` cho bảng của thực thể có quy trình.
- [ ] WP19-02-BE-03a [dx-engine] `ADD_PROCESS` trên thực thể đã có dòng: thêm cột `process_version` cùng các cột quy trình, hồ sơ có sẵn nhận phiên bản của lần áp dụng đó.
- [ ] WP19-02-BE-02 [dx-engine] Bước chạy trước khi nhận request, dưới `JobLock`: `ADD COLUMN IF NOT EXISTS … DEFAULT <phiên bản đang chạy>` rồi bỏ `DEFAULT`, ghi `engine.process_version` cho mỗi thực thể có quy trình, bỏ qua mô hình đang bảo trì.
- [ ] WP19-02-BE-03 [dx-engine] `ModelRegistry.reload` đọc `engine.process_version`; trả phiên bản luật hiện tại của thực thể.
- [ ] WP19-02-BE-04 [dx-engine] Lớp tra cứu luật của hồ sơ: phiên bản hiện tại trả ngay `entity.process()`; bản cũ nạp lười bằng `ModelParser.parseStored`, bộ nhớ có giới hạn.
- [ ] WP19-02-BE-05 [dx-engine] Ghép luật của hồ sơ cũ: phần đóng phiên bản từ bản cũ, phần áp dụng ngay (người xử lý, leo thang, tự đóng, nhãn, vai, `require`, `needs_note`) từ bản mới nhất.
- [ ] WP19-02-BE-06 [dx-engine] `DataService`: ghi `process_version` lúc tạo hồ sơ.
- [ ] WP19-02-BE-07 [dx-engine] `TrialService`: mô hình tạm dùng một phiên bản luật cố định.

**Data, migration**

- [ ] WP19-02-DATA-01 [dx-engine] `V17__process_version.sql`.

**Test**

- [ ] WP19-02-TEST-01 Case T19-01 đến T19-04.

## WP19-03: Áp dụng cho phép đổi luật khi còn hồ sơ mở

Kết quả đầu ra: năm loại thay đổi áp dụng được khi còn hồ sơ mở, các từ chối còn lại vẫn đúng.

**Spec và tài liệu**

- [ ] WP19-03-DOC-01 Cập nhật `@Operation` của kế hoạch áp dụng trước khi code.

**Backend**

- [ ] WP19-03-BE-01 [dx-engine] Thu hẹp `processRuleChangesWithOpenRecords` còn `CHANGE_BOOKING` và `DROP_PROCESS`.
- [ ] WP19-03-BE-02 [dx-engine] Thay đổi đóng phiên bản ghi `engine.process_version` cho thực thể ở phiên bản mới; thêm quy trình và quay lui cũng ghi.
- [ ] WP19-03-BE-03 [dx-engine] Kiểm `ProcessFamily.sameFlowAs` có gồm `when` của hành động không; nếu không, tính `when` vào nhóm đóng phiên bản.
- [ ] WP19-03-BE-04 [dx-engine] `ModelDiff.compareFlow`: bỏ `RowCheck` trên `status` cho thay đổi bước.
- [ ] WP19-03-BE-05 [dx-engine] `openRecords` của kế hoạch báo số hồ sơ chạy tiếp theo bản cũ, theo thực thể.
- [ ] WP19-03-BE-06 [dx-engine] Kiểm phụ thuộc của luật cũ: trường ở `require` và `when`, vai và đơn vị xử lý, thực thể; từ chối kèm lý do và số hồ sơ.
- [ ] WP19-03-BE-07 [dx-engine] `DdlGenerator`: `CHECK (status IN …)` là hợp trạng thái của các phiên bản luật còn dòng mang chúng; thu gọn khi hết.
- [ ] WP19-03-BE-08 [dx-engine] `ProcessDeployer`: kiểm khóa BPMN và biến dùng chung của họ mẫu khi triển khai lại; áp dụng thường không gỡ BPMN còn instance chạy.

**Test**

- [ ] WP19-03-TEST-01 Case T19-05 đến T19-10.

## WP19-04: Đọc luật theo hồ sơ

Kết quả đầu ra: mọi điểm xử lý hồ sơ dùng luật của hồ sơ.

**Backend**

- [ ] WP19-04-BE-01 [dx-engine] Phân loại các điểm gọi `entity.process()` thành theo hồ sơ và tổng hợp; ghi bảng vào PR.
- [ ] WP19-04-BE-02 [dx-engine] `DataService`: hành động, `when`, tự quyết, hành động hoàn tất, tính `handle_by` theo luật của hồ sơ.
- [ ] WP19-04-BE-03 [dx-engine] `ProcessService`, `RecordStatus`, `DocumentService`, `WebhookHandler` theo luật của hồ sơ.
- [ ] WP19-04-BE-04 [dx-engine] Hàm chung nhóm dòng theo `(process_version, status)` và lọc trạng thái cuối theo luật từng phiên bản; `openIn`, `openRecords`, `BookingGuard` dùng.
- [ ] WP19-04-BE-05 [dx-engine] `OverdueSweep`, `EscalationSweep`, `AutoCloseSweep` dùng hàm chung; leo thang và tự đóng đọc bản mới nhất.
- [ ] WP19-04-BE-06 [dx-engine] Thống kê, báo cáo, danh mục, sơ đồ: bản mới nhất, trạng thái cũ vẫn có mặt.
- [ ] WP19-04-BE-07 [dx-engine] Hành động đã bỏ ở bản mới vẫn gọi được cho hồ sơ cũ.

**Test**

- [ ] WP19-04-TEST-01 Case T19-11 đến T19-17.

## WP19-05: API và giao diện

Kết quả đầu ra: nút và trạng thái đúng theo từng hồ sơ ở Console và Hộp việc.

**Spec và tài liệu**

- [ ] WP19-05-DOC-01 `@Operation` cho `processVersion` và `processVersions` trước khi code.

**Backend**

- [ ] WP19-05-BE-01 [dx-engine] `processVersion` ở hồ sơ có quy trình.
- [ ] WP19-05-BE-02 [dx-engine] `MetaController`: `processVersions` chỉ gồm phiên bản luật còn dòng mở.
- [ ] WP19-05-BE-03 [dx-engine] Công cụ MCP của agent soạn mô hình và OpenAPI đọc kế hoạch áp dụng mới.

**Frontend (web)**

- [ ] WP19-05-FE-01 Hàm chung chọn luật theo `processVersion` của hồ sơ.
- [ ] WP19-05-FE-02 `caseParts.tsx`, `BulkActions.tsx` và Hộp việc dựng nút theo hồ sơ; hàng loạt chỉ gộp hồ sơ cùng phiên bản.
- [ ] WP19-05-FE-03 Nhãn trạng thái: bản mới nhất, thiếu thì mã trạng thái; thông điệp tiếng Anh và tiếng Việt.
- [ ] WP19-05-FE-04 Kiểm đơn vị cho hàm chọn luật.

**Infra, deploy, CI**

- [ ] WP19-05-INFRA-01 `deploy/lib/model.sh`: `dxos apply` hiện số hồ sơ chạy tiếp theo bản cũ.

**Test**

- [ ] WP19-05-TEST-01 Case T19-18 đến T19-20.

## WP19-06: Tài liệu, kịch bản và đóng phase

Kết quả đầu ra: tài liệu ở trạng thái cuối và phase đóng được.

**Spec và tài liệu**

- [ ] WP19-06-DOC-01 `docs/02_build/MODEL.md`, `docs/04_operate/COMPATIBILITY.md`, `docs/dynamic-core/README.md`, `docs/03_integrate/API.md`, `CHANGELOG.md`, `README.md`, `website/static/openapi.json`.
- [ ] WP19-06-DOC-02 `docs/04_operate/TESTING.md`: mục 6 theo phiên bản; chạy `check_doc_refs.py` sau khi thêm.
- [ ] WP19-06-DOC-03 `docs/dynamic-core/BACKLOG.md`: xóa hàng #542, thêm việc phát sinh.
- [ ] WP19-06-DOC-04 Chạy `node website/scripts/sync-docs.mjs` và đóng dấu `docs/translations.json`.

**Test**

- [ ] WP19-06-TEST-01 `e2e/api` script cho đường đổi luật khi còn hồ sơ mở, chạy trên stack chính.

## Đóng phase

- [ ] `./mvnw spotless:check` và `./mvnw compile` đạt cho toàn bộ module (backend), `npx tsc --noEmit` đạt (web) và đã đọc lại diff.
- [ ] Comment mới trong diff ngắn, chỉ nêu hành vi hiện tại, bằng tiếng Anh.
- [ ] Swagger khớp code, `@Operation` bằng tiếng Anh, không nhắc nhãn milestone.
- [ ] Migration chạy được trên clone sạch; từng tệp mô hình mà phase đụng tới áp dụng được vào hệ thống rỗng.
- [ ] `dx-model` không phụ thuộc module nào, `dx-core` không phụ thuộc `dx-engine`, mã lõi không chứa tên thực thể, vai hay luồng của một lĩnh vực.
- [ ] Không có secret, mật khẩu hay dữ liệu thật trong diff.
- [ ] Dọn dữ liệu và ảnh test không còn dùng.
- [ ] README, CHANGELOG, sơ đồ cập nhật (chỉ trạng thái cuối).
- [ ] Mọi tiêu chí ở `00_OVERVIEW.md` mục 6 đã đạt và có bằng chứng.
- [ ] Xóa thư mục phase khi đóng.
