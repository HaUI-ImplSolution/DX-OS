# Bắt đầu nhanh

Làm theo trang này, bạn có một quy trình duyệt chạy được trên giao diện web của DX-OS: người nộp tạo hồ sơ, người duyệt duyệt hoặc từ chối.
Ví dụ là duyệt đơn đặt hàng với hai vai: `REQUESTER` (người nộp) và `APPROVER` (người duyệt).
Nối DX-OS vào ứng dụng bạn đã có thì xem [`CONNECT.md`](./CONNECT.md).

## Bước 1. Cài và chạy

Cần máy Linux (hoặc Windows có WSL2) đã cài Docker và Docker Compose v2.

```bash
curl -fsSL https://github.com/HaUI-ImplSolution/DX-OS/releases/latest/download/dxos-install.sh | bash
dxos start
```

`dxos start` in ra mật khẩu tạm của tài khoản `admin`; quên thì chạy `dxos admin`.
Mở `http://localhost:9080/console`, đăng nhập bằng `admin` và đổi mật khẩu.

## Bước 2. Áp dụng mô hình

Mô hình là một tệp YAML mô tả hồ sơ có những trường nào, ai được làm gì và quy trình duyệt ra sao.
Lưu đoạn sau thành `dxos.yaml` trong một thư mục làm việc của bạn (hoặc tải tệp mẫu: `curl -fsSLO https://raw.githubusercontent.com/HaUI-ImplSolution/DX-OS/main/examples/order_approval/dxos.yaml`):

```yaml
format: 1
name: order_approval
roles:
  - {name: REQUESTER, description: Người nộp đơn}
  - {name: APPROVER, description: Người duyệt đơn, staff: true}
entities:
  order_request:
    label: Đơn đặt hàng
    fields:
      title: {type: text, label: Tiêu đề, required: true}
      amount: {type: number, label: Số tiền, required: true}
    access: {REQUESTER: own, APPROVER: all}
    process: {family: approval, handler: APPROVER}
```

- `access`: `own` là chỉ thấy hồ sơ của mình, `all` là thấy mọi hồ sơ.
- `process`: quy trình duyệt có sẵn; `APPROVER` chọn `approve`, `reject` hoặc `return` (từ chối và trả lại phải có lý do).

Áp dụng bằng một trong hai cách:

- **Console:** trang **Mô hình**, **Tự viết**, dán nội dung, **Xem kế hoạch**, rồi **Áp dụng**.
- **CLI:** trong thư mục chứa tệp, chạy `dxos plan dxos.yaml` để xem trước rồi `dxos apply dxos.yaml`.
  Kế hoạch báo thay đổi mức `MIGRATION` hoặc `LOSS` thì thêm `--accept MIGRATION` hoặc `--accept LOSS`.

Không muốn tự viết thì chọn **Từ mẫu có sẵn** ở trang **Mô hình**, hoặc để AI soạn bản nháp ([Kết nối Agent](../04_operate/OPERATIONS.md#kết-nối-agent-soạn-mô-hình)).
Cách viết đầy đủ ở [`MODEL.md`](../02_build/MODEL.md).

## Bước 3. Tạo người dùng và gán vai

Ở trang **Người dùng**, bấm **Tạo người dùng**, điền tên đăng nhập và họ tên.
Mật khẩu tạm chỉ hiện một lần; người đó phải đổi nó ở lần đăng nhập đầu.
Mở người dùng vừa tạo và gán vai ở mục **Order approval**: `REQUESTER` cho người nộp, `APPROVER` cho người duyệt.

## Bước 4. Dùng

Người nộp mở `http://localhost:9080/`, đăng nhập, vào **Đơn đặt hàng**, bấm **Tạo mới**, điền rồi **Lưu**.
Người duyệt đăng nhập, mở hồ sơ trong **Hộp việc** và bấm **Duyệt**, **Từ chối** hoặc **Yêu cầu bổ sung**.
Lịch sử ghi lại ai làm gì, lúc nào.

Chỉ muốn xem thử: `dxos demo` áp dụng mô hình Một cửa sinh viên kèm tài khoản và hồ sơ mẫu.

## Gặp lỗi

| Dấu hiệu | Cách sửa |
|---|---|
| `dxos apply` bị từ chối | Đọc `dxos plan`; chấp nhận mức thay đổi bằng `--accept`; tệp sai thì `dxos lint` chỉ dòng và cột |
| `/console` trả 404 | DX-OS đang ở chế độ chỉ lõi: `dxos start --full` |
| `dxos start` bị ngắt hoặc báo cổng bị chiếm | Chạy lại `dxos start`; `dxos doctor` nêu khóa cần đổi trong `deploy/.env` |
| Không rõ dịch vụ nào hỏng | `dxos status`, rồi `dxos logs <dịch vụ>` |

Còn lại xem [xử lý sự cố](../04_operate/OPERATIONS.md#ứng-phó-sự-cố); toàn bộ lệnh `dxos` ở [`OPERATIONS.md`](../04_operate/OPERATIONS.md#cài-đặt-và-lệnh-dxos).

## Đọc tiếp

- [`CONNECT.md`](./CONNECT.md): nối DX-OS vào ứng dụng bạn đã có.
- [`MODEL.md`](../02_build/MODEL.md): viết mô hình của riêng bạn.
- [`INTEGRATIONS.md`](../03_integrate/INTEGRATIONS.md#webhook-sự-kiện): nhận thông báo khi hồ sơ đổi.
