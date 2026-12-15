# Plan thực hiện: Phase 19

Plan tổng quan theo từng work package (WP).
Việc chi tiết nằm ở [`02_CHECKLIST.md`](./02_CHECKLIST.md).
Thứ tự làm: Spec → Swagger → Code.

## Thứ tự và phụ thuộc

WP19-01 → WP19-02; WP19-03 và WP19-04 làm song song sau WP19-02; WP19-05 sau WP19-04; WP19-06 cuối cùng.

## WP19-01: Kiểm nền trước khi sửa

- Mục tham chiếu: issue #542, điều kiện xong "kiểm tự động phủ đường áp dụng này trước khi sửa".
- Mục tiêu: có bộ kiểm tự động cho đường đổi luật quy trình, gồm áp dụng trong lúc có yêu cầu ghi hồ sơ, chạy đạt trên mã hiện tại.

**Hành vi thay đổi**

| Tình huống | Hành vi hiện tại | Hành vi sau thay đổi |
|---|---|---|
| Áp dụng khi hồ sơ đang được tạo và xử lý song song | Chỉ kiểm tay theo mục 6 của `TESTING.md` | Có kiểm tự động trong `ApplyIntegrationTest` và `WorkflowIntegrationTest` |
| Từ chối đổi luật khi còn hồ sơ mở | Có kiểm lẻ | Có kiểm cho từng loại thay đổi trong `PROCESS_RULE_CHANGES` |

**Hướng làm**

- Viết kiểm trước, chạy trên mã hiện tại cho đạt, rồi các WP sau sửa kỳ vọng từ "bị từ chối" sang "hồ sơ cũ chạy nốt".
- Lõi và mô hình: dùng mô hình mẫu của test hiện có; không thêm mô hình.

**Phạm vi ảnh hưởng**

- Module: `dx-engine` (test).
- File chính: `ApplyIntegrationTest`, `WorkflowIntegrationTest`.
- Tương thích ngược và dữ liệu cũ: không đổi.

**Kết quả đầu ra**

- Các kiểm mới đạt trên mã hiện tại và bắt được lỗi khi cố ý phá đường áp dụng.

**Phụ thuộc, lưu ý**: không.

## WP19-02: Phiên bản luật của hồ sơ

- Mục tham chiếu: issue #542; Q1, Q5, Q8, Q10 ở `00` mục 8.
- Mục tiêu: mỗi hồ sơ mang phiên bản luật của nó, và một chỗ duy nhất trả luật của hồ sơ.

**Hành vi thay đổi**

| Tình huống | Hành vi hiện tại | Hành vi sau thay đổi |
|---|---|---|
| Tạo hồ sơ có quy trình | Không lưu phiên bản | Ghi `process_version` bằng phiên bản luật hiện tại của thực thể |
| Áp dụng không đổi luật đóng phiên bản | Không áp dụng | Phiên bản luật giữ nguyên, không ghi lại hồ sơ nào |
| Áp dụng đổi luật đóng phiên bản, thêm quy trình, quay lui | Không áp dụng | Ghi dòng mới `(mô hình, thực thể, phiên bản mô hình)` ở `engine.process_version`; hồ sơ mới nhận số này |
| Hồ sơ có sẵn lúc nâng cấp | Không có cột | Nhận phiên bản mô hình đang chạy |
| Cần luật của một hồ sơ | Luật bản mới nhất | Phần đóng phiên bản của phiên bản luật hồ sơ, phần áp dụng ngay của bản mới nhất |

**Hướng làm**

