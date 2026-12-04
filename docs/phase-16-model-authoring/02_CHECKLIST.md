# Checklist: Phase 16

Ký hiệu: `[ ]` chưa làm, `[~]` đang làm, `[x]` xong, `[-]` bỏ (ghi lý do).

## WP16-01: Plan và kiểm trước

- [x] WP16-01-DOC-01 Thư mục plan vào pull request đầu của nhánh phase.
- [x] WP16-01-INFRA-01 Token đổi khi client Agent tắt full scope.
- [x] WP16-01-INFRA-02 Phiên offline và thời hạn.
- [x] WP16-01-INFRA-03 Route `.well-known` ở APISIX.
- [x] WP16-01-INFRA-04 SDK MCP 2.4.0 với client mã mở và Claude Code.

## WP16-02: Giới hạn quyền cho dịch vụ soạn

- [x] WP16-02-DOC-01 `docs/API.md`: client soạn gọi được API nào.
- [x] WP16-02-BE-01 [dx-core] Hợp đồng giới hạn theo client, mặc định từ chối, ghi nhật ký.
- [x] WP16-02-BE-02 [dx-engine] Danh sách API của client soạn.
- [x] WP16-02-BE-03 [assistant] Từ chối token của client soạn.
- [x] WP16-02-TEST-01 Case T16-01, T16-02.

## WP16-03: Bản nháp mô hình

- [x] WP16-03-DOC-01 Spec và Swagger của `/api/v1/model-drafts`.
- [x] WP16-03-DATA-01 [dx-engine] Migration `V14`.
- [x] WP16-03-BE-01 [dx-engine] Tạo, danh sách, xem, sửa, bỏ.
- [x] WP16-03-BE-02 [dx-engine] Áp dụng nháp, đánh dấu nháp cũ, ghi nhật ký quản trị.
- [x] WP16-03-INFRA-01 `dxos model draft list | show | apply`.
- [x] WP16-03-TEST-01 Case T16-03, T16-04.

## WP16-04: Màn xem lại

- [x] WP16-04-BE-01 [dx-engine] API xem lại: kế hoạch, sơ đồ, dữ kiện tóm tắt, bản đang chạy.
- [x] WP16-04-FE-01 Danh sách bản nháp.
- [x] WP16-04-FE-02 Màn xem lại: tóm tắt thay đổi, vai và quyền, tệp mô hình, kế hoạch.
- [x] WP16-04-FE-03 Áp dụng, bỏ, mở trong trình soạn; chữ tiếng Việt và tiếng Anh.
- [x] WP16-04-TEST-01 Case T16-05.

## WP16-05: Khung dịch vụ soạn

- [x] WP16-05-INFRA-00 Duyệt cây thư viện (chạy và build) trước khi thêm.
- [x] WP16-05-BE-01 [authoring] Khung dịch vụ, kiểm token, token exchange, gọi lõi.
- [x] WP16-05-BE-02 [authoring] Lớp công cụ soạn.
- [x] WP16-05-INFRA-01 Compose, route, `dxos`, `update.sh`, `reset.sh`, `.env.example`, hai chế độ core và full.
- [x] WP16-05-INFRA-02 Image trên nền Node đang ghim, `ci-authoring.yml`, release image, dependabot.
- [x] WP16-05-INFRA-03 Kiểm kê giấy phép, `DEPENDENCIES.txt`, `NOTICE`, SBOM, giấy phép trong image; ghi đúng giấy phép các gói MCP.
- [x] WP16-05-TEST-01 Case T16-06.

## WP16-06: MCP và đăng nhập Agent

- [x] WP16-06-INFRA-02 Đồng bộ hai client Keycloak và thời hạn phiên.
- [x] WP16-06-INFRA-03 Route `/mcp` và `.well-known`.
- [x] WP16-06-BE-01 [authoring] MCP và công cụ soạn.
- [x] WP16-06-TEST-01 Case T16-07 đến T16-09.

## WP16-07: Soạn bằng hội thoại

- [x] WP16-07-AI-01 Vòng soạn: công cụ, hỏi lại, tự sửa có giới hạn, từ chối phần ngoài định dạng.
- [x] WP16-07-AI-02 Bộ đề mẫu do thành viên viết và lệnh đo.
- [-] WP16-07-AI-03 Chạy với máy chủ suy luận mã mở và mô hình mở: tách thành #489.
- [x] WP16-07-BE-01 [authoring] API hội thoại, giới hạn yêu cầu, báo trạng thái cấu hình.
- [x] WP16-07-FE-01 Ô hội thoại, thông báo dữ liệu gửi ra ngoài.
- [x] WP16-07-INFRA-01 Biến `AUTHORING_LLM_*`, audience trên client web.
- [x] WP16-07-TEST-01 Case T16-10 đến T16-12.

## WP16-08: AI review

- [x] WP16-08-AI-01 Lượt review độc lập và định dạng cảnh báo.
- [x] WP16-08-BE-01 [dx-engine] Lưu kết quả review kèm hash.
- [x] WP16-08-FE-01 Hiện cảnh báo, kết quả cũ, trường hợp không có review.
- [x] WP16-08-TEST-01 Case T16-13.

## WP16-09: Kết nối và thu hồi Agent

- [x] WP16-09-BE-01 [dx-engine] API liệt kê và thu hồi phiên Agent.
- [x] WP16-09-FE-01 Trang "Kết nối Agent".
- [x] WP16-09-TEST-01 Case T16-14.

## WP16-10: Tài liệu

- [ ] WP16-10-DOC-01 Mục 10 của `00_OVERVIEW.md`.

## Đóng phase

- [ ] `./mvnw spotless:check` và `./mvnw compile` đạt, `npx tsc --noEmit` đạt cho web và `authoring`, đã đọc lại diff.
- [ ] Comment mới ngắn, tiếng Anh, chỉ nêu hành vi hiện tại, không có nhãn phase.
- [ ] Swagger khớp code.
- [ ] `deploy/.env.example` và migration chạy được trên clone sạch.
- [ ] `python3 .github/scripts/check_licenses.py`, `check_license_inventory.py`, `check_sbom_fresh.py`, `check_third_party_notices.py` và `reuse lint` đạt; không có ngoại lệ giấy phép mới.
- [ ] Pull request nháp vào `Khuong/main` xanh toàn bộ.
- [ ] Mã lõi không chứa tên thực thể, vai hay luồng của một lĩnh vực.
- [ ] Không có khóa LLM, mật khẩu hay token trong diff.
- [ ] Bản đang cài cập nhật lên được mà không làm tay.
- [ ] README, CHANGELOG, sơ đồ cập nhật.
- [ ] Mọi tiêu chí ở `00_OVERVIEW.md` mục 6 đạt và có bằng chứng.
- [ ] Việc còn lại đã vào BACKLOG, thư mục phase đã xóa.
