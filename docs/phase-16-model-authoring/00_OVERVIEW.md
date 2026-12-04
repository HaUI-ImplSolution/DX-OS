# Phase 16: Soạn mô hình không cần viết YAML

| Mục | Giá trị |
|---|---|
| Trạng thái | Đang làm |
| Mức độ | Quan trọng |
| Nhóm ưu tiên | A |
| Module chính | `dx-core`, `dx-engine`, dịch vụ mới `authoring/`, frontend, deploy |
| Người phụ trách | KhuongSpring, một session Claude |
| Phụ thuộc | không |

## 1. Tham chiếu

| Nguồn yêu cầu | Nội dung | Mức độ | Phạm vi trong phase này |
|---|---|---|---|
| Quyết định D1 đến D15 ở [`01_PLAN.md`](./01_PLAN.md) | Soạn mô hình theo hai hướng: mô tả bằng lời trong Console và MCP vào Agent của người dùng | Quan trọng | Toàn bộ |
| `docs/dynamic-core/README.md`, mục "Trợ lý AI có người xác nhận" | AI đề xuất, người xác nhận | Quan trọng | Mở sang việc soạn mô hình |
| `docs/dynamic-core/BACKLOG.md`, mục 4, dòng "Phạm vi AI" | Phạm vi AI hiện chỉ có trợ lý đề xuất giá trị một trường | Theo dõi | Viết lại khi đóng phase |

## 2. Lý do

- Người dùng phần mềm thường không muốn viết YAML, và người không viết được thì cũng khó đọc YAML để kiểm.
- Đây là bước đầu của hướng "ai cũng viết được" khi phát triển DX-OS thành sản phẩm; phần dùng lại quy trình và Agent vận hành hồ sơ dựng tiếp trên nền này.

## 3. Tổng quan sửa đổi

Lõi giới hạn quyền cho dịch vụ soạn và giữ bản nháp mô hình.
Dịch vụ `authoring/` mở cửa MCP cho Agent và chạy vòng soạn bằng LLM.
Console có màn xem lại bản nháp, ô hội thoại và trang kết nối Agent.
Hướng MCP chạy trọn trước vì không cần khóa LLM; ô hội thoại và AI review đi sau.

| Module hoặc lớp | Có thay đổi | Ghi chú ngắn |
|---|---|---|
| `dx-model` (định dạng tệp mô hình) | Không | |
| `dx-core` (thư viện dùng chung) | Có | Giới hạn API theo client của token |
| `dx-engine` (API chung, quy trình, áp dụng mô hình) | Có | Bản nháp, dữ liệu cho màn xem lại, phiên của Agent |
| `dx-monitor` (giám sát) | Không | |
| Frontend (web) | Có | Bản nháp, xem lại, hội thoại, kết nối Agent |
| Data / Migration | Có | Bảng bản nháp |
| Infra / Deploy / CI | Có | Dịch vụ mới, client Keycloak, route APISIX, workflow của dịch vụ mới |
| Docs | Có | |

## 4. Phạm vi

- Trong phạm vi:
  - Tạo mô hình mới và sửa mô hình đang chạy, nhập bằng chữ.
  - Hai hướng soạn cùng lưu bản nháp; người dùng xem lại rồi tự áp dụng.
  - Màn xem lại: tóm tắt bằng lời, phần thay đổi, sơ đồ, ma trận quyền, kế hoạch, cảnh báo của AI review.
  - MCP chỉ có công cụ soạn.
  - Đăng nhập và thu hồi Agent.
- Ngoài phạm vi (đợt sau):
  - Chạy thử bản nháp trước khi áp dụng.
  - Nhập bằng giọng nói.
  - Agent đọc và vận hành hồ sơ.
  - Gói kỹ năng, kho dùng lại, cập nhật phiên bản, hồ sơ đang mở chạy theo bản cũ.
  - claude.ai trên web và các Agent khác ngoài Claude Code.
  - Quản trị viên dự án soạn mô hình; đợt này chỉ `ADMIN`.
- Giấy phép: mọi thứ thêm vào đạt cam kết ở mục "Giấy phép và chuẩn mở" của [`01_PLAN.md`](./01_PLAN.md).
- Giả định: bản cài chạy bằng Compose trên một máy; người soạn có vai `ADMIN`.
- Ranh giới lõi và mô hình: định dạng tệp mô hình giữ nguyên; lõi không gọi LLM và chạy đủ khi tắt `authoring`; `dx-core` không phụ thuộc `dx-engine`.

## 5. Ưu điểm và hạn chế

- Ưu điểm: người dùng không phải viết YAML; Agent bị chặn quyền áp dụng ngay ở lõi; không thêm đường ghi dữ liệu mới.
- Hạn chế: chưa chạy thử được bản nháp; chất lượng bản nháp tùy mô hình được cắm; ai đưa terminal hoặc mật khẩu quản trị cho Agent thì Agent đi vòng được ranh giới.
- Trade-off lớn: xem [`04_TRADEOFFS_RISKS.md`](./04_TRADEOFFS_RISKS.md).