- Một lớp tra cứu trả luật của hồ sơ và mô hình chứa luật đó (lịch là của mô hình, nên cần cả hai): nếu phiên bản luật của hồ sơ bằng phiên bản hiện tại của thực thể thì trả ngay `entity.process()` và mô hình hiện tại, nên đường nóng không đổi chi phí.
- Phiên bản luật cũ nạp lười bằng `ModelParser.parseStored` từ `engine.model_version.content`, giữ trong bộ nhớ có giới hạn theo (mô hình, phiên bản); hồ sơ đã đóng cũng đi đường này.
- Ghép luật của hồ sơ cũ: lấy `Process` của phiên bản luật, thay phần áp dụng ngay (người xử lý, leo thang, tự đóng, và nhãn, vai, `require`, `needs_note` của từng hành động còn tên trong bản mới nhất) bằng của bản mới nhất.
- `ModelRegistry.reload` đọc `engine.process_version` cùng lúc với mô hình; tạo hồ sơ lấy số từ bộ nhớ, không truy vấn thêm.
- Cột thêm bằng `DdlGenerator` cho bảng mới. Bảng đã có thêm bằng một bước chạy trước khi nhận request, dưới `JobLock`: `ADD COLUMN IF NOT EXISTS … NOT NULL DEFAULT <phiên bản đang chạy>` rồi bỏ `DEFAULT`, đồng thời ghi `engine.process_version` cho mỗi thực thể có quy trình; mô hình đang bảo trì làm nốt khi chạy lại.
- Mô hình tạm của chạy thử dùng một phiên bản luật cố định.
- Lõi và mô hình: toàn bộ ở `dx-engine`; tệp mô hình không đổi.

**Phạm vi ảnh hưởng**

- Module: `dx-engine`.
- File chính: `ModelRegistry`, `DdlGenerator`, `DataService` (tạo hồ sơ), lớp tra cứu mới, bước nâng cấp, `TrialService`.
- Bảng DB: `V17__process_version.sql` (`engine.process_version`); cột `process_version` ở bảng của thực thể có quy trình.
- Vai và client bị ảnh hưởng: không có.
- Tương thích ngược và dữ liệu cũ: hồ sơ có sẵn nhận phiên bản đang chạy; mô hình không phải sửa.

**Kết quả đầu ra**

- Hồ sơ mới mang đúng phiên bản luật, hồ sơ cũ được điền, tra cứu trả đúng luật của phiên bản cũ (kèm phần áp dụng ngay của bản mới nhất), và mô hình không đổi luật cho kết quả như trước.

**Phụ thuộc, lưu ý**: WP19-01; R1, R3 ở `04`.

## WP19-03: Áp dụng cho phép đổi luật khi còn hồ sơ mở

- Mục tham chiếu: issue #542; Q2, Q4, Q7 ở `00` mục 8.
- Mục tiêu: `ApplyService` không còn từ chối các thay đổi luật đóng phiên bản, giữ từ chối cho thay đổi hình dạng dữ liệu mà luật cũ còn cần, và báo số hồ sơ chạy tiếp theo bản cũ.

**Hành vi thay đổi**

| Tình huống | Hành vi hiện tại | Hành vi sau thay đổi |
|---|---|---|
| `CHANGE_FLOW`, `CHANGE_DEADLINE`, `CHANGE_CALENDAR`, `CHANGE_COMPLETION`, `CHANGE_SELF_DECISION` khi còn hồ sơ mở | Bị từ chối | Áp dụng được; hồ sơ mở chạy tiếp theo bản cũ |
| `CHANGE_BOOKING`, `DROP_PROCESS` khi còn hồ sơ mở | Bị từ chối | Vẫn bị từ chối, kèm lý do |
| `CHANGE_FLOW` làm một trạng thái cuối thành không cuối | Bị từ chối nếu còn dòng mang trạng thái đó | Áp dụng được: dòng cũ vẫn cuối theo luật của nó |
| Bỏ trường mà `require` hay `when` của luật cũ nhắc tới, bỏ vai hay đơn vị mà luật cũ còn dùng, xóa thực thể | Từ chối một phần | Từ chối kèm lý do và số hồ sơ, tính trên mọi phiên bản luật còn hồ sơ mở |
| `CHECK (status IN …)` | Trạng thái của bản đang chạy | Hợp trạng thái của mọi phiên bản luật còn dòng nào mang nó |
| Kế hoạch áp dụng | `rejections` nêu số hồ sơ | `openRecords` nêu số hồ sơ chạy tiếp theo bản cũ, theo thực thể |
| Nhãn, vai và `require` của hành động, người xử lý, leo thang, tự đóng khi còn hồ sơ mở | Tới mọi hồ sơ ngay | Không đổi |
| Flowable | Một định nghĩa mỗi khóa | Áp dụng thường không gỡ BPMN; triển khai lại khóa đã đổi tạo định nghĩa mới và instance đang chạy giữ định nghĩa cũ |

