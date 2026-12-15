# Phase 18: Chạy thử bản nháp và kịch bản kiểm đi kèm mô hình

| Mục | Giá trị |
|---|---|
| Trạng thái | Đang làm |
| Mức độ | Quan trọng |
| Nhóm ưu tiên | A |
| Module chính | `dx-engine` / `dx-model` / frontend / deploy |
| Người phụ trách | KhuongSpring |
| Phụ thuộc | Phase 17 (gỡ mô hình) đã xong |

## 1. Tham chiếu

| Nguồn yêu cầu | Nội dung | Mức độ | Phạm vi trong phase này |
|---|---|---|---|
| Issue #543, mục 1 của `docs/dynamic-core/BACKLOG.md` | Chạy thử bản nháp và kịch bản kiểm đi kèm mô hình (Arazzo) | Quan trọng | Toàn bộ |

## 2. Lý do

- Vấn đề đang gặp: người soạn chỉ biết quy trình đúng hay sai sau khi áp dụng và thao tác tay bằng nhiều tài khoản; mô hình không mang theo bài kiểm.
- Vì sao làm ở phase này: bậc "dùng lại được" cần quy trình đi kèm bài kiểm tự động; #541 đã cho đường gỡ sạch một mô hình tạm.

## 3. Tổng quan sửa đổi

Hai phần dùng chung một bộ thực thi: **chạy thử** (dựng bản nháp ở dạng tạm, đóng từng vai, gỡ sạch) và **kịch bản kiểm** viết bằng Arazzo.
Làm theo thứ tự: mô hình tạm và vòng đời, cách ly tác động, API đóng vai và bộ thực thi, bộ chạy Arazzo, kịch bản đi kèm bản nháp và mẫu, tài liệu.
Mô hình tạm có tên riêng, lược đồ riêng, quy trình riêng; không có client, vai hay tài khoản ở Keycloak.
Đóng vai là một lớp bọc quanh người dùng hiện tại, chỉ có hiệu lực với mô hình tạm.
Lịch sử của bản chạy thử ghi sang bảng riêng, không chạm chuỗi hash.

| Module hoặc lớp | Có thay đổi | Ghi chú ngắn |
|---|---|---|
| `dx-model` (định dạng tệp mô hình) | Có | Tiền tố tên `dxtrial_` dành riêng; bộ đọc kịch bản Arazzo |
| `dx-core` (thư viện dùng chung) | Không | |
| `dx-engine` (API chung, quy trình, áp dụng mô hình) | Có | Dựng và gỡ mô hình tạm, cách ly, bộ thực thi, API |
| `dx-monitor` (giám sát) | Không | |
| Frontend (web) | Có | Màn chạy thử ở trang Bản nháp; hướng dẫn cú pháp |
| Data / Migration | Có | `V16` của `db/migration/engine` |
| Infra / Deploy / CI | Có | Lệnh `dxos model test` |
| Docs | Có | MODEL, API, OPERATIONS, TESTING, OpenAPI, CHANGELOG |

## 4. Phạm vi

- Trong phạm vi: chạy thử tương tác từ bản nháp; chạy kịch bản Arazzo trên bản nháp và trước khi áp dụng; kịch bản đi kèm bản nháp và vài mẫu; `dxos model test`; Console.
- Ngoài phạm vi: chạy kịch bản trên mô hình đang chạy thật; gọi dịch vụ ngoài trong kịch bản; thư viện hay dịch vụ chạy Arazzo bên ngoài; phần Arazzo ngoài tập con.
- Giả định: chỉ `ADMIN` chạy thử, vì mô hình tạm dựng lược đồ thật; người soạn không cần tài khoản cho từng vai.
- Ranh giới lõi và mô hình: tệp mô hình không đổi cú pháp ngoài việc cấm tiền tố `dxtrial_` cho tên; kịch bản nằm ở tệp riêng; mã lõi không chứa tên thực thể, vai hay luồng của lĩnh vực nào.

## 5. Ưu điểm và hạn chế

- Ưu điểm: biết quy trình đúng trước khi áp dụng; mô hình mang theo bài kiểm đọc được bằng chuẩn mở; không thêm thư viện hay dịch vụ.
- Hạn chế: bộ chạy chỉ hỗ trợ tập con Arazzo; bản chạy thử không thấy được lỗi do Keycloak, webhook hay dịch vụ ngoài.
- Trade-off lớn: xem `04_TRADEOFFS_RISKS.md`.

