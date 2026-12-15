# Phase 19: Đổi quy trình khi còn hồ sơ mở

| Mục | Giá trị |
|---|---|
| Trạng thái | Đang làm |
| Mức độ | Quan trọng |
| Nhóm ưu tiên | A |
| Module chính | `dx-engine` / frontend |
| Người phụ trách | KhuongSpring |
| Phụ thuộc | Phase 18 (chạy thử bản nháp) đã xong |

## 1. Tham chiếu

| Nguồn yêu cầu | Nội dung | Mức độ | Phạm vi trong phase này |
|---|---|---|---|
| Issue #542, mục 1 của `docs/dynamic-core/BACKLOG.md` | Hồ sơ cũ chạy nốt theo luật quy trình của phiên bản nó được tạo, hồ sơ mới theo bản mới | Quan trọng | Toàn bộ |

## 2. Lý do

- Vấn đề đang gặp: còn một hồ sơ đang xử lý thì không đổi được luật quy trình của thực thể, mà hệ thống thật lúc nào cũng có hồ sơ mở.
- Vì sao làm ở phase này: đổi an toàn khi đang chạy là điểm khác biệt của lõi, và bậc "đưa bản cập nhật tới nơi đang dùng" cần việc này.

## 3. Tổng quan sửa đổi

Mỗi hồ sơ có quy trình mang một **phiên bản luật**: số phiên bản mô hình mà luật đóng phiên bản của thực thể đổi lần cuối.
Áp dụng không đổi luật đó thì phiên bản luật giữ nguyên, nên không phải ghi lại hồ sơ nào.
Hồ sơ mới nhận phiên bản luật hiện tại của thực thể; hồ sơ cũ giữ phiên bản của mình.
Chỉ luật quy trình đóng phiên bản; bảng dữ liệu và `access` vẫn một bản.

Luật chia hai nhóm:

| Nhóm | Gồm | Hồ sơ đọc từ |
|---|---|---|
| Đóng phiên bản | các bước của quy trình (`states`, `actions`, `when`), hạn, lịch, hành động hoàn tất, quyền tự quyết | phiên bản luật của hồ sơ |
| Áp dụng ngay cho mọi hồ sơ như hiện nay | nhãn, vai và trường `require` của hành động, người xử lý, leo thang, tự đóng | bản mới nhất |

| Module hoặc lớp | Có thay đổi | Ghi chú ngắn |
|---|---|---|
| `dx-model` (định dạng tệp mô hình) | Không | Tệp mô hình không đổi cú pháp |
| `dx-core` (thư viện dùng chung) | Không | |
| `dx-engine` (API chung, quy trình, áp dụng mô hình) | Có | Cột phiên bản của hồ sơ, nạp luật theo phiên bản, áp dụng, tác vụ nền |
| `dx-monitor` (giám sát) | Không | |
| Frontend (web) | Có | Nút hành động và trạng thái theo phiên bản của từng hồ sơ |
| Data / Migration | Có | `V17` của `db/migration/engine` (bảng `process_version`) và cột `process_version` ở bảng của thực thể có quy trình |
| Infra / Deploy / CI | Không | |
| Docs | Có | MODEL, COMPATIBILITY, README của dynamic-core, API, TESTING, CHANGELOG |

## 4. Phạm vi

- Trong phạm vi: đổi `states`, `actions`, hạn, lịch, hành động hoàn tất, quyền tự quyết và `when` khi còn hồ sơ mở; kế hoạch áp dụng báo số hồ sơ chạy tiếp theo bản cũ; quay lui mô hình đúng khi còn hồ sơ của cả hai phiên bản; kiểm tự động cho đường áp dụng, gồm áp dụng trong lúc có yêu cầu ghi hồ sơ.
- Ngoài phạm vi: chuyển hồ sơ đang mở sang bản mới; đóng phiên bản cho bảng dữ liệu và `access`; đổi `booking` hay bỏ quy trình khi còn hồ sơ mở; API chuyển instance của Flowable.
- Giả định: tên trạng thái là khóa nối giữa cột `status` và luật, nên một hồ sơ chỉ cần luật của đúng phiên bản luật của nó.
- Đã kiểm ở mã: yêu cầu ghi giữ khóa đọc của `ModelRegistry` đến hết giao dịch, và áp dụng đợi khóa ghi; áp dụng thường không gỡ BPMN (`undeploy` chỉ dùng khi gỡ mô hình), nên instance đang chạy giữ định nghĩa cũ.
- Ranh giới lõi và mô hình: tệp mô hình không đổi; mã lõi không chứa tên thực thể, vai hay luồng của lĩnh vực nào.

