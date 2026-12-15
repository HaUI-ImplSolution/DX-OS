# Kế hoạch kiểm thử: Phase 19

Kiểm tra phase đã đạt tiêu chuẩn và chạy đúng kỳ vọng chưa.
Quy ước dự án: kiểm cục bộ các lớp test đã đổi; kiểm đầy đủ và e2e do CI chạy.

## 1. Chiến lược

- Mức kiểm thử áp dụng: integration (`ApplyIntegrationTest`, `WorkflowIntegrationTest`), unit cho lớp tra cứu và hàm chọn luật ở frontend, E2E trên stack chính, thủ công theo `TESTING.md`.
- Môi trường: stack chính (compose project `deploy`), mô hình mẫu có quy trình có hạn, lịch và quyền tự quyết.
- Chạy lại với từng tệp mô hình mà phase đụng tới.
- Dữ liệu và tài khoản test: tài khoản theo vai của mô hình mẫu; hồ sơ mở ở ít nhất hai trạng thái.

## 2. Test case

| ID | WP | Loại | Mô tả và bước | Kết quả mong đợi | Người chạy | Kết quả |
|---|---|---|---|---|---|---|
| T19-01 | WP19-02 | Happy path | Tạo hồ sơ có quy trình | `process_version` bằng phiên bản luật hiện tại của thực thể | | |
| T19-02 | WP19-02 | Dữ liệu cũ | Nâng cấp bảng đã có hồ sơ, chạy lại bước nâng cấp | Cột có mặt, hồ sơ nhận phiên bản đang chạy, chạy lại không đổi gì, mô hình đang bảo trì được bỏ qua | | |
| T19-03 | WP19-02 | Ranh giới | Áp dụng không đổi luật đóng phiên bản | Phiên bản luật của thực thể và của hồ sơ giữ nguyên | | |
| T19-04 | WP19-02 | Ranh giới | Đổi luật rồi áp dụng nhiều lần, khởi động lại | Luật cũ nạp lại đúng, bộ nhớ không tăng theo số lần áp dụng | | |
| T19-05 | WP19-03 | Happy path | Mỗi loại trong năm loại thay đổi khi còn hồ sơ mở | Áp dụng được; kế hoạch báo số hồ sơ chạy tiếp theo bản cũ | | |
| T19-06 | WP19-03 | Âm tính | `CHANGE_BOOKING` và `DROP_PROCESS` khi còn hồ sơ mở | Bị từ chối kèm lý do | | |
| T19-07 | WP19-03 | Âm tính | Bỏ trường mà `require` hay `when` của luật cũ nhắc tới; bỏ vai hay đơn vị mà luật cũ còn dùng; xóa thực thể | Bị từ chối kèm lý do và số hồ sơ | | |
| T19-08 | WP19-03 | Happy path | Đổi `states` khi hồ sơ mở và hồ sơ đã đóng cùng tồn tại, kể cả bỏ một trạng thái cuối | Ràng buộc `status` nhận trạng thái của mọi phiên bản luật còn dòng mang nó; thu gọn khi hết | | |
| T19-09 | WP19-03 | Ranh giới | Quay lui khi còn hồ sơ của cả hai phiên bản | Không hồ sơ nào đổi đường | | |
| T19-10 | WP19-03 | Đồng thời | Áp dụng khi có yêu cầu ghi hồ sơ đang chạy và yêu cầu đến trong lúc áp dụng | Yêu cầu đang chạy xong trước; yêu cầu đến sau bị từ chối rồi chạy được; mỗi hồ sơ mang phiên bản luật đúng | | |
| T19-11 | WP19-04 | Happy path | Hồ sơ cũ bấm hành động đã bị bỏ ở bản mới | Thành công theo luật cũ; hồ sơ mới bị từ chối hành động đó | | |
| T19-12 | WP19-04 | Happy path | Đổi hạn và lịch (kể cả nội dung lịch) | `handle_by` của hồ sơ cũ theo hạn và lịch cũ, của hồ sơ mới theo hạn và lịch mới | | |
| T19-13 | WP19-04 | Happy path | Đổi hành động hoàn tất và quyền tự quyết | Mỗi hồ sơ theo luật của mình | | |
| T19-14 | WP19-04 | Ranh giới | Hai phiên bản luật cùng tài nguyên có lịch | Sức chứa tính chung | | |
| T19-15 | WP19-04 | Phân quyền | Người giữ vai của luật cũ xử lý hồ sơ cũ | Thấy và xử lý được; Hộp việc đếm đúng | | |
| T19-16 | WP19-04 | Hồi quy | Đổi nhãn, vai của hành động, người xử lý, leo thang, tự đóng khi còn hồ sơ mở | Tới mọi hồ sơ ngay, kể cả hồ sơ cũ | | |
| T19-17 | WP19-04 | Hồi quy | Mô hình không đổi luật đóng phiên bản | Kết quả như trước phase | | |
| T19-18 | WP19-05 | Happy path | Đọc hồ sơ và meta | Hồ sơ có `processVersion`; meta có `processVersions` chỉ với bản còn dòng mở | | |
| T19-19 | WP19-05 | Happy path | Console và Hộp việc với hai hồ sơ hai phiên bản | Hai bộ nút đúng; hàng loạt chỉ gộp cùng phiên bản | | |
| T19-20 | WP19-05 | Ranh giới | Hồ sơ đã đóng ở trạng thái đã bị bỏ | Hiện mã trạng thái, không lỗi, không hành động nào | | |

_Gợi ý nhóm case: happy path, âm tính, phân quyền, ranh giới lõi và mô hình, áp dụng lại cùng tệp, đồng thời, dữ liệu cũ._

## 3. Hồi quy (không được hỏng)

**Dùng chung (mọi mô hình)**

- [ ] Đăng nhập SSO qua Keycloak (web, API) vẫn hoạt động.
- [ ] Người dùng chỉ thấy hồ sơ mà quyền của vai cho phép (`all`, `own`, `read`, `unit`, `assigned`).
- [ ] Trạng thái hồ sơ chỉ đổi qua quy trình, ghi đủ lịch sử; hành động sai trạng thái và cập nhật bản cũ bị từ chối (HTTP 409).
- [ ] Chuỗi lịch sử `GET /api/v1/history/verify` đạt sau khi áp dụng.
- [ ] Áp dụng lại cùng tệp mô hình không làm gì; hệ thống bị gián đoạn giữa chừng thì áp dụng lại để làm tiếp.
- [ ] Chạy thử bản nháp và kịch bản kiểm của phase 18 vẫn đạt.
- [ ] Dựng từ clone sạch bằng `docker compose up -d --build` trong `deploy/` lên đủ dịch vụ healthy.

**Theo mô hình**

- [ ] `python3 e2e/api/check_conformance.py <tên mô hình>` đạt cho các mô hình mẫu có quy trình.

## 4. Tiêu chí đạt của phase (exit criteria)

- Tất cả case mức bắt buộc đạt, không còn lỗi nghiêm trọng mở.
- Lỗi còn lại đã có issue và được chấp nhận ở `04_TRADEOFFS_RISKS.md`.
- Các tiêu chí ở `00_OVERVIEW.md` mục 6 đều có bằng chứng.

## 5. Bằng chứng và báo lỗi

- Bằng chứng: kết quả test và script e2e ghi ở PR.
- Lỗi phát hiện: tạo issue, ghi mã vào cột "Kết quả" (ví dụ `Fail #123`).
