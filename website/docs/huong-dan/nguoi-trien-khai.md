# Hướng dẫn cho người triển khai

Trang này dành cho người cài DX-OS lên máy chủ, chọn hoặc viết tệp mô hình nghiệp vụ, cấp tài khoản và vận hành.
Từng lệnh và tùy chọn có ở [`docs/04_operate/OPERATIONS.md`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/04_operate/OPERATIONS.md); trang này chỉ vạch đường đi.
Muốn đi từ máy sạch đến một quy trình chạy được, hoặc nối DX-OS vào ứng dụng của bạn, theo [Bắt đầu nhanh](../tai-lieu/bat-dau-nhanh.md) và [Nối ứng dụng vào DX-OS](../tai-lieu/noi-ung-dung.md).

## Cài và chạy

```bash
curl -fsSL https://github.com/HaUI-ImplSolution/DX-OS/releases/latest/download/dxos-install.sh | bash
dxos start
```

- `dxos start` khởi động các dịch vụ và chờ chúng sẵn sàng; kèm một hay nhiều tệp mô hình thì áp dụng luôn khi khởi động.
- `dxos status` cho trạng thái từng dịch vụ và các địa chỉ; `dxos doctor` kiểm máy trước khi chạy.
- `dxos admin` đặt mật khẩu tạm cho tài khoản `admin`; bắt buộc đổi ở lần đăng nhập đầu.
- `dxos demo` tạo bốn tài khoản thử và hồ sơ mẫu để xem hệ thống có việc đang chạy.

Địa chỉ chính: `/` là giao diện của người dùng, `/console` là bảng điều khiển của bạn, `/portal/` liệt kê các địa chỉ và trạng thái dịch vụ.

## Chọn nghiệp vụ

Vào `/console` bằng tài khoản `ADMIN`.

- **Mẫu có sẵn:** chọn một trong các mẫu có sẵn (một cửa sinh viên, hỗ trợ kỹ thuật, đặt phòng, mượn thiết bị và các mẫu khác) rồi áp dụng.
- **Soạn và áp dụng:** viết tệp mô hình, hoặc dựng bằng form: cây bên trái cho thấy cả mô hình, bấm một trạng thái hay mũi tên trên sơ đồ quy trình là tới chỗ sửa nó, và lỗi được chỉ đúng mục cần sửa.
  Mỗi phần có hướng dẫn nói rõ viết được những gì.
  Mở một mẫu hoặc một mô hình khác khi bản đang soạn có thay đổi chưa áp dụng thì bảng điều khiển hỏi trước; chọn Hủy giữ nguyên bản đang soạn.

Thêm một nghiệp vụ mới là thêm một tệp mô hình; cách viết ở [`docs/02_build/MODEL.md`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/02_build/MODEL.md).

## Đổi nghiệp vụ khi đã có dữ liệu

1. Mở phiên bản đang chạy trong trình soạn (nút **Sửa mô hình** ở trang **Mô hình**) và sửa.
2. Bấm **Xem kế hoạch**: kế hoạch nêu mức an toàn, thay đổi nào chuyển được dữ liệu, thay đổi nào bị từ chối và vì sao.
   Lỗi trong tệp được chỉ đúng dòng và cột.
   Khi một hành động của quy trình đổi, kế hoạch nói hành động nào đổi gì; nếu hành động đó vừa đòi thêm một trường, kế hoạch cho biết có bao nhiêu hồ sơ đang chờ còn thiếu trường ấy và sẽ bị từ chối cho đến khi được bổ sung.
3. Bấm **Áp dụng** khi kế hoạch đúng ý; hệ thống đang chạy không bị dừng.
4. Muốn quay lại, ở trang **Mô hình** bấm **Lịch sử** của mô hình rồi **Quay về phiên bản trước**; việc quay về cũng có kế hoạch để xem trước.

Kế hoạch bị từ chối không đổi gì; hệ thống vẫn chạy phiên bản cũ.
Từ dòng lệnh dùng `dxos plan <tệp>` và `dxos apply <tệp>`.
Muốn tệp mô hình nằm trong git và tự được đối chiếu với hệ thống đang chạy thì dùng `dxos gitops`.

## Để AI soạn mô hình

