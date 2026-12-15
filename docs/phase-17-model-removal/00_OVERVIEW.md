# Phase 17: Ngừng dùng và gỡ một mô hình đã áp dụng

| Mục | Giá trị |
|---|---|
| Trạng thái | Đang làm |
| Mức độ | Quan trọng |
| Nhóm ưu tiên | A |
| Module chính | `dx-engine` / frontend / deploy |
| Người phụ trách | KhuongSpring |
| Phụ thuộc | không; #543 (chạy thử bản nháp) dùng đường gỡ của phase này |

## 1. Tham chiếu

| Nguồn yêu cầu | Nội dung | Mức độ | Phạm vi trong phase này |
|---|---|---|---|
| Issue #541, mục 1 của `docs/dynamic-core/BACKLOG.md` | Ngừng dùng và gỡ một mô hình đã áp dụng | Quan trọng | Toàn bộ |

## 2. Lý do

- Vấn đề đang gặp: mô hình đã áp dụng thành công thì không gỡ hay ngừng dùng được; muốn dọn phải `dxos uninstall --purge` rồi cài lại cả bản cài.
- Vì sao làm ở phase này: bậc "ai cũng viết được" cần cài vào được thì gỡ ra được; #543 dựng bản chạy thử dưới tên tạm rồi gỡ bằng đường này.

## 3. Tổng quan sửa đổi

Hai mức, chỉ `ADMIN`: **ngừng** (mô hình chỉ còn đọc, mở lại được) và **gỡ hẳn** (xóa dữ liệu nghiệp vụ, giữ lịch sử).
Làm theo thứ tự: trạng thái ngừng và chặn ghi, gỡ hẳn ở backend, Console và `dxos`, tài liệu.
Gỡ hẳn dùng lại các bước gỡ của `ApplyService.removeUnfinished`, thêm dọn tệp, ứng dụng ngoài, bản nháp và liên kết dự án.
Hồ sơ, mã tự đánh số và số phiên bản của mô hình tạo lại cùng tên đếm tiếp sau số cũ.

| Module hoặc lớp | Có thay đổi | Ghi chú ngắn |
|---|---|---|
| `dx-model` (định dạng tệp mô hình) | Không | |
| `dx-core` (thư viện dùng chung) | Không | |
| `dx-engine` (API chung, quy trình, áp dụng mô hình) | Có | Registry, áp dụng, chặn ghi, API mới |
| `dx-monitor` (giám sát) | Không | |
| Frontend (web) | Có | Tab Mô hình của Console; web nghiệp vụ ẩn nút ghi của mô hình ngừng |
| Data / Migration | Có | `V15` của `db/migration/engine` |
| Infra / Deploy / CI | Có | Lệnh `dxos` |
| Docs | Có | MODEL, API, OPERATIONS, OpenAPI, CHANGELOG |

## 4. Phạm vi

- Trong phạm vi: ngừng, mở lại, gỡ hẳn; xem trước và xác nhận; làm tiếp một lần gỡ dở; ghi audit và gửi webhook; Console; `dxos`.
- Ngoài phạm vi: gỡ riêng một thực thể (đã có qua đổi mô hình); xóa lịch sử (chuỗi hash không cho); phục hồi mô hình đã gỡ (khôi phục từ bản sao lưu); mô hình tạm của #543.
- Giả định: chỉ `ADMIN` gỡ; người gỡ tự xuất hồ sơ cần giữ (`dxos archive`) trước khi gỡ hẳn.
- Ranh giới lõi và mô hình: không đổi định dạng tệp mô hình; mã lõi không nhắc tên thực thể, vai hay luồng của lĩnh vực nào.

## 5. Ưu điểm và hạn chế

- Ưu điểm: dọn mô hình viết thử không cần cài lại; không thêm dịch vụ hay thư viện; hạ tầng gỡ đã có và đã chạy.
- Hạn chế: gỡ hẳn không hoàn tác được ngoài khôi phục từ bản sao lưu; hồ sơ mở chặn việc gỡ.
- Trade-off lớn: xem `04_TRADEOFFS_RISKS.md`.

## 6. Kết quả đầu ra mong đợi (Definition of Done)

- Demo được: `ADMIN` ngừng một mô hình, người dùng vẫn đọc được nhưng không ghi được; mở lại; gỡ hẳn sau khi xem số liệu và gõ tên mô hình; áp dụng lại cùng tên thì bảng, vai và client mới, hồ sơ đầu tiên có số sau số cũ.
- Sản phẩm bàn giao: mã backend, migration, màn hình Console, lệnh `dxos`, tài liệu, OpenAPI.
- Tiêu chí đo được:
  - Mô hình ngừng: ghi hồ sơ, hành động, tải tệp lên đều bị 409 `MODEL_RETIRED`, đọc vẫn 200.
  - Mô hình còn hồ sơ mở: gỡ hẳn bị 409 kèm số hồ sơ theo thực thể.
  - Sau gỡ hẳn: không còn schema, client, BPMN, ứng dụng ngoài, bản nháp mở, tệp đính kèm (đối tượng xóa sau thời gian trễ).
  - Chuỗi hash lịch sử vẫn đạt; hồ sơ và mã của mô hình tạo lại không trùng số cũ.
  - Lần gỡ dở dang làm tiếp được bằng `resume`.
- Với mô hình mẫu trong `models/`: áp dụng được vào hệ thống rỗng, áp dụng lại cùng tệp không làm gì, `python3 e2e/api/check_conformance.py <tên mô hình>` đạt.
- Bằng chứng: kết quả các case ở `03_TEST_PLAN.md`.

## 7. Phụ thuộc và thứ tự

- Cần từ phase trước: không.
- Phase sau cần từ phase này: #543 (bản chạy thử dựng và gỡ bằng đường này).

## 8. Câu hỏi mở và quyết định cần chốt

| # | Câu hỏi | Lựa chọn | Hạn chốt | Kết luận |
|---|---|---|---|---|
| Q1 | Gỡ hẳn từ trạng thái nào? | A: từ hoạt động hoặc ngừng, xem trước và gõ tên mô hình để xác nhận (đề xuất). B: bắt buộc ngừng trước | trước khi code | A |
| Q2 | Mô hình ngừng có nhận phiên bản mới không? | A: không, phải mở lại trước (đề xuất). B: áp dụng phiên bản mới thì tự mở lại | trước khi code | A |
| Q3 | Còn hồ sơ mở thì gỡ hẳn thế nào? | A: từ chối, kèm số hồ sơ theo thực thể (đề xuất). B: cho gỡ với `accept=LOSS` | trước khi code | A |
| Q4 | Ứng dụng ngoài (client máy) gắn với mô hình? | A: xóa cùng mô hình (đề xuất). B: để lại, báo trong kế hoạch | trước khi code | A |
| Q5 | Việc quét hạn, leo thang, tự đóng với mô hình ngừng? | A: bỏ qua mô hình ngừng, không sinh dòng lịch sử mới (đề xuất). B: vẫn chạy | trước khi code | A |

## 9. Tài liệu cần cập nhật khi xong

- [ ] `README.md`, `CHANGELOG.md` (chỉ ghi trạng thái cuối).
- [ ] Swagger (springdoc) và `website/static/openapi.json`.
- [ ] `docs/02_build/MODEL.md`, `docs/03_integrate/API.md`, `docs/04_operate/OPERATIONS.md`.
- [ ] `docs/04_operate/TESTING.md` nếu thêm kiểm tay.
- [ ] `docs/dynamic-core/BACKLOG.md`: xóa dòng #541 và ghi việc phát sinh.
