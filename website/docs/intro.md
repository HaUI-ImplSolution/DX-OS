---
slug: /intro
---

# Giới thiệu

Trang này là nơi lưu các tài liệu của [DX-OS](https://github.com/HaUI-ImplSolution/DX-OS): lõi dynamic cho hệ thống hồ sơ có quy trình.
Lõi nhận một tệp mô hình khai báo thực thể, trường, vai, quyền và quy trình, rồi dựng bảng dữ liệu, vai đăng nhập, API có phân quyền từng dòng, quy trình phê duyệt và giao diện.

## Tài liệu nằm ở đâu

| Nội dung | Nơi xem |
|---|---|
| Nối phần mềm của bạn vào DX-OS: cài, mô hình, API, webhook | [Dành cho nhà phát triển](./nha-phat-trien.md) ở thanh trên |
| Cách dùng theo vai: nộp, xử lý, triển khai | [Hướng dẫn sử dụng](./huong-dan/nguoi-nop.md) ở thanh bên của trang này |
| Giới thiệu, cài đặt, mục lục tài liệu | [README](https://github.com/HaUI-ImplSolution/DX-OS#readme) trong repository |
| Kiến trúc 3 tầng và luồng gọi dịch vụ | [Kiến trúc](./tai-lieu/kien-truc.md) |
| Module backend, build, cấu hình | [backend/README.md](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/backend/README.md) |
| Cài đặt, lệnh `dxos`, sao lưu, quét mã độc | [Cài đặt và vận hành](./tai-lieu/van-hanh.md) |
| Kho tệp đính kèm SeaweedFS | [Kho tệp đính kèm](./tai-lieu/luu-tep.md) |
| Số người dùng đồng thời và cấu hình nhỏ nhất | [Cấu hình và tải đồng thời](./tai-lieu/cau-hinh-va-tai.md) |
| Log, giới hạn tốc độ, sự kiện đăng nhập, audit, giám sát | [Giám sát và nhật ký](./tai-lieu/giam-sat.md) |
| Webhook sự kiện, lịch sử chống sửa, hồ dữ liệu | [DX-OS báo ra hệ thống ngoài](./tai-lieu/tich-hop.md) |
| Kết nối công cụ báo cáo bằng `report_ro` | [Kết nối công cụ báo cáo](./tai-lieu/bao-cao.md) |
| Phát triển dịch vụ, webhook và giao diện mở rộng | [Viết phần mở rộng](./tai-lieu/mo-rong.md) |
| Tham chiếu API | OpenAPI `/v3/api-docs` của backend đang chạy; bảng đường dẫn trong [API](./tai-lieu/api.md) |
| Thay đổi theo phiên bản | [CHANGELOG.md](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/CHANGELOG.md) và [Releases](https://github.com/HaUI-ImplSolution/DX-OS/releases) |
| Những gì DX-OS làm được, viết bằng lời thường | [Tính năng](./tai-lieu/tinh-nang.md) |
| Viết tệp mô hình | [Viết tệp mô hình](./tai-lieu/viet-mo-hinh.md) |
| Từ khó, thuật ngữ | [Thuật ngữ](./tai-lieu/thuat-ngu.md) |
| Hướng dẫn kiểm thử | [docs/06_contest/TESTING.md](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/06_contest/TESTING.md) |
| Đóng góp, bảo mật, quy tắc ứng xử | [CONTRIBUTING.md](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/CONTRIBUTING.md), [SECURITY.md](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/SECURITY.md) |
| Đánh giá, hồ sơ cuộc thi | Các mục ở thanh bên của trang này |

## Các mục trên trang này

Thanh bên của mục **Tài liệu** chia theo hành trình đọc:

- **Bắt đầu:** bắt đầu nhanh, tính năng, thuật ngữ và hướng dẫn cho người nộp và người xử lý hồ sơ.
- **Xây dựng và tích hợp:** trí tuệ nhân tạo, kèm dòng chỉ sang mục **Nhà phát triển** cho tệp mô hình, nối ứng dụng, API và webhook.
- **Triển khai và vận hành:** hướng dẫn cho người triển khai, cài đặt và vận hành, triển khai lên máy chủ, kho tệp đính kèm, cấu hình và tải đồng thời, giám sát, tương thích giữa các bản.
- **Kiến trúc.**
- **Hồ sơ dự thi:** trang cho giám khảo, kịch bản trình diễn, ma trận bằng chứng, bảng rà soát PoF, câu hỏi hội đồng, thành phần được chọn và không chọn.
- **Mẫu tài liệu theo phase:** mẫu dùng khi mở một phase làm việc mới.

Các trang sản phẩm được chép từ `docs/` và `deploy/` mỗi lần dựng trang, nên nội dung luôn khớp với repository.
Mục **Hình ảnh** có ảnh các màn hình của sản phẩm và hai đoạn video ngắn.