- **Soạn bằng lời:** đặt địa chỉ và tên mô hình của một dịch vụ AI tương thích OpenAI trong `deploy/.env` thì trang **Mô hình** có nút **Sinh mô hình từ mô tả**; nội dung trao đổi và tệp mô hình được gửi tới dịch vụ đó.
- **Dùng Agent của bạn:** trang **Tích hợp** → **Agent (MCP)** ghi sẵn lệnh nối, và là nơi thu hồi kết nối.
- **Áp dụng:** mọi bản nháp nằm ở trang **Bản nháp**; đọc màn xem lại rồi mới bấm áp dụng.

Cấu hình ở [`docs/04_operate/OPERATIONS.md`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/04_operate/OPERATIONS.md#kết-nối-agent-soạn-mô-hình).

## Người dùng và vai

Trang **Người dùng** của `/console` cho tìm người dùng, tạo người dùng, gán và gỡ vai và đơn vị, khóa và mở tài khoản, đặt lại mật khẩu.
Mật khẩu tạm hiện một lần và người dùng phải đổi ở lần đăng nhập đầu.
Vai `ADMIN` của nền tảng không cấp ở trang này mà cấp ở Keycloak Admin Console.

## Nối hệ thống khác

- **Webhook:** mọi thay đổi của hồ sơ được báo tới địa chỉ web hoặc kênh chat, có chữ ký để bên nhận kiểm tra; chi tiết ở [`docs/03_integrate/INTEGRATIONS.md`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/03_integrate/INTEGRATIONS.md).
- **Ứng dụng ngoài:** **Tích hợp** → **Ứng dụng ngoài**, `dxos client add` hoặc `dxos connect` (một lệnh cho mọi vai, ghi sẵn `.env` của ứng dụng) đăng ký một ứng dụng gọi API với đúng một vai của một mô hình.
- **Dự án:** trang **Dự án** hoặc `dxos project add` gom các mô hình và ứng dụng ngoài của một hệ thống tích hợp để lọc và xem phạm vi ảnh hưởng; dự án không cấp quyền và không tách dữ liệu, còn quản trị viên của dự án (`dxos project member add --admin`) tự gán vai của các mô hình trong dự án cho thành viên của mình, chi tiết ở [`docs/04_operate/OPERATIONS.md`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/04_operate/OPERATIONS.md#dự-án).
- **Hàng đợi sự kiện:** trang **Tích hợp** → **Hàng đợi sự kiện** cho xem việc chờ gửi và thử lại khi lỗi.
- **Công cụ báo cáo:** nối bằng vai chỉ đọc `report_ro`; xem [`docs/03_integrate/REPORTING.md`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/03_integrate/REPORTING.md).

## Dữ liệu và an toàn

- **Danh mục dữ liệu:** trang cùng tên cho biết dữ liệu của mỗi mô hình nằm ở đâu, ai được xem, đi vào từ đâu và đi ra đâu, đến từng trường.
- **Sao lưu:** `dxos backup` chụp bản mã hóa của cơ sở dữ liệu và tệp; cất mật khẩu sao lưu ở nơi khác máy chủ.
- **Lịch sử chống sửa:** `dxos history verify` kiểm chuỗi lịch sử của hồ sơ chưa bị sửa.
- **Lưu trữ dài hạn:** `dxos archive` ghi hồ sơ đã đóng ra tệp để lưu và kiểm lại.
- **Quét mã độc tệp tải lên:** bật sẵn; `dxos av off` để tắt, `dxos av` để xem trạng thái.
- **Kiểm tệp mô hình:** `dxos lint <tệp>` báo lỗi theo dòng và cột mà không cần hệ thống đang chạy; `dxos conformance <mô hình>` kiểm các rào chắn của lõi trên stack đang chạy.
- **Cập nhật:** `dxos update` cài bản mới, giữ cấu hình và dữ liệu.
- **Kéo từ git:** `dxos gitops` kéo hạ tầng từ một kho DX-OS và các tệp mô hình từ một kho của bạn, rồi báo lệch, chờ bạn duyệt hoặc tự áp dụng; cách cấu hình ở mục Kéo từ git của `docs/04_operate/OPERATIONS.md`.
