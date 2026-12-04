# Trade-off và rủi ro: Phase 16

## 1. Trade-off

| # | Quyết định | Phương án | Chọn | Được | Mất | Chi phí đảo ngược |
|---|---|---|---|---|---|---|
| TO1 | Vị trí phần soạn | A: gộp vào trợ lý, B: dịch vụ riêng | B | Bật tắt riêng, không dính bộ phân loại | Thêm container và phần nối | Vừa |
| TO2 | Cách Agent đăng nhập | A: client khai sẵn, B: đăng ký động, C: CIMD (Keycloak ghi thử nghiệm) | A | Ít cấu hình, không bật tính năng thử nghiệm | Mỗi loại Agent phải được khai; người dùng nhập mã client | Thấp |
| TO3 | Token của Agent | A: gọi thẳng lõi, B: chỉ gọi dịch vụ soạn rồi đổi token | B | Hai lớp chặn | Phụ thuộc token exchange | Vừa |
| TO4 | Tóm tắt bằng lời | A: LLM kể, B: dựng từ dữ kiện của lõi | B | Không lệch với tệp | Câu văn khô hơn | Thấp |
| TO5 | Màn xem lại | A: thêm chạy thử, B: chưa có chạy thử | B | Phạm vi gọn | Người dùng chưa bấm thử được trước khi áp dụng | Thấp |
| TO6 | SDK MCP | A: `sdk` một gói, B: `server` và `node` tách gói | B | 6 gói thêm thay vì 86 | Dòng mới, ít dùng lâu hơn | Vừa |
| TO7 | CI của pull request con | A: thêm bộ lọc nhánh phase, B: một pull request nháp vào `Khuong/main` | B | Không sửa workflow đang có | Lỗi CI thấy sau khi merge vào nhánh phase | Thấp |

## 2. Rủi ro

| # | Rủi ro | Xác suất | Ảnh hưởng | Giảm thiểu | Dấu hiệu sớm | Dự phòng |
|---|---|---|---|---|---|---|
| R1 | Bản nháp đúng cú pháp nhưng sai ý | Cao | Cao | Màn xem lại, AI review | Người dùng áp dụng rồi phải sửa lại | Quay về phiên bản trước; làm chạy thử |
| R2 | Mô hình được cắm soạn kém | Vừa | Cao | Bộ đề mẫu, vòng tự sửa | Nhiều lượt vẫn không qua kiểm tệp | Đổi mô hình; bắt đầu từ mẫu có sẵn |
| R3 | Lọt API ngoài danh sách của client soạn | Thấp | Cao | Mặc định từ chối, case T16-01 | | Tắt `authoring` |
| R4 | Token Agent bị lộ | Vừa | Vừa | Quyền chỉ soạn nháp, phiên có hạn, thu hồi | Nháp lạ | Thu hồi phiên |
| R5 | Claude Code hoặc chuẩn MCP đổi cách đăng nhập | Vừa | Vừa | Theo luồng OAuth chuẩn | Đăng nhập hỏng sau khi nâng bản | Nâng cấu hình client |
| R6 | Nội dung mô hình hoặc lời yêu cầu chứa chỉ dẫn lái AI | Thấp | Vừa | Agent không có quyền áp dụng; người xem lại | Cảnh báo của AI review | Bỏ nháp |
| R7 | Nhánh phase sống lâu, lệch `Khuong/main` | Vừa | Vừa | Merge `Khuong/main` vào nhánh phase thường xuyên | Conflict ở `deploy/` | |
| R8 | Mô hình mở tự chạy soạn kém xa dịch vụ đóng | Vừa | Vừa | Bộ đề mẫu đo cả hai, vòng tự sửa | Tỷ lệ đạt thấp trên bộ mở | Ghi rõ giới hạn; hướng MCP không phụ thuộc |
| R9 | Giấy phép hỗn hợp của gói MCP bị ghi thiếu | Vừa | Vừa | Kiểm kê ghi cả MIT và Apache-2.0, soát tệp tài liệu | Script kiểm giấy phép hoặc người soát nêu | Loại tệp tài liệu khỏi image |

## 3. Nợ kỹ thuật chấp nhận

- Chưa chạy thử bản nháp.
- Giọng nói về sau phải soát riêng: nhận giọng nói sẵn của trình duyệt có thể gửi âm thanh tới dịch vụ đóng, và mô hình tự chạy phải đạt cả tiêu chuẩn dữ liệu huấn luyện.
- Chưa kiểm claude.ai trên web, Agent khác và bản cài có địa chỉ công khai.
- Chưa có công tắc dữ liệu hồ sơ gửi ra Agent, vì đợt này Agent không đọc hồ sơ.

## 4. Điều kiện dừng và rollback

- Dừng và xem lại plan khi: token exchange không giữ được quyền `ADMIN` với client Agent đã thu hẹp, hoặc Claude Code không đăng nhập được sau khi sửa route.
- Rollback: tắt dịch vụ, xóa hai client, revert pull request của phase.

## 5. Tác động ngoài phase

- Mọi API mới của lõi mặc định đóng với client soạn.
- Agent vận hành hồ sơ về sau cần danh sách quyền riêng và cách ghi "người dùng, qua Agent" trong lịch sử.