**Hướng làm**

- `processRuleChangesWithOpenRecords` thu hẹp còn `CHANGE_BOOKING` và `DROP_PROCESS`; năm loại còn lại thành thông tin ở kế hoạch.
- Một thay đổi đóng phiên bản của một thực thể ghi `engine.process_version` cho thực thể đó ở phiên bản mới, cùng bước ghi `engine.model_version`.
- `ModelDiff.compareFlow`: bỏ `RowCheck` trên `status` cho thay đổi bước, vì dòng cũ do luật cũ giữ; việc kiểm trạng thái hợp lệ chuyển sang `CHECK` ở cơ sở dữ liệu. Phải kiểm `sameFlowAs` đã gồm `when` của hành động chưa; nếu chưa, `when` được tính vào nhóm đóng phiên bản.
- Kiểm phụ thuộc của luật cũ: tái dùng `dropDependencyRejections` và cách `ModelDiff` nhận ra trường, vai, đơn vị bị bỏ, nhưng so với luật của mọi phiên bản luật còn dòng mở.
- `DdlGenerator` nhận danh sách trạng thái của các phiên bản luật còn dòng nào mang chúng; bước đổi ràng buộc chạy dưới khóa áp dụng.
- Lõi và mô hình: không đổi tệp mô hình.

**Phạm vi ảnh hưởng**

- Module: `dx-engine`.
- File chính: `ApplyService`, `DdlGenerator`, `ModelDiff`, `ProcessDeployer`.
- Endpoint, bảng DB: kế hoạch áp dụng (`openRecords` đổi nghĩa), ràng buộc `status` ở bảng của thực thể, `engine.process_version`.
- Vai và client bị ảnh hưởng: `ADMIN` đọc kế hoạch ở Console, CLI và công cụ MCP của agent soạn mô hình.
- Tương thích ngược và dữ liệu cũ: máy khách đọc `openRecords` cần biết nó không còn là lý do từ chối cho năm loại thay đổi.

**Kết quả đầu ra**

- Mỗi loại thay đổi trong phạm vi áp dụng được khi còn hồ sơ mở; các từ chối còn lại được kiểm; quay lui đúng.

**Phụ thuộc, lưu ý**: WP19-02; R2, R4 ở `04`.

## WP19-04: Đọc luật theo hồ sơ

- Mục tham chiếu: issue #542, mục "Hiện trạng mã"; Q3, Q10 ở `00` mục 8.
- Mục tiêu: mọi chỗ xử lý một hồ sơ dùng luật của hồ sơ; mọi chỗ tổng hợp dùng bản mới nhất.

**Hành vi thay đổi**

| Tình huống | Hành vi hiện tại | Hành vi sau thay đổi |
|---|---|---|
| Hành động, `when`, đổi trạng thái, quyền tự quyết, hành động hoàn tất | Luật bản mới nhất | Luật của hồ sơ |
| Tính `handle_by` từ hạn và lịch | Bản mới nhất | Hạn và lịch (kèm nội dung lịch) của hồ sơ |
| Quét quá hạn, leo thang, tự đóng | Bản mới nhất cho cả thực thể | Leo thang và tự đóng đọc bản mới nhất; chọn hồ sơ mở và trạng thái cuối theo luật của từng hồ sơ |
| Đếm hồ sơ mở, kiểm chồng lịch | Trạng thái cuối của bản mới nhất | Trạng thái cuối theo luật của từng hồ sơ; sức chứa tài nguyên tính chung |
| Thống kê, báo cáo, danh mục, sơ đồ, OpenAPI | Bản mới nhất | Bản mới nhất; trạng thái cũ vẫn có mặt trong thống kê |
| Người giữ vai đã bỏ khỏi mô hình | Không áp dụng | Không xảy ra: bỏ vai bị từ chối khi luật cũ còn hồ sơ mở |

**Hướng làm**