## 6. Kết quả đầu ra mong đợi (Definition of Done)

- Demo được:
  - Trong Claude Code, quản trị viên kết nối bản cài, mô tả một quy trình duyệt chi, nhận bản nháp; mở Console, xem lại, áp dụng; tạo được hồ sơ.
  - Trong Console, quản trị viên yêu cầu thêm một bước duyệt vào mô hình đang chạy, thấy phần thay đổi và cảnh báo, rồi áp dụng.
- Sản phẩm bàn giao: mã, dịch vụ `authoring/` kèm image và SBOM, tài liệu cài và kết nối Agent.
- Tiêu chí đo được:
  - Token đi từ dịch vụ soạn gọi `apply`, `rollback`, API dữ liệu hay API người dùng đều nhận 403.
  - Token của Agent gọi thẳng lõi nhận 401.
  - Bản nháp soạn trên phiên bản cũ của mô hình bị từ chối khi áp dụng.
  - Tắt `authoring` thì `dxos apply`, Console và API dữ liệu chạy như trước.
  - Không cấu hình LLM thì MCP vẫn soạn được và Console không hiện ô hội thoại.
  - Thu hồi một Agent thì Agent đó không lấy được token mới.
  - Mọi thành phần thêm vào, kể cả thư viện kéo theo, có giấy phép được OSI công nhận, và phase không thêm dòng nào vào `dependency-exceptions.json`.
  - Cả hai hướng soạn chạy trọn được mà không cần phần mềm hay dịch vụ đóng.
- Mô hình soạn ra áp dụng được vào hệ thống rỗng, áp dụng lại cùng tệp không làm gì, và `python3 e2e/api/check_conformance.py <tên mô hình>` đạt mà không sửa mã lõi.
- Bằng chứng: kết quả các case ở [`03_TEST_PLAN.md`](./03_TEST_PLAN.md).

## 7. Phụ thuộc và thứ tự

- Cần từ phase trước: không.
- Phase sau cần từ phase này: nền MCP và đăng nhập Agent cho việc vận hành hồ sơ; bản nháp và màn xem lại cho việc cài và cập nhật kỹ năng.

## 8. Ảnh hưởng đến thi

- Phase phục vụ phát triển sản phẩm, không phục vụ buổi thi.
- Nhánh của phase chưa merge vào `main` trước khi đợt chấm kho mã kết thúc ngày 09/12/2026.

## 9. Câu hỏi mở và quyết định cần chốt

| # | Câu hỏi | Lựa chọn và khuyến nghị | Cần trước | Kết luận |
|---|---|---|---|---|
| Q1 | LLM thử đầu tiên cho ô hội thoại và AI review | Dịch vụ OpenAI-compatible đã có khóa / mô hình mở tự chạy; dù chọn gì vẫn phải đạt một lần với bộ mở theo D15 | WP16-07 | Dịch vụ OpenAI-compatible đã có khóa (Gemini) dùng khi phát triển, không thuộc sản phẩm; bộ mở tự chạy ở #489 |
| Q2 | CI cho nhánh phase | Thêm bộ lọc nhánh / không | WP16-01 | Không thêm; kiểm khi nhánh phase có pull request vào `Khuong/main` |
| Q3 | Viết test | | WP16-02 | Được viết test |
| Q4 | Bộ đề mẫu đo chất lượng soạn | | WP16-07 | Có |
| Q5 | Phiên Agent không dùng thì hết hạn | | WP16-06 | 7 ngày, đổi được bằng cấu hình |
| Q6 | Tên nhánh chung của phase | | WP16-01 | `phase/16-model-authoring` |

## 10. Tài liệu cần cập nhật khi xong

- [x] `README.md`, `README_EN.md`, `CHANGELOG.md` (chỉ ghi trạng thái cuối).
- [x] Swagger (springdoc) và `docs/API.md`.
- [x] `ARCHITECTURE.md` (dịch vụ mới, sơ đồ), `docs/OPERATIONS.md` (cấu hình, kết nối Agent), `docs/MODEL.md` nếu mục cách soạn đổi.
- [x] `DEPENDENCIES.txt`, `docs/DEPENDENCY_INVENTORY.md`, `docs/IMAGE_PACKAGES.md`, `NOTICE`, `sbom/`, `website/docs/dependencies.md`, `deploy/.env.example`.
- [x] `docs/dynamic-core/BACKLOG.md`: viết lại dòng "Phạm vi AI", thêm việc phát sinh.
- [x] `docs/dynamic-core/README.md`: cần user cho phép trước khi sửa.
- [x] Đồng bộ bản tiếng Anh và đóng dấu `docs/translations.json`.