## 5. Ưu điểm và hạn chế

- Ưu điểm: đổi quy trình khi đang chạy mà không phải đóng hồ sơ trước; hồ sơ cũ không bị đổi đường giữa chừng; không thêm bảng, dịch vụ hay thư viện.
- Hạn chế: hồ sơ cũ chạy hết đường cũ nên có thể mất một thời gian mới hết dùng luật cũ; hai phiên bản luật cùng tồn tại làm mã đọc luật phức tạp hơn, và luật của một hồ sơ cũ là phần đóng phiên bản của bản cũ ghép với phần áp dụng ngay của bản mới nhất.
- Trade-off lớn: xem `04_TRADEOFFS_RISKS.md`.

## 6. Kết quả đầu ra mong đợi (Definition of Done)

- Demo được: thực thể có hồ sơ đang mở; đổi luồng, hạn hoặc quyền tự quyết rồi áp dụng; hồ sơ cũ đi hết đường cũ, hồ sơ mới đi đường mới; kế hoạch áp dụng báo số hồ sơ chạy tiếp theo bản cũ.
- Sản phẩm bàn giao: mã backend, migration, Console và Hộp việc theo phiên bản của hồ sơ, bộ kiểm tự động, tài liệu.
- Tiêu chí đo được:
  - Mỗi loại thay đổi trong phạm vi: hồ sơ mở trước khi áp dụng đi hết đường cũ, hồ sơ tạo sau đi đường mới.
  - Quay lui mô hình khi còn hồ sơ của cả hai phiên bản: không hồ sơ nào đổi đường.
  - Áp dụng trong lúc có yêu cầu ghi hồ sơ: mỗi hồ sơ mang đúng phiên bản của luật nó chạy theo.
  - Đổi `booking`, bỏ quy trình, xóa trường hay vai hay đơn vị mà luật cũ còn dùng, xóa thực thể: vẫn bị từ chối kèm lý do khi còn hồ sơ mở.
  - Ràng buộc `status` ở cơ sở dữ liệu nhận trạng thái của mọi phiên bản luật còn dòng nào mang nó (mở hay đã đóng) và thu gọn khi hết.
  - Đổi nhãn, vai của hành động, người xử lý, leo thang hay tự đóng khi còn hồ sơ mở vẫn tới mọi hồ sơ ngay như trước.
  - Phiên bản luật cũ nạp lười và nằm trong bộ nhớ có giới hạn, không phụ thuộc số lần áp dụng.
- Với mỗi tệp mô hình mà phase đụng tới: áp dụng được vào hệ thống rỗng, áp dụng lại cùng tệp không làm gì, và `python3 e2e/api/check_conformance.py <tên mô hình>` đạt.
- Bằng chứng: kết quả các case ở `03_TEST_PLAN.md`.

## 7. Phụ thuộc và thứ tự

- Cần từ phase trước: phase 18 (kịch bản kiểm dùng được để thử luật mới).
- Phase sau cần từ phase này: bậc "đưa bản cập nhật tới nơi đang dùng".

## 8. Câu hỏi mở và quyết định cần chốt