- Phân loại các điểm gọi `entity.process()` (111 chỗ ở 27 tệp) thành "theo hồ sơ" và "tổng hợp", ghi bảng phân loại vào PR; điểm theo hồ sơ đi qua lớp tra cứu của WP19-02.
- Theo hồ sơ: `DataService`, `ProcessService`, `RecordStatus`, `BookingGuard`, `DocumentService`, `WebhookHandler`.
- Chọn hồ sơ mở: một hàm dùng chung nhóm dòng theo `(process_version, status)` rồi lọc trạng thái cuối theo luật của từng phiên bản; `openIn`, `openRecords`, `OverdueSweep`, `EscalationSweep`, `AutoCloseSweep`, `BookingGuard` dùng hàm này.
- Tổng hợp: `MetaController`, `ModelOpenApi`, `OperationalMetrics`, `LineageService`, `DataCatalogService`, `ProcessDiagramService`, `ReportQuery`.
- `ProcessService.start` vẫn khởi động theo luật hiện tại; biến `handlerRole` lưu lúc bắt đầu nên instance cũ giữ nhóm xử lý cũ như hiện nay.
- Điểm gọi hành động theo tên: kiểm hành động đã bỏ ở bản mới vẫn gọi được cho hồ sơ cũ.
- Lõi và mô hình: mã lõi không chứa tên thực thể, vai hay luồng của một lĩnh vực.

**Phạm vi ảnh hưởng**

- Module: `dx-engine`.
- File chính: các tệp nêu trên.
- Endpoint, bảng DB: không thêm endpoint; đọc cột `process_version`.
- Vai và client bị ảnh hưởng: mọi vai của mô hình có quy trình; web và API.
- Tương thích ngược và dữ liệu cũ: mô hình không đổi luật cho kết quả y như trước.

**Kết quả đầu ra**

- Mỗi nhóm điểm đã phân loại có kiểm; hồ sơ cũ và mới cùng thực thể đi đúng đường, kể cả ở tác vụ nền và Hộp việc.

**Phụ thuộc, lưu ý**: WP19-02; R3 ở `04`.

## WP19-05: API và giao diện

- Mục tham chiếu: issue #542; Q6 ở `00` mục 8.
- Mục tiêu: người dùng và máy khách thấy đúng nút và trạng thái cho từng hồ sơ.

**Hành vi thay đổi**

| Tình huống | Hành vi hiện tại | Hành vi sau thay đổi |
|---|---|---|
| Đọc hồ sơ qua API | Không có phiên bản | Có `processVersion` ở hồ sơ có quy trình |
| Meta của thực thể | Luật bản mới nhất | Thêm luật của các phiên bản luật còn dòng mở |
| Nút hành động ở Console và Hộp việc | Dựng từ meta bản mới nhất | Dựng theo `processVersion` của từng hồ sơ; thao tác hàng loạt chỉ gộp hồ sơ cùng phiên bản |
| Nhãn trạng thái của hồ sơ đã đóng | Từ bản mới nhất | Từ bản mới nhất, thiếu thì hiện mã trạng thái |
| OpenAPI | Bản mới nhất | Bản mới nhất; hành động của bản cũ vẫn gọi được cho hồ sơ cũ và được ghi trong tài liệu |
| Kế hoạch áp dụng ở CLI, Console, MCP | `openRecords` là lý do từ chối | Hiện số hồ sơ chạy tiếp theo bản cũ |
| Chạy thử bản nháp | Luật bản nháp | Không đổi: mô hình tạm không có hồ sơ cũ |

**Hướng làm**

- Meta trả `processVersions` chỉ gồm phiên bản luật còn dòng mở, để phần giao diện không phải tải bản cũ.
- Sửa `caseParts.tsx`, `BulkActions.tsx` và Hộp việc nhận luật theo hồ sơ từ một hàm chung ở frontend.
- Lõi và mô hình: không đổi.

**Phạm vi ảnh hưởng**

- Module: `dx-engine`, frontend, `deploy/lib/model.sh`, công cụ MCP của agent soạn mô hình.
- File chính: `MetaController`, `DataService` (trình bày hồ sơ), `caseParts.tsx`, `BulkActions.tsx`, Hộp việc, `api.ts`, thông điệp tiếng Anh và tiếng Việt.
- Endpoint: bổ sung trường vào phản hồi hiện có, không đổi đường dẫn.
- Vai và client bị ảnh hưởng: mọi vai; web và API.
- Tương thích ngược và dữ liệu cũ: trường mới là phần thêm, máy khách cũ vẫn chạy.

**Kết quả đầu ra**

