# Kế hoạch kiểm thử: Phase 18

Kiểm tra phase đã đạt tiêu chuẩn và chạy đúng kỳ vọng chưa.
Quy ước dự án: mặc định chỉ compile, đọc diff.
Chạy test, khởi động app hoặc gọi thử endpoint chỉ khi người dùng yêu cầu rõ, ghi rõ ai chạy và khi nào ở cột "Người chạy".

## 1. Chiến lược

- Mức kiểm thử áp dụng: unit và integration (dựng, cách ly, bộ đọc, bộ chạy), E2E trên stack, thủ công trên Console.
- Môi trường: stack local của compose project `deploy`; một mô hình có quy trình duyệt (mẫu `onestop` hoặc `support_desk`).
- Chạy lại với từng tệp mô hình mà phase đụng tới.
- Dữ liệu và tài khoản test: một tài khoản `ADMIN`; không cần tài khoản cho từng vai vì đóng vai không qua Keycloak.

## 2. Test case

| ID | WP | Loại | Mô tả và bước | Kết quả mong đợi | Người chạy | Kết quả |
|---|---|---|---|---|---|---|
| T18-01 | WP18-01 | Happy path | Dựng bản chạy thử từ một bản nháp có quy trình | Có `trialId`, vai, loại hồ sơ; lược đồ tạm và quy trình có thật | | |
| T18-02 | WP18-01 | Happy path | Đóng bản chạy thử | Không còn lược đồ, quy trình Flowable, tệp, dòng `trial_run`, `trial_event`, `record_counter` | | |
| T18-03 | WP18-01 | Âm tính | Tệp mô hình đặt tên `dxtrial_x` | Bị từ chối kèm dòng và cột | | |
| T18-04 | WP18-01 | Ranh giới | Dựng khi đã đủ số bản đồng thời; để bản hết hạn; khởi động lại backend giữa chừng | Bị từ chối; bản hết hạn và bản mồ côi bị gỡ lúc khởi động | | |
| T18-05 | WP18-02 | Ranh giới | Tạo và duyệt một hồ sơ trên mô hình tạm | `record_event`, outbox, `audit_log` không tăng | | |
| T18-06 | WP18-02 | Ranh giới | Như T18-05 rồi `GET /api/v1/history/verify` | Chuỗi hash đạt | | |
| T18-07 | WP18-02 | Ranh giới | Mô hình tạm có đích webhook mặc định | Không gọi webhook | | |
| T18-08 | WP18-02 | Ranh giới | Trong lúc có bản chạy thử: danh sách mô hình, hộp việc, báo cáo, danh mục dữ liệu, tác vụ nền | Không thấy mô hình tạm | | |
| T18-09 | WP18-02 | Phân quyền | Đóng vai bằng một client của mô hình thật qua đường chạy thử | Bị từ chối; đường thường của mô hình thật không đổi | | |
| T18-10 | WP18-03 | Happy path | Đóng vai người nộp tạo hồ sơ, đóng vai người duyệt duyệt nó | Trạng thái đổi đúng; lịch sử hiện ở `trial_event` | | |
| T18-11 | WP18-03 | Âm tính | Vai không có quyền gọi thao tác | Lỗi phân quyền cùng mã như API thật | | |
| T18-12 | WP18-03 | Phân quyền | Người không phải `ADMIN`; chưa đăng nhập | 403; 401 | | |
| T18-13 | WP18-03 | Đồng thời | Hai quản trị viên mở hai bản chạy thử cùng bản nháp | Hai mô hình tạm độc lập | | |
| T18-14 | WP18-04 | Happy path | Chạy kịch bản mẫu trên bản nháp | Mọi bước đạt, ra `outputs` | | |
| T18-15 | WP18-04 | Âm tính | Sửa sai quy trình (bỏ một hành động) rồi chạy | Trượt đúng bước, nêu điều kiện sai | | |
| T18-16 | WP18-04 | Âm tính | Kịch bản dùng `operationPath`, `workflowId`, `jsonpath`, nguồn `asyncapi` | Từ chối kèm vị trí và tên tính năng | | |
| T18-17 | WP18-04 | Âm tính | `operationId` không có hoặc `x-dxos-role` không phải vai của mô hình | Báo ở kiểm tĩnh trước khi dựng | | |
| T18-18 | WP18-04 | Ranh giới | Tệp kịch bản kiểm theo đặc tả Arazzo 1.0 | Hợp lệ | | |
| T18-19 | WP18-05 | Happy path | `dxos model test` cho từng mẫu có kịch bản | Đạt, gỡ sạch sau khi chạy | | |
| T18-20 | WP18-05 | Happy path | Lưu bản nháp kèm kịch bản, đọc lại, sửa kịch bản | Giữ nội dung, `revision` tăng | | |
| T18-21 | WP18-05 | Ranh giới | Áp dụng với chạy kịch bản trước, kịch bản trượt | Không áp dụng, phiên bản không đổi | | |
| T18-22 | WP18-05 | Ranh giới | Áp dụng lại cùng tệp | Không làm gì | | |

## 3. Hồi quy (không được hỏng)

**Dùng chung (mọi mô hình)**

- [ ] Đăng nhập SSO qua Keycloak (web, API) vẫn hoạt động.
- [ ] Người dùng chỉ thấy hồ sơ mà quyền của vai cho phép (`all`, `own`, `read`, `unit`, `assigned`).
- [ ] Trạng thái hồ sơ chỉ đổi qua quy trình, ghi đủ lịch sử; hành động sai trạng thái và cập nhật bản cũ bị từ chối (HTTP 409).
- [ ] Thông báo qua Mattermost vẫn gửi, lỗi webhook không làm hỏng nghiệp vụ.
- [ ] Áp dụng lại cùng tệp mô hình không làm gì; hệ thống bị gián đoạn giữa chừng thì áp dụng lại để làm tiếp.
- [ ] Ngừng dùng, mở lại và gỡ hẳn mô hình (phase 17) vẫn đạt sau khi tách các bước gỡ.
- [ ] `ApplyIntegrationTest`, `ArchitectureTest`, `DataServiceIntegrationTest`, `WorkflowIntegrationTest` đạt.

**Theo mô hình** (chỉ giữ mô hình mà phase đụng tới)

- [ ] `python3 e2e/api/check_conformance.py <tên mô hình>` đạt cho các mẫu có kịch bản.

## 4. Tiêu chí đạt của phase (exit criteria)

- Tất cả case T18 đạt, không còn lỗi nghiêm trọng mở.
- Lỗi còn lại đã có issue và được chấp nhận ở `04_TRADEOFFS_RISKS.md`.
- Các tiêu chí ở `00_OVERVIEW.md` mục 6 đều có bằng chứng.

## 5. Bằng chứng và báo lỗi

- Bằng chứng: kết quả từng case ghi vào cột "Kết quả"; ảnh Console cho T18-10 lưu ở thư mục ảnh của lần kiểm.
- Lỗi phát hiện: tạo issue, ghi mã vào cột "Kết quả" (ví dụ `Fail #123`).
