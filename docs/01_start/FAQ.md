# Câu hỏi thường gặp

Mỗi câu hỏi dưới đây trỏ tới trang có câu trả lời; trang này không chép lại nội dung của các trang đó.

## Cài và chạy

- `dxos start` bị ngắt, `/console` trả 404, không rõ dịch vụ nào hỏng, hoặc `dxos apply` bị từ chối: xem [Bắt đầu nhanh, mục Gặp lỗi](./QUICKSTART.md#gặp-lỗi).
- Các trường hợp còn lại: [xử lý sự cố](../04_operate/OPERATIONS.md#ứng-phó-sự-cố).

## Nối ứng dụng

- Ứng dụng của tôi cần sửa gì để nối vào: [Nối ứng dụng vào DX-OS](./CONNECT.md).
- Container không tới được DX-OS, hoặc đăng nhập báo `401` hay "Invalid client credentials": [Nối ứng dụng, mục Gặp lỗi](./CONNECT.md#gặp-lỗi).
- Token sống bao lâu và lấy lại thế nào: [Xác thực](../03_integrate/AUTH.md#lấy-token).
- Dùng tài khoản đăng nhập sẵn có của phần mềm cũ: [Tích hợp ứng dụng của bạn](../03_integrate/README.md#nối-với-người-dùng-và-hệ-định-danh-sẵn-có).

## Khi gọi API

- Gọi API báo `400`, `401`, `403`, `409` hoặc `429`: [Mã lỗi và giới hạn tốc độ](../03_integrate/ERRORS.md).
- Gửi trùng một yêu cầu thì sao: [API dữ liệu, mục Khóa chống gửi trùng](../03_integrate/DATA.md#khóa-chống-gửi-trùng).
- Lọc, tìm, sắp xếp và phân trang danh sách: [API dữ liệu](../03_integrate/DATA.md).

## Biết hồ sơ vừa đổi

- Làm sao biết hồ sơ vừa đổi: [Nhận webhook](../03_integrate/WEBHOOK.md).
- Webhook có lúc đến hai lần, hoặc bên nhận ngừng chạy và lỡ thông điệp: [DX-OS báo ra hệ thống ngoài](../03_integrate/INTEGRATIONS.md#webhook-sự-kiện).
