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

- Secret chỉ hiện một lần nên lệnh ghi thẳng vào `.env`, không in ra màn hình.
  Đừng đưa `.env` vào git.
- Chạy lại lệnh thì secret đã có được giữ nguyên.
  Mất secret thì thêm `--rotate` để cấp secret mới; secret cũ ngừng dùng được.
- `DXOS_BASE_URL` mặc định là `http://host.docker.internal:9080`; ứng dụng ở máy khác thì thêm `--base-url`.
- Trong WSL2, đặt thư mục ứng dụng trong ổ của WSL (ví dụ dưới `~`), không phải `/mnt/c`, vì ổ Windows không giữ được quyền `600` của `.env`.

Muốn đăng ký bằng giao diện: **Tích hợp** → **Ứng dụng ngoài** → **Đăng ký ứng dụng** trong Console, rồi tự chép `clientId` và secret vào `.env`.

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

`env_file` đưa biến vào container; `extra_hosts` cho container trên Linux gọi được `host.docker.internal`.
Tên biến do ứng dụng của bạn tự đặt, DX-OS không đọc chúng.

Kiểm tra:

```bash
# container tới được DX-OS: phải in 200
docker run --rm --add-host host.docker.internal:host-gateway curlimages/curl -s -o /dev/null -w "%{http_code}\n" http://host.docker.internal:9080/realms/dxos/.well-known/openid-configuration

# client đăng nhập và gọi được API: phải in "works"
dxos client test order_approval-requester
```

## Bước 3. Gọi DX-OS từ mã của ứng dụng

Lấy token bằng client của vai cần dùng.
Token sống khoảng 5 phút; giữ lại để dùng lại và lấy token mới khi gặp `401`.

```bash
curl -fsS \
  --data-urlencode grant_type=client_credentials \
  --data-urlencode "client_id=$DXOS_REQUESTER_CLIENT_ID" \
  --data-urlencode "client_secret=$DXOS_REQUESTER_CLIENT_SECRET" \
  "$DXOS_BASE_URL/realms/dxos/protocol/openid-connect/token"
```

Lấy `access_token` trong JSON trả về rồi gọi API kèm `Authorization: Bearer <token>`.

**Tạo hồ sơ** bằng token của `REQUESTER`:

```bash
curl -fsS -X POST "$DXOS_BASE_URL/api/v1/data/order_approval/order_request" \
  -H "Authorization: Bearer $REQUESTER_TOKEN" \
  -H "Idempotency-Key: order-0001" \
  -H "Content-Type: application/json" \
  -d '{"title": "Mua 10 màn hình", "amount": 50000000}'
```

Kết quả có `data.id` là mã hồ sơ, trạng thái `submitted`.
`Idempotency-Key` là khóa bạn đặt cho mỗi yêu cầu nghiệp vụ; gửi lại cùng khóa thì không tạo hồ sơ thứ hai.

**Duyệt** bằng token của `APPROVER`:

```bash
curl -fsS -X POST "$DXOS_BASE_URL/api/v1/data/order_approval/order_request/<id>/actions/approve" \
  -H "Authorization: Bearer $APPROVER_TOKEN" \
  -H "Content-Type: application/json" -d '{}'
```

Từ chối hoặc trả lại thì gọi `reject` hoặc `return` kèm lý do: `-d '{"note": "Thiếu báo giá"}'`.
Trạng thái chỉ đổi qua `actions`, không sửa trực tiếp trường `status`.

Đọc hồ sơ: `GET .../order_request/<id>`; lịch sử: `GET .../order_request/<id>/events`.
Trường và hành động của mô hình nằm trong OpenAPI riêng của nó, `GET /api/v1/meta/models/order_approval/openapi`; dùng nó để sinh client thay vì viết tay.

## Bước 4. Biết khi hồ sơ đổi (không bắt buộc)

- **Hỏi lại:** gọi `GET` hồ sơ hoặc danh sách, ví dụ `?filter.status=approved`; cách đơn giản nhất.
- **Webhook:** DX-OS gọi vào địa chỉ của ứng dụng mỗi khi hồ sơ đổi, kèm chữ ký.
  Cách khai ở [`INTEGRATIONS.md`](../03_integrate/INTEGRATIONS.md#webhook-sự-kiện).

## Gặp lỗi

| Dấu hiệu | Cách sửa |
|---|---|
| Container không tới được DX-OS (`curl` in `000`) | Thêm `extra_hosts` như bước 2 và dùng `http://host.docker.internal:9080`; ứng dụng ở máy khác thì đặt `PUBLIC_HOST` rồi sửa `DXOS_BASE_URL` thành `http://<PUBLIC_HOST>:9080` |
| Đăng nhập báo `401` hoặc "Invalid client credentials" | `clientId` phải có dạng `dxos-app-<tên>`; kiểm bằng `dxos client test <tên>`; mất secret thì `dxos client rotate <tên>` |
| Gọi API báo `401` | Token hết hạn: lấy token mới rồi gọi lại |
| Gọi API báo `400` | Thiếu trường bắt buộc, hoặc `reject` và `return` không kèm `note` |
| Gọi API báo `403` | Client của vai này không được làm việc đó: dùng client đúng vai, đừng thử lại cùng lời gọi |
| Gọi API báo `409` | Hồ sơ không ở trạng thái cho hành động này, hoặc `Idempotency-Key` đã dùng cho nội dung khác: đọc lại hồ sơ, dùng khóa mới cho yêu cầu mới |

Lệnh quản lý client (`dxos client list`, `test`, `rotate`, `remove`) ở [`OPERATIONS.md`](../04_operate/OPERATIONS.md#cài-đặt-và-lệnh-dxos).

## Đọc tiếp

- [`EXTENSIONS.md`](../03_integrate/EXTENSIONS.md#dịch-vụ-riêng-gọi-api): kiểm thử, đóng gói và nâng cấp ứng dụng gọi API.
- [`API.md`](../03_integrate/API.md): các đường dẫn của API.
