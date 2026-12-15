# Trade-off và rủi ro: Phase 19

## 1. Trade-off

| # | Quyết định | Phương án | Chọn | Được | Mất | Chi phí đảo ngược |
|---|---|---|---|---|---|---|
| TO1 | Cách nhớ luật của hồ sơ | A: cột `process_version`, bằng phiên bản mô hình mà luật của thực thể đổi lần cuối, kèm bảng `engine.process_version`. B: ghi số phiên bản mô hình mỗi lần áp dụng | A | Áp dụng không đổi luật thì không ghi lại hồ sơ nào; ít phiên bản cần nạp | Thêm một bảng và một bước nâng cấp | Cao |
| TO2 | Phạm vi đóng phiên bản | A: luật quy trình, trừ `booking` và bỏ quy trình. B: cả hai loại còn lại | A | Chồng lịch không tính trộn hai luật; hồ sơ không mất đường đi | Hai loại thay đổi đó vẫn phải đợi hết hồ sơ mở | Thấp |
| TO3 | Phần áp dụng ngay | A: nhãn, vai và `require` của hành động, người xử lý, leo thang, tự đóng đọc bản mới nhất. B: đóng băng cả luật | A | Sửa nhãn hay vai vẫn tới mọi hồ sơ như hiện nay | Luật của hồ sơ cũ là phần ghép của hai bản | Vừa |
| TO4 | Vai và trường luật cũ còn dùng | A: từ chối kèm lý do. B: giữ quyền cũ cho hồ sơ cũ | A | `access` vẫn một bản, đơn giản | Quản trị viên phải đợi hết hồ sơ mở mới bỏ được | Thấp |
| TO5 | Nạp luật cũ | A: nạp lười, bộ nhớ có giới hạn. B: nạp sẵn mọi phiên bản còn hồ sơ mở | A | Đúng với cả hồ sơ đã đóng; không phụ thuộc việc đoán hồ sơ nào còn mở | Lần đầu dùng một phiên bản cũ phải đọc và phân tích tệp | Thấp |

Kết luận: chấp nhận A ở cả bốn mục theo quyết định đã chốt.

## 2. Rủi ro

| # | Rủi ro | Xác suất | Ảnh hưởng | Giảm thiểu | Dấu hiệu sớm | Dự phòng |
|---|---|---|---|---|---|---|
| R1 | Tạo hồ sơ trong lúc áp dụng gắn sai phiên bản | Thấp | Cao | Yêu cầu ghi giữ khóa đọc đến hết giao dịch và áp dụng đợi khóa ghi, nên phiên bản đọc lúc tạo là phiên bản lúc ghi; case T19-10 | Hồ sơ có trạng thái ngoài luật của phiên bản nó mang | Chặn ghi khi áp dụng như đang làm |
| R2 | Ràng buộc `status` đổi ở bảng lớn làm khóa bảng lâu | Thấp | Vừa | Đổi ràng buộc theo cách hiện có của `DdlGenerator`; đo trên dữ liệu lớn | Bước áp dụng chậm bất thường | Tách đổi ràng buộc ra bước riêng |
| R3 | Sót một điểm đọc `entity.process()` theo hồ sơ | Vừa | Cao | Phân loại hết điểm gọi, ghi vào PR; kiểm cho từng nhóm | Hồ sơ cũ bị từ chối hành động của luật cũ | Thêm kiểm vào nhóm bị sót |
| R4 | Bản cũ không đọc lại được do tệp lưu không qua kiểm của bản mới | Thấp | Vừa | Dùng `parseStored` chịu được như `ModelRegistry.reload` | Cảnh báo `tolerated` trong log | Từ chối áp dụng cho đến khi bản cũ nạp được |
| R6 | Bước nâng cấp thêm cột chạy sau khi request đầu đến | Thấp | Cao | Chạy trước khi nhận request, không ở `ApplicationReadyEvent` | Lỗi thiếu cột ở yêu cầu tạo hồ sơ sau khởi động | Chạy lại bước, nó chạy lại được |
| R5 | Máy khách đọc `openRecords` như lý do từ chối | Thấp | Thấp | Ghi ở `COMPATIBILITY.md` và CHANGELOG | Báo lỗi từ CLI cũ | Cập nhật CLI cùng bản |

## 3. Nợ kỹ thuật chấp nhận

- Chưa chuyển hồ sơ đang mở sang bản mới; API chuyển instance của Flowable dành cho đợt sau nếu cần.
- `booking` và bỏ quy trình khi còn hồ sơ mở vẫn bị từ chối.

## 4. Điều kiện dừng và rollback

- Dừng và xem lại plan khi: một hồ sơ đổi đường giữa chừng sau khi áp dụng, hoặc chuỗi lịch sử không còn đạt.
- Rollback: bỏ mã mới; cột `process_version` và bảng `engine.process_version` còn lại vô hại. Chỉ an toàn khi chưa có hồ sơ nào ở phiên bản luật khác bản hiện tại.

## 5. Tác động ngoài phase

- Lên các phase sau: bậc "đưa bản cập nhật tới nơi đang dùng" dựa vào việc này.
- Lên lõi và các mô hình khác: mô hình không đổi luật cho kết quả như trước; thêm một cột ở bảng của thực thể có quy trình và một bảng ở `engine`.
- Lên demo, tài liệu nộp bài, thời hạn: có thể demo đổi quy trình khi đang chạy.