## 6. Kết quả đầu ra mong đợi (Definition of Done)

- Demo được: `ADMIN` mở một bản nháp ở Console, bấm Chạy thử, đóng vai người nộp tạo hồ sơ rồi vai người duyệt bấm Duyệt, thấy trạng thái đổi; đóng bản chạy thử thì không còn gì.
- Sản phẩm bàn giao: mã backend, migration, màn Console, lệnh `dxos model test`, kịch bản cho các mẫu, tài liệu, OpenAPI.
- Tiêu chí đo được:
  - Sau khi kết thúc: không còn lược đồ, quy trình, tệp, dòng lịch sử, dòng đếm mã hay dòng ở `trial_run` của bản chạy thử.
  - `GET /api/v1/history/verify` đạt trước và sau; không có webhook, dòng outbox hay dòng audit nào sinh từ bản chạy thử.
  - Bản chạy thử không xuất hiện ở danh sách mô hình, hộp việc, báo cáo, danh mục dữ liệu và tác vụ nền.
  - Đóng vai một vai của mô hình thật bằng cách gọi đường chạy thử thì bị từ chối.
  - Tệp kịch bản của các mẫu đạt trên bản nháp; sửa sai quy trình thì trượt đúng bước.
  - Phần Arazzo ngoài tập con bị từ chối kèm thông báo nêu vị trí.
- Với mỗi tệp mô hình mà phase đụng tới: áp dụng được vào hệ thống rỗng, áp dụng lại cùng tệp không làm gì, và `python3 e2e/api/check_conformance.py <tên mô hình>` đạt.
- Bằng chứng: kết quả các case ở `03_TEST_PLAN.md`.

## 7. Phụ thuộc và thứ tự

- Cần từ phase trước: phase 17.
- Phase sau cần từ phase này: bậc "dùng lại" (mô hình mang bài kiểm khi chép sang nơi khác).

## 8. Câu hỏi mở và quyết định cần chốt

| # | Câu hỏi | Lựa chọn | Hạn chốt | Kết luận |
|---|---|---|---|---|
| Q1 | Bản chạy thử sống thế nào? | A: phiên tương tác có hạn dùng, kịch bản chạy trên cùng bộ thực thi (đề xuất). B: chỉ chạy kịch bản một lần rồi gỡ | trước khi code | A |
| Q2 | Kịch bản lưu ở đâu? | A: tệp riêng `<tên>.arazzo.yaml` cạnh tệp mô hình, và cột `scenario` của bản nháp (đề xuất). B: nhúng trong tệp mô hình | trước khi code | A |
| Q3 | Kịch bản có chặn việc áp dụng không? | A: tùy chọn, `--scenario` ở `dxos apply` và ô chọn ở Console (đề xuất). B: bắt buộc khi có kịch bản | trước khi code | A |
| Q4 | Tách bản chạy thử khỏi lịch sử thế nào? | A: bảng `trial_event` riêng, `EventLog` rẽ theo tên mô hình tạm (đề xuất). B: chạy cả bản thử trong một giao dịch rồi hoàn tác | trước khi code | A |
| Q5 | Ai chạy thử? | A: chỉ `ADMIN` (đề xuất). B: cả người soạn không có `ADMIN` | trước khi code | A |

## 9. Tài liệu cần cập nhật khi xong

- [ ] `README.md`, `CHANGELOG.md` (chỉ ghi trạng thái cuối).
- [ ] Swagger (springdoc) và `website/static/openapi.json`.
- [ ] `ARCHITECTURE.md` (mục về áp dụng mô hình) và `docs/02_build/MODEL.md` (kịch bản kiểm, tập con Arazzo).
- [ ] `docs/03_integrate/API.md`, `docs/04_operate/OPERATIONS.md`, `docs/04_operate/TESTING.md`.
- [ ] Hướng dẫn cú pháp trên Console (`formGuide.ts`).
- [ ] `docs/dynamic-core/BACKLOG.md`: xóa hàng #543, thêm việc phát sinh.