| # | Câu hỏi | Lựa chọn | Hạn chốt | Kết luận |
|---|---|---|---|---|
| Q1 | Hồ sơ nhớ phiên bản bằng gì? | A: cột `process_version` ở bảng của thực thể, bằng số phiên bản mô hình mà luật đóng phiên bản của thực thể đổi lần cuối; bảng `engine.process_version` giữ số đó cho mỗi thực thể. B: ghi số phiên bản mô hình mỗi lần áp dụng | trước khi code | A (đã chốt theo đề xuất C) |
| Q2 | Loại thay đổi nào đóng phiên bản? | A: `CHANGE_FLOW`, `CHANGE_DEADLINE`, `CHANGE_CALENDAR`, `CHANGE_COMPLETION`, `CHANGE_SELF_DECISION`; `CHANGE_BOOKING` và `DROP_PROCESS` vẫn bị từ chối. B: cả hai loại còn lại | trước khi code | A |
| Q3 | Tác vụ nền và số liệu? | A: leo thang và tự đóng đọc bản mới nhất (nhóm áp dụng ngay); chọn hồ sơ mở và trạng thái cuối theo phiên bản luật của từng hồ sơ; thống kê và báo cáo gộp một bảng | trước khi code | A |
| Q4 | Ràng buộc `CHECK (status IN …)`? | A: hợp trạng thái của mọi phiên bản luật còn dòng nào mang nó, kể cả hồ sơ đã đóng, thu gọn khi hết. B: bỏ ràng buộc | trước khi code | A |
| Q5 | Luật cũ nạp thế nào? | A: nạp lười theo (mô hình, phiên bản luật) từ `engine.model_version`, bộ nhớ có giới hạn; hồ sơ đã đóng cũng dùng đường này vì chỉ luật cũ mới cho biết trạng thái của nó đã cuối. B: nạp sẵn mọi phiên bản còn hồ sơ mở | trước khi code | A (sửa so với bản trước: không coi hồ sơ đã đóng là không cần luật cũ) |
| Q6 | API và giao diện? | A: `modelVersion` trên hồ sơ, meta trả luật theo phiên bản còn dùng, nút dựng theo hồ sơ, OpenAPI chỉ bản mới nhất | trước khi code | A |
| Q7 | Bỏ trường, vai hay đơn vị mà bản cũ còn hồ sơ mở dùng? | A: từ chối kèm lý do. B: giữ quyền của vai cũ cho hồ sơ cũ | trước khi code | A |
| Q8 | Nâng cấp bảng đã có thêm cột thế nào? | A: bước chạy trước khi nhận request, dưới `JobLock`: `ADD COLUMN IF NOT EXISTS process_version INTEGER NOT NULL DEFAULT <phiên bản đang chạy>` rồi bỏ `DEFAULT`, và ghi `process_version` cho từng thực thể; bỏ qua mô hình đang bảo trì. B: chờ lần áp dụng kế tiếp | trước khi code | A |
| Q9 | Gộp phiên bản khi luật giống nhau? | A: gộp bằng cách ghi lại hồ sơ. B: không gộp, dùng phiên bản luật nên áp dụng không đổi luật thì không có gì để gộp | trước khi code | B |
| Q10 | Luật của hồ sơ cũ gồm gì? | A: phần đóng phiên bản từ bản cũ, phần áp dụng ngay từ bản mới nhất. B: đóng băng cả luật | trước khi code | A, để sửa nhãn hay vai vẫn tới mọi hồ sơ như hiện nay |

## 9. Tài liệu cần cập nhật khi xong

- [ ] `README.md`, `CHANGELOG.md` (chỉ ghi trạng thái cuối).
- [ ] Swagger (springdoc) và `website/static/openapi.json`.
- [ ] `docs/02_build/MODEL.md`, `docs/04_operate/COMPATIBILITY.md`, `docs/dynamic-core/README.md`.
- [ ] `docs/03_integrate/API.md`, `docs/04_operate/TESTING.md`.
- [ ] Hướng dẫn cú pháp trên Console (`formGuide.ts`) nếu có điểm nói về chặn khi còn hồ sơ mở.
- [ ] `docs/dynamic-core/BACKLOG.md`: xóa hàng #542, thêm việc phát sinh.
