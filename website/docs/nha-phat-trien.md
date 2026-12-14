# Dành cho nhà phát triển

Trang này dẫn người nối phần mềm của mình vào DX-OS đi từ cài đặt đến gọi API và nhận sự kiện.
Thanh bên của khu này chỉ có những trang cần cho việc đó.

## Bắt đầu

1. [Cài và chạy DX-OS](./tai-lieu/bat-dau-nhanh.md), rồi áp dụng một mô hình.
2. [Viết tệp mô hình](./tai-lieu/viet-mo-hinh.md) mô tả hồ sơ, quyền và quy trình của bạn.
3. [Cấp tài khoản máy cho ứng dụng](./tai-lieu/noi-ung-dung.md) và đưa biến vào Docker Compose.
4. Gọi API bằng token của tài khoản đó; [bảng đường dẫn](./tai-lieu/api.md) và OpenAPI của mô hình nằm ở `GET /api/v1/meta/models/<mô hình>/openapi`.

## Chọn cách nối

[Tích hợp ứng dụng của bạn](./tai-lieu/tich-hop-ung-dung.md) so các cách nối: gọi API, nhận webhook, chặn một hành động, giao diện riêng, nạp dữ liệu có sẵn, thiết bị qua MQTT.
[Viết phần mở rộng](./tai-lieu/mo-rong.md) đi sâu vào dịch vụ riêng gọi API, bên nhận webhook và giao diện ngoài.

## Webhook và sự kiện

[DX-OS báo ra hệ thống ngoài](./tai-lieu/tich-hop.md) nêu cách khai đích webhook, chữ ký, thử lại, đọc bù theo `eventId`, lịch sử chống sửa và hồ dữ liệu.
Công cụ báo cáo nối vào dữ liệu chỉ đọc ở [Kết nối công cụ báo cáo](./tai-lieu/bao-cao.md).

## Người dùng và danh tính

Phần mềm cũ của bạn có sẵn người dùng thì xem mục [Nối với người dùng và hệ định danh sẵn có](./tai-lieu/tich-hop-ung-dung.md#nối-với-người-dùng-và-hệ-định-danh-sẵn-có): tài khoản máy, tài khoản DX-OS cho từng người, hoặc nhà cung cấp ngoài qua Keycloak.

## Thử nhanh

`dxos demo` áp dụng mô hình Một cửa sinh viên và tạo sẵn tài khoản thử cùng hồ sơ mẫu, để gọi thử API mà chưa cần viết mô hình.

## Lỗi thường gặp

`401` là token hết hạn, `403` là client không đúng vai, `409` là hồ sơ không ở trạng thái cho hành động hoặc khóa `Idempotency-Key` đã dùng cho nội dung khác.
Bảng đầy đủ ở [Nối ứng dụng vào DX-OS](./tai-lieu/noi-ung-dung.md#gặp-lỗi) và [Gọi dữ liệu và quy trình](./tai-lieu/mo-rong.md#3-gọi-dữ-liệu-và-quy-trình).
