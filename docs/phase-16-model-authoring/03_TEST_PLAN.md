# Kế hoạch kiểm thử: Phase 16

## 1. Chiến lược

- Mỗi WP: compile, `tsc`, test của phần đụng tới, đọc diff, rồi chạy các case của WP trên stack local; chạy trọn bộ để CI lo.
- Viết test cho phần mới; chặn quyền, đổi token, bản nháp cũ và công cụ MCP có test tự động.
- Kiểm quyền và MCP qua cổng API bằng một script riêng trong `e2e/api/`.
- Kiểm tự động chỉ dùng công cụ mã mở; LLM trong test tự động là máy chủ giả.
- Bộ kiểm đầy đủ `e2e` để CI của pull request từ nhánh phase chạy.
- Case đổi cấu hình Keycloak chạy trên stack thử riêng, không trên dữ liệu của stack chính.
- Dữ liệu và tài khoản test: một `ADMIN`, một người không phải `ADMIN`, mô hình `onestop`.

## 2. Test case

| ID | WP | Loại | Mô tả và bước | Kết quả mong đợi | Người chạy | Kết quả |
|---|---|---|---|---|---|---|
| T16-01 | WP16-02 | Phân quyền | Token đổi của `ADMIN` gọi `apply`, `rollback`, `resume`, `abandon`, API dữ liệu, API người dùng | 403, có dòng nhật ký | Claude | Đạt: `check_authoring.py` trên stack thử, chế độ đầy đủ và core |
| T16-02 | WP16-02 | Hồi quy | Token web và CLI của `ADMIN` gọi các API trên | Như trước | Claude | Đạt: `check_authoring.py` trên stack thử, chế độ đầy đủ và core |
| T16-03 | WP16-03 | Happy path | Tạo nháp, xem, áp dụng bằng API và bằng CLI | Mô hình chạy, nháp chuyển sang đã áp dụng | Claude | Đạt: `check_drafts.py` trên stack thử chế độ core |
| T16-04 | WP16-03 | Âm tính | Nháp sai cú pháp; nháp cũ; người không phải `ADMIN` | Lỗi theo dòng và cột; 409; 403 | Claude | Đạt: `check_drafts.py` trên stack thử chế độ core |
| T16-05 | WP16-04 | Giao diện | Xem nháp sửa có bỏ một trường đang có dữ liệu | Mục bị bỏ hiện trên cùng, đòi chấp nhận mức `LOSS` | Claude, user | Đạt: Chrome headless và `check_drafts.py`; user đã xem trên stack local |
| T16-06 | WP16-05 | Ranh giới | Dừng `authoring`; chạy chế độ core | Nền tảng chạy như trước; chế độ core có dịch vụ soạn | Claude || Đạt: tắt `authoring` thì web, API, trợ lý và đăng nhập vẫn chạy; trên bản sao sạch, `dxos start --core` có dịch vụ soạn healthy, và `check_authoring.py`, `check_drafts.py`, `check_cli.py` đạt ở chế độ này |
| T16-07 | WP16-06 | Happy path | Client MCP mã mở đăng nhập, tạo quy trình mới, lưu nháp; kiểm thêm tương thích bằng Claude Code | Có nháp nguồn `agent` | Claude, user | Đạt: `check_agent.py`; client MCP mã mở tự tìm nơi đăng nhập và lưu nháp; Claude Code 2.1.336 đăng nhập bằng `claude mcp login --no-browser` qua màn hình đồng ý trên trình duyệt, kiểm tệp và lưu nháp nguồn `agent` (Claude, stack local) |
| T16-08 | WP16-06 | Phân quyền | Token Agent gọi thẳng lõi và API tài khoản Keycloak; token đổi gọi API tài khoản; người không phải `ADMIN` dùng công cụ | 401; bị từ chối | Claude | Đạt: `check_agent.py`; người không phải `ADMIN` bị từ chối ngay ở `/mcp` |
| T16-09 | WP16-06 | Cập nhật | Cập nhật một bản cài đang có dữ liệu | Client mới được tạo, người dùng và vai giữ nguyên | Claude | Đạt: trên stack local đang có dữ liệu, hai client được tạo, danh sách người dùng kèm vai và các client khác giữ nguyên; chạy đồng bộ lại không lỗi |
| T16-10 | WP16-07 | Happy path | Tạo mới và sửa mô hình bằng hội thoại | Nháp áp dụng được và đúng ý | Claude, user | Đạt phần Claude (stack local, `gemini-3.5-flash-lite`): tạo mô hình mới rồi thêm một bước duyệt bằng hội thoại, cả hai áp dụng được, lập kế hoạch lại cùng tệp không đổi gì, `check_conformance.py` 4/4; trên Chrome headless với mô hình thật: hai lượt cùng sửa một bản nháp, token được gia hạn trước lượt, đổi ngôn ngữ thì hỏi trước, xem lại và áp dụng được, tab hiện đủ tiếng Anh; bộ đề mẫu 10/11 trong một lượt chạy, đề còn lại (`change-draft`, một lần không ra tệp hợp lệ) đạt khi chạy riêng. User chưa xem |
| T16-11 | WP16-07 | Âm tính | Yêu cầu ngoài khả năng định dạng; LLM lỗi hoặc quá thời gian; khóa sai | Báo rõ, không lưu nháp sai | Claude | Đạt: yêu cầu ngoài định dạng không lưu nháp (bộ đề mẫu, mô hình thật); trên stack local khóa sai báo `ERR_LLM_KEY` và không thêm nháp, địa chỉ không tới được báo `ERR_LLM_UNAVAILABLE`, lượt 101 giây qua gateway vẫn nhận được trả lời, bấm dừng thì lời gọi tới dịch vụ AI bị ngắt và gửi được lượt mới ngay; quá thời gian, hết sức chứa, tệp không sửa được và cuộc hội thoại quá dài qua test của `authoring/` với mô hình giả |
| T16-12 | WP16-07 | Cấu hình | Không cấu hình LLM | Không có ô hội thoại, MCP vẫn chạy | Claude | Đạt: `check_chat.py` 7/7 và `check_agent.py` 23/23 trên stack local, cả chế độ full và core; Chrome headless không thấy tab hội thoại |
| T16-13 | WP16-08 | Happy path | Nháp cố ý bỏ một bước mà lời yêu cầu không nhắc; sửa nháp sau review | Có cảnh báo; kết quả hiện là đã cũ | Claude | Đạt (stack local, `gemini-3.5-flash-lite`): nháp bỏ bước duyệt của trưởng bộ phận mua sắm trong khi chỉ được yêu cầu thêm trường thì có cảnh báo, áp dụng vẫn bấm được, sửa nháp thì kết quả hiện đã cũ, mở màn xem lại không tự gửi; nháp làm đúng yêu cầu không có cảnh báo; giao diện tiếng Anh cho cảnh báo tiếng Anh; bản nháp đã đóng hiện lại cảnh báo và không có nút; chưa cấu hình thì ghi là không có rà soát; `check_drafts.py` 28/28 gồm cảnh báo cũ đi khi bản đang chạy đổi; `check_chat.py` 9/9 khi tắt dịch vụ AI; một lượt hội thoại thật sau khi tách phần dùng chung vẫn lưu được bản nháp |
| T16-14 | WP16-09 | Phân quyền | Tự thu hồi, rồi quản trị viên thu hồi của người khác; cho Agent gọi tiếp ngay | Lần gọi bị từ chối, phải đăng nhập lại | Claude, user | Đạt phần Claude (stack local): `check_agent.py` 36/36 ở chế độ full và core; Chrome headless: thu hồi một phiên, ngắt mọi Agent của người khác, thu hồi phiên chung trình duyệt thì có cảnh báo và về trang đăng nhập; Claude Code 2.1.336 nối bằng lệnh trên tab, bị thu hồi thì chuyển sang cần đăng nhập lại |
| T16-15 | WP16-05 | Giấy phép | Chạy các script giấy phép, `reuse lint`, soát giấy phép trong image | Đạt, không có ngoại lệ mới | Claude | |
| T16-16 | WP16-07 | Nguồn mở | Chạy kịch bản hội thoại với máy chủ suy luận mã mở và mô hình mở | Ra bản nháp áp dụng được, ghi tỷ lệ đạt của bộ đề mẫu | Claude, user | Chưa chạy, theo dõi ở #489 |

## 3. Hồi quy (không được hỏng)

- [ ] Đăng nhập SSO của web, CLI, màn giám sát và trợ lý.
- [ ] Trình soạn, kế hoạch, áp dụng và quay về trên Console.
- [ ] `dxos plan`, `dxos apply`, đồng bộ GitOps.
- [ ] Cổng API: route đang có và trang web không đổi sau khi thêm route `.well-known`.
- [ ] Dựng từ clone sạch lên đủ dịch vụ healthy.
- [ ] `python3 e2e/api/check_conformance.py onestop` đạt.

## 4. Tiêu chí đạt của phase

- Tất cả case đạt, không còn lỗi nghiêm trọng mở.
- Lỗi còn lại có issue và được chấp nhận ở [`04_TRADEOFFS_RISKS.md`](./04_TRADEOFFS_RISKS.md).

## 5. Bằng chứng và báo lỗi

- Bằng chứng ghi vào cột "Kết quả" và mô tả pull request.
