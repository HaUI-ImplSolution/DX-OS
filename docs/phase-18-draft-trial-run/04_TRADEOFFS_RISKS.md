# Trade-off và rủi ro: Phase 18

## 1. Trade-off

| # | Quyết định | Phương án | Chọn | Được | Mất | Chi phí đảo ngược |
|---|---|---|---|---|---|---|
| TO1 | Tách bản chạy thử khỏi lịch sử | A: bảng `trial_event` riêng, `EventLog` rẽ theo tên mô hình tạm. B: chạy cả bản thử trong một giao dịch rồi hoàn tác | A | Không dính chuỗi hash và dãy số; chạy được cả khi có giao dịch riêng của `DataService` | Thêm một nhánh ở `EventLog` | Vừa |
| TO2 | Bộ chạy Arazzo | A: tự viết tập con trong backend. B: Redocly CLI hoặc Itarazzo | A | Không thêm thư viện; kiểm được giấy phép; chạy trong mô hình tạm | Phải viết và tài liệu hóa tập con | Vừa |
| TO3 | Gọi thao tác của mô hình tạm | A: gọi thẳng `DataService` theo `operationId`. B: gọi vòng lại HTTP với token thật | A | Không cần Keycloak, đóng vai được | Phải giữ bảng ánh xạ `operationId` khớp OpenAPI | Thấp |
| TO4 | Nơi lưu kịch bản | A: tệp riêng và cột của bản nháp. B: nhúng trong tệp mô hình | A | Tệp kịch bản hợp lệ theo Arazzo, mô hình không đổi cú pháp | Hai tệp cần đi cùng nhau | Thấp |

Kết luận: chấp nhận A ở cả bốn mục khi người dùng chốt Q1 đến Q5.

## 2. Rủi ro

| # | Rủi ro | Xác suất | Ảnh hưởng | Giảm thiểu | Dấu hiệu sớm | Dự phòng |
|---|---|---|---|---|---|---|
| R1 | Backend chết giữa lúc dựng, để lại lược đồ hoặc quy trình mồ côi | Vừa | Thấp | Ghi `trial_run` trước khi dựng; dọn mọi dòng còn lại lúc khởi động và theo hạn dùng | Lược đồ `m_dxtrial_*` còn khi không có dòng `trial_run` | Lệnh dọn tay theo tiền tố |
| R2 | Một đường ghi hay gửi bị sót, bản chạy thử vẫn tác động thật | Vừa | Cao | Rà mọi chỗ dùng `registry.find` và `require`; case T18-05 đến T18-08 đếm dòng trước và sau | `record_event` hoặc outbox tăng sau một lần chạy thử | Chặn từ gốc: `EventLog` và `publisher` kiểm tên mô hình tạm |
| R3 | Bảng ánh xạ `operationId` lệch khỏi OpenAPI | Vừa | Vừa | Một nơi chung cho tên; kiểm tĩnh kịch bản theo OpenAPI của bản nháp | Kịch bản báo `operationId` không có dù API có | Test so khớp hai danh sách |
| R4 | Bản chạy thử chiếm tài nguyên (lược đồ, quy trình, bộ nhớ) | Thấp | Vừa | Giới hạn số bản đồng thời và hạn dùng | Số `trial_run` đang mở tăng | Hạ giới hạn; gỡ tay |
| R5 | Đặc tả Arazzo đổi (1.1.0) làm tập con lệch | Thấp | Thấp | Chỉ nhận `arazzo: 1.0.x`; phiên bản khác bị từ chối rõ ràng | Kịch bản 1.1.0 xuất hiện | Thêm phiên bản sau, qua issue riêng |
| R6 | Bản chạy thử không thấy lỗi của Keycloak, webhook hay dịch vụ ngoài | Cao | Thấp | Ghi rõ giới hạn ở tài liệu | Mô hình qua thử nhưng lỗi lúc áp dụng | Áp dụng ở môi trường thử trước |

## 3. Nợ kỹ thuật chấp nhận

- Chỉ tập con Arazzo; điều kiện `jsonpath`, `regex`, `xpath`, bước gọi workflow khác và nguồn `asyncapi` chưa hỗ trợ; thêm khi có nhu cầu thật.
- Chạy thử chỉ cho `ADMIN`; mở cho người soạn không có `ADMIN` cần cách dựng không đụng lược đồ thật.

## 4. Điều kiện dừng và rollback

- Dừng và xem lại plan khi: một bản chạy thử làm đổi `record_event`, outbox hoặc chuỗi hash; hoặc gỡ không sạch được lược đồ hay quy trình.
- Rollback: bỏ `V16` và mã mới; không mất dữ liệu nghiệp vụ vì bản chạy thử không ghi vào chỗ khác.

## 5. Tác động ngoài phase

- Lên các phase sau: mô hình mang kịch bản đi cùng khi chép sang nơi khác.
- Lên lõi và các mô hình khác: `EventLog` và `ModelRegistry` có thêm một nhánh cho mô hình tạm; mô hình thật không đổi hành vi.
- Lên demo, tài liệu nộp bài, thời hạn: không.
