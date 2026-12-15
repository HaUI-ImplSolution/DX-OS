# Kế hoạch kiểm thử: Phase 17

Kiểm tra phase đã đạt tiêu chuẩn và chạy đúng kỳ vọng chưa.
Quy ước dự án: kiểm tại máy chỉ phần đụng tới (lớp kiểm của module và các script liên quan); kiểm đầy đủ để CI chạy.
Cột "Người chạy" ghi ai chạy và khi nào.

## 1. Chiến lược

- Mức kiểm thử áp dụng: integration (Testcontainers, `ApplyIntegrationTest`), thủ công trên stack local, một script e2e.
- Môi trường: stack local `deploy` đã chạy; case phá dữ liệu chạy trên mô hình tạm tạo riêng cho phase, không động vào mô hình mẫu đang dùng.
- Chạy lại với mọi tệp mô hình trong `models/` ở bước hồi quy.
- Dữ liệu và tài khoản test: một mô hình tạm có thực thể có quy trình, một thực thể có tệp đính kèm và một trường mã tự đánh số; tài khoản `ADMIN`, một vai xử lý, một vai nộp; một ứng dụng ngoài gắn vai của mô hình.

## 2. Test case

| ID | WP | Loại | Mô tả và bước | Kết quả mong đợi | Người chạy | Kết quả |
|---|---|---|---|---|---|---|
| T17-01 | 01 | Happy path | `ADMIN` ngừng mô hình; người dùng đọc danh sách, xem hồ sơ, lịch sử, báo cáo | Đọc đều 200; danh sách mô hình có `retired = true` | | |
| T17-02 | 01 | Âm tính | Trên mô hình ngừng: tạo, sửa, xóa hồ sơ, bấm hành động, giao việc, tải tệp lên | Đều 409 `MODEL_RETIRED` | | |
| T17-03 | 01 | Ranh giới | Áp dụng phiên bản mới cho mô hình ngừng | 409 `MODEL_RETIRED` | | |
| T17-04 | 01 | Happy path | Mở lại rồi tạo hồ sơ và bấm hành động | Ghi được như trước | | |
| T17-05 | 01 | Đồng thời | Hồ sơ quá hạn của mô hình ngừng khi quét hạn chạy; khởi động lại backend | Không sinh dòng lịch sử mới; mô hình vẫn ngừng | | |
| T17-06 | 02 | Happy path | Xem kế hoạch gỡ của mô hình không còn hồ sơ mở | Có số hồ sơ theo thực thể, tệp, ứng dụng ngoài, bản nháp, người giữ vai; không thay đổi gì | | |
| T17-07 | 02 | Happy path | Gỡ hẳn với `confirm` đúng tên | Không còn schema, client, BPMN, ứng dụng ngoài, bản nháp mở, dòng `model_version`; có dòng `model_removal`, `model_version_removed`; audit `MODEL_REMOVED` | | |
| T17-08 | 02 | Âm tính | Gỡ hẳn với `confirm` sai hoặc thiếu | 400, không đổi gì | | |
| T17-09 | 02 | Âm tính | Gỡ hẳn khi còn hồ sơ mở | 409 kèm số hồ sơ mở theo thực thể | | |
| T17-10 | 02 | Phân quyền | Vai khác `ADMIN` và chưa đăng nhập gọi `retire`, `reopen`, `remove` | 403 và 401 | | |
| T17-11 | 02 | Ranh giới | Sau gỡ: `GET /api/v1/history/verify` | Chuỗi hash đạt | | |
| T17-12 | 02 | Ranh giới | Áp dụng lại cùng tên sau khi gỡ | Hồ sơ đầu có `id` lớn hơn `id` cũ lớn nhất; mã tự đánh số đếm tiếp; phiên bản là `last_version + 1`; không thấy dữ liệu, tệp, lịch sử của mô hình cũ | | |
| T17-13 | 02 | Lỗi giữa chừng | Gỡ với lỗi chèn ở một bước (`engine.fault.apply-step`), rồi `resume` | Mô hình bị giữ khi lỗi; `resume` hoàn tất, kết quả như chạy không lỗi; không dựng lại mô hình | | |
| T17-14 | 02 | Lỗi giữa chừng | `abandon` một lần gỡ dở | 409 | | |
| T17-15 | 03 | Happy path | Console: Ngừng, Mở lại, Gỡ hẳn trên mô hình tạm | Thẻ "Đã ngừng" đúng; hộp thoại gỡ nêu số liệu và chỉ bấm được khi gõ đúng tên | | |
| T17-16 | 03 | Happy path | Web nghiệp vụ với mô hình ngừng | Có banner, không có nút tạo, sửa, hành động | | |
| T17-17 | 03 | Happy path | `dxos model retire`, `reopen`, `remove` (có và không `--yes`) | Kết quả như Console; gõ sai tên thì dừng | | |

## 3. Hồi quy (không được hỏng)

**Dùng chung (mọi mô hình)**

- [ ] Đăng nhập SSO qua Keycloak (web, API) vẫn hoạt động.
- [ ] Người dùng chỉ thấy hồ sơ mà quyền của vai cho phép.
- [ ] Trạng thái hồ sơ chỉ đổi qua quy trình, ghi đủ lịch sử.
- [ ] Link tải tệp đính kèm có hạn hoạt động; xóa tệp sau thời gian trễ qua `outbox` vẫn chạy.
- [ ] Thông báo qua webhook vẫn gửi, lỗi webhook không làm hỏng nghiệp vụ.
- [ ] Áp dụng lại cùng tệp mô hình không làm gì; gián đoạn giữa chừng thì áp dụng lại để làm tiếp.
- [ ] `abandon` của lần áp dụng đầu bị dở vẫn chạy (đường `removeUnfinished` được dùng lại).
- [ ] Quay lui một phiên bản vẫn chạy.

**Theo mô hình** (mô hình mẫu trong `models/`)

- [ ] `python3 e2e/api/check_conformance.py <tên mô hình>` đạt.

## 4. Tiêu chí đạt của phase (exit criteria)

- Tất cả case đạt, không còn lỗi nghiêm trọng mở.
- Lỗi còn lại đã có issue và được chấp nhận ở `04_TRADEOFFS_RISKS.md`.
- Các tiêu chí ở `00_OVERVIEW.md` mục 6 đều có bằng chứng.

## 5. Bằng chứng và báo lỗi

- Bằng chứng: kết quả điền vào cột "Kết quả" ở mục 2 kèm đầu ra các lệnh; ảnh chụp Console cho T17-15 và T17-16.
- Lỗi phát hiện: tạo issue, ghi mã vào cột "Kết quả" (ví dụ `Fail #123`).
