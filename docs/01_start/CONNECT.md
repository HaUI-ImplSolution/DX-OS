# Nối ứng dụng của bạn vào DX-OS

Trang này dành cho ứng dụng đã chạy trong Docker Compose và cần tạo, đọc, duyệt hồ sơ qua API của DX-OS.
Bạn cài DX-OS cạnh ứng dụng, rồi thêm vài biến để ứng dụng gọi được nó.
Muốn nối bằng webhook hay giao diện riêng thì xem [chọn cách nối](../03_integrate/README.md).
Ví dụ chạy được: [`examples/order_approval`](../../examples/order_approval/README.md).

## Chuẩn bị

Cài DX-OS và áp dụng mô hình theo [`QUICKSTART.md`](./QUICKSTART.md), bước 1 và 2, trên máy chạy ứng dụng.
Ví dụ dưới đây dùng mô hình `order_approval` của trang đó.
Ứng dụng ở máy khác thì đặt `PUBLIC_HOST` trong `~/.dxos/deploy/.env` thành IP hoặc tên máy chủ trước lần `dxos start` đầu tiên, xem [`OPERATIONS.md`](../04_operate/OPERATIONS.md#biến-cấu-hình-env).

## Bước 1. Cấp tài khoản máy cho ứng dụng

Mỗi tài khoản máy (client) giữ đúng một vai.
Chạy trong thư mục có `docker-compose.yml` của ứng dụng:

```bash
dxos connect order_approval --role REQUESTER --role APPROVER
```

`order_approval` là `name` của mô hình đã áp dụng, `--role` là tên một vai trong mô hình đó.
Lệnh đăng ký một client cho mỗi vai và ghi vào `.env` ở thư mục hiện tại ba loại biến: `DXOS_BASE_URL`, `DXOS_<VAI>_CLIENT_ID` và `DXOS_<VAI>_CLIENT_SECRET`.
Rồi nó đăng nhập thử và gọi API để chắc client dùng được.

- Chạy lại lệnh thì secret đã có được giữ nguyên.
- Mất secret thì thêm `--rotate` để cấp secret mới; secret cũ ngừng dùng được.
- `DXOS_BASE_URL` mặc định là `http://host.docker.internal:9080`; ứng dụng ở máy khác thì thêm `--base-url` là địa chỉ đặt ở `PUBLIC_HOST`.

> [!IMPORTANT]
> Secret chỉ hiện một lần nên lệnh ghi thẳng vào `.env`, không in ra màn hình.
> Đừng đưa `.env` vào git.

> [!WARNING]
> Trong WSL2, đặt thư mục ứng dụng trong ổ của WSL (ví dụ dưới `~`), không phải `/mnt/c`, vì ổ Windows không giữ được quyền `600` của `.env`.

> [!TIP]
> Muốn đăng ký bằng giao diện: **Tích hợp** → **Ứng dụng ngoài** → **Đăng ký ứng dụng** trong Console, rồi tự chép `clientId` và secret vào `.env`.

## Bước 2. Đưa biến vào container

Trong `docker-compose.yml`, thêm vào service của ứng dụng:

```yaml
services:
  my-app:
    image: my-app:latest
    env_file: .env
    extra_hosts:
      - "host.docker.internal:host-gateway"
```

- `env_file` đưa biến vào container.
- `extra_hosts` cho container trên Linux gọi được `host.docker.internal`.
- Tên biến do ứng dụng của bạn tự đặt, DX-OS không đọc chúng.

Kiểm tra:

```bash
# container tới được DX-OS: phải in 200
docker run --rm --add-host host.docker.internal:host-gateway curlimages/curl -s -o /dev/null -w "%{http_code}\n" http://host.docker.internal:9080/realms/dxos/.well-known/openid-configuration

# client đăng nhập và gọi được API: phải in "works"
dxos client test order_approval-requester
```

## Bước 3. Gọi DX-OS từ mã của ứng dụng

Lấy token bằng client của vai cần dùng và tạo hồ sơ như ở [Xác thực](../03_integrate/AUTH.md#gọi-api): trang đó có ví dụ bằng curl, Python, Node.js, Java và PHP.
Kết quả của lệnh tạo có `data.id` là mã hồ sơ, trạng thái `submitted`.

**Duyệt** bằng token của `APPROVER`:

```bash
curl -fsS -X POST "$DXOS_BASE_URL/api/v1/data/order_approval/order_request/<id>/actions/approve" \
  -H "Authorization: Bearer $APPROVER_TOKEN" \
  -H "Content-Type: application/json" -d '{}'
```

| Muốn | Gọi |
|---|---|
| Từ chối hoặc trả lại | `reject` hoặc `return` kèm lý do, ví dụ `-d '{"note": "Thiếu báo giá"}'` |
| Đọc hồ sơ | `GET .../order_request/<id>` |
| Đọc lịch sử | `GET .../order_request/<id>/events` |
| Biết trường và hành động của mô hình | `GET /api/v1/meta/models/order_approval/openapi`; dùng để sinh client thay vì viết tay |

> [!NOTE]
> Trạng thái chỉ đổi qua `actions` ([API dữ liệu](../03_integrate/DATA.md#sửa-hồ-sơ)).

## Bước 4. Biết khi hồ sơ đổi (không bắt buộc)

- **Hỏi lại:** gọi `GET` hồ sơ hoặc danh sách, ví dụ `?filter.status=approved`; cách đơn giản nhất.
- **Webhook:** DX-OS gọi vào địa chỉ của ứng dụng mỗi khi hồ sơ đổi, kèm chữ ký.
  Cách khai ở [`INTEGRATIONS.md`](../03_integrate/INTEGRATIONS.md#webhook-sự-kiện).

## Gặp lỗi

| Dấu hiệu | Cách sửa |
|---|---|
| Container không tới được DX-OS (`curl` in `000`) | Thêm `extra_hosts` như bước 2 và dùng `http://host.docker.internal:9080`; ứng dụng ở máy khác thì đặt `PUBLIC_HOST` rồi sửa `DXOS_BASE_URL` thành `http://<PUBLIC_HOST>:9080` |
| Đăng nhập báo `401` hoặc "Invalid client credentials" | `clientId` phải có dạng `dxos-app-<tên>`; kiểm bằng `dxos client test <tên>`; mất secret thì `dxos client rotate <tên>` |

Lỗi khi gọi API (`400`, `401`, `403`, `409`, `429`) ở [Mã lỗi và giới hạn tốc độ](../03_integrate/ERRORS.md).

Lệnh quản lý client (`dxos client list`, `test`, `rotate`, `remove`) ở [`OPERATIONS.md`](../04_operate/OPERATIONS.md#cài-đặt-và-lệnh-dxos).

## Đọc tiếp

- [`EXTENSIONS.md`](../03_integrate/EXTENSIONS.md#dịch-vụ-riêng-gọi-api): kiểm thử, đóng gói và nâng cấp ứng dụng gọi API.
- [`API.md`](../03_integrate/API.md): các đường dẫn của API.
