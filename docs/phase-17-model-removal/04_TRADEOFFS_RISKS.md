# Trade-off và rủi ro: Phase 17

Gỡ hẳn xóa dữ liệu không đảo ngược được, nên giữ file này.

## 1. Trade-off

| # | Quyết định | Phương án | Chọn | Được | Mất | Chi phí đảo ngược |
|---|---|---|---|---|---|---|
| TO1 | Số hồ sơ sau khi tạo lại cùng tên | A: bắt đầu từ 1. B: đếm tiếp sau số cũ | B | Hồ sơ mới không dính lịch sử của hồ sơ cũ cùng khóa `(model, entity, record_id)` | Phải lưu `next_ids` và đặt lại dãy khi dựng lại | Thấp |
| TO2 | Phiên bản cũ của mô hình đã gỡ | A: xóa. B: dời sang bảng lưu trữ | B | Còn dấu vết ai áp dụng gì; số phiên bản đếm tiếp | Thêm một bảng | Thấp |
| TO3 | Gỡ khi còn hồ sơ mở | A: từ chối. B: cho gỡ kèm `accept=LOSS` | A (Q3) | Không mất hồ sơ đang xử lý ngoài ý muốn | Phải xử lý hết hồ sơ trước | Thấp |
| TO4 | Làm tiếp một lần gỡ dở | A: `resume` chạy lại bước gỡ. B: dùng đường `resume` của áp dụng | A | Không dựng lại mô hình đang gỡ | Thêm cột `apply_run.kind` | Thấp |
| TO5 | Chặn ghi của mô hình ngừng | A: một hàm `requireWritable` gọi ở từng đường ghi. B: bộ lọc theo đường dẫn | A | Chính xác theo từng thao tác | Phải liệt kê đủ đường ghi | Thấp |

Kết luận: Q1 đến Q5 ở `00_OVERVIEW.md` chốt phương án A.

## 2. Rủi ro

| # | Rủi ro | Xác suất | Ảnh hưởng | Giảm thiểu | Dấu hiệu sớm | Dự phòng |
|---|---|---|---|---|---|---|
| R1 | Sót một đường ghi, mô hình ngừng vẫn ghi được | Vừa | Vừa | Liệt kê đường ghi bằng cách đọc mọi `@PostMapping`, `@PutMapping`, `@DeleteMapping` của `dx-engine`; case T17-02 chạy từng đường | Một case của T17-02 trả 200 | Thêm `requireWritable` ở đường bị sót |
| R2 | `resume` của lần gỡ dựng lại mô hình đã gỡ | Thấp | Cao | Cột `kind`; T17-13 kiểm | Sau `resume` có lại schema | Sửa `resume` rồi gỡ lại |
| R3 | Dãy `id` không đặt lại, hồ sơ mới trùng khóa với lịch sử cũ | Thấp | Cao | Lưu `next_ids` ở bước đầu; T17-12 kiểm | `id` đầu tiên là 1 | Đặt lại dãy bằng `setval` rồi sửa mã |
| R4 | Bước gỡ lỗi khi đã dở một nửa, ví dụ Keycloak không trả lời | Vừa | Vừa | Mọi bước chạy lặp được; mô hình được giữ; `resume` | Lần gỡ ở trạng thái `failed` | `resume` khi Keycloak chạy lại |
| R5 | Gỡ nhầm mô hình đang dùng | Thấp | Cao | Xem trước, gõ tên mô hình, chặn khi còn hồ sơ mở, nhắc `dxos archive` | | Khôi phục từ bản sao lưu |
| R6 | Tệp đính kèm vẫn nằm trong kho sau gỡ | Thấp | Thấp | Xóa qua `outbox` như mọi lần xóa tệp, sau `DXOS_FILE_DELETE_DELAY` | Đối tượng còn sau thời gian trễ | Hàng đợi tự thử lại; xem Outbox ở Console |

## 3. Nợ kỹ thuật chấp nhận

- Không chuyển hồ sơ đang mở sang mô hình khác; việc đổi luật khi còn hồ sơ mở thuộc #542.
- Không có lệnh phục hồi một mô hình đã gỡ; khôi phục dùng bản sao lưu (`docs/04_operate/OPERATIONS.md`).

## 4. Điều kiện dừng và rollback

- Dừng và xem lại plan khi: T17-11 báo chuỗi hash hỏng, hoặc T17-12 cho thấy trùng số hồ sơ.
- Rollback: bỏ bản phát hành; bảng và cột mới không ảnh hưởng bản cũ; mô hình đã gỡ hẳn khôi phục từ bản sao lưu.

## 5. Tác động ngoài phase

- Lên các phase sau: #543 dựng bản chạy thử dưới tên tạm rồi gỡ bằng `remove`, nên `remove` phải gỡ sạch và chạy được tự động.
- Lên lõi và các mô hình khác: không; nhóm đơn vị dùng chung và các mô hình khác không bị động tới.
- Lên demo, tài liệu nộp bài, thời hạn: không.