- Hai hồ sơ cùng thực thể ở hai phiên bản luật hiện hai bộ nút khác nhau, bấm đúng đường; kiểm giao diện đạt.

**Phụ thuộc, lưu ý**: WP19-04.

## WP19-06: Tài liệu, kịch bản và đóng phase

- Mục tham chiếu: issue #542, điều kiện xong về tài liệu.
- Mục tiêu: tài liệu ở trạng thái cuối, kiểm tay và kiểm tự động có chỗ chạy, phase đóng được.

**Hướng làm**

- Viết theo `00` mục 9; bỏ hàng #542 khỏi BACKLOG; mục 6 của `TESTING.md` đổi sang kiểm theo phiên bản; thêm script e2e cho đường đổi luật khi còn hồ sơ mở.
- Dùng kịch bản kiểm của phase 18 để thử luật mới trên bản nháp trước khi áp dụng.

**Phạm vi ảnh hưởng**

- Module: tài liệu, `e2e/api`.

**Kết quả đầu ra**

- Đủ mục ở `02_CHECKLIST.md` mục "Đóng phase".

**Phụ thuộc, lưu ý**: các WP trước.

## Thay đổi hợp đồng (API, schema, cấu hình)

| Loại | Đối tượng | Thay đổi | Phá tương thích? |
|---|---|---|---|
| Endpoint | Hồ sơ của thực thể có quy trình | Thêm `processVersion` | Không |
| Endpoint | Meta của thực thể | Thêm `processVersions` | Không |
| Endpoint | Kế hoạch áp dụng | `openRecords` là số hồ sơ chạy tiếp theo bản cũ, không còn là lý do từ chối cho năm loại thay đổi | Có, với máy khách coi `openRecords` là từ chối |
| Tệp mô hình | Không đổi | | Không |
| Bảng DB | `engine.process_version` | Bảng mới `(model, entity, version)` | Không |
| Bảng DB | Bảng của thực thể có quy trình | Cột `process_version`; `status` có thể nhận trạng thái của nhiều phiên bản luật | Không |
| Biến môi trường | Không | | Không |

## Dữ liệu, migration và rollback

- Migration: `V17__process_version.sql` tạo `engine.process_version`; cột ở bảng của từng mô hình thêm bằng `DdlGenerator` (bảng mới) và bước khởi động chạy một lần (bảng đã có).
- Dữ liệu cũ: hồ sơ có sẵn nhận phiên bản mô hình đang chạy; mô hình đang chạy không phải sửa.
- Rollback: bỏ mã mới; cột và bảng còn lại vô hại. Hồ sơ đã chạy theo luật cũ sẽ được đọc theo bản mới nhất, nên rollback chỉ an toàn khi chưa có hồ sơ nào ở phiên bản luật khác bản hiện tại.

## Quyết định thiết kế đã chốt

| # | Quyết định | Lý do ngắn |
|---|---|---|
| D1 | Cột `process_version` là phiên bản mô hình mà luật đóng phiên bản của thực thể đổi lần cuối | Áp dụng không đổi luật thì không ghi lại hồ sơ nào, và meta chỉ liệt kê các bản luật khác nhau thật |
| D2 | Chỉ luật quy trình đóng phiên bản; `booking` và bỏ quy trình vẫn từ chối | Chồng lịch tính trong Java trên một luật; bỏ quy trình làm hồ sơ mất đường đi |
| D3 | Nhãn, vai và `require` của hành động, người xử lý, leo thang, tự đóng đọc từ bản mới nhất | Sửa nhãn hay vai vẫn tới mọi hồ sơ như hiện nay |
| D4 | `CHECK` giữ, bằng hợp trạng thái của mọi phiên bản luật còn dòng mang nó | Giữ rào chắn ở cơ sở dữ liệu; hồ sơ đã đóng cũng mang trạng thái |
| D5 | Luật cũ nạp lười, bộ nhớ có giới hạn | Bộ nhớ không phình theo số lần áp dụng; không cần đoán hồ sơ nào còn mở |
| D6 | Giao diện dựng theo hồ sơ; OpenAPI chỉ bản mới | Ít phá API cũ nhất |
| D7 | Bỏ trường, vai, đơn vị mà luật cũ còn dùng thì từ chối | `access` không đóng phiên bản |
