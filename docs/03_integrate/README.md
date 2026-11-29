# Tích hợp ứng dụng của bạn với DX-OS

Bạn đã có phần mềm riêng và muốn DX-OS giữ phần hồ sơ, quyền, quy trình duyệt và lịch sử cho nó.
DX-OS chạy cạnh phần mềm của bạn; phần mềm của bạn nối vào bằng API và sự kiện, không cần sửa mã lõi.
Trang này giúp chọn cách nối và liệt kê việc phải làm ở phía bạn; chi tiết từng cách nằm ở các tài liệu được trỏ tới.

## Chọn cách nối

| Bạn muốn | Cách nối | Phải code | Đọc |
|---|---|---|---|
| Phần mềm của bạn tạo, đọc hồ sơ và chuyển trạng thái | Tài khoản máy giữ đúng một vai, gọi API chung | Lấy token, gọi API | [Nối ứng dụng vào DX-OS](../01_start/CONNECT.md), [Dịch vụ riêng gọi API](./EXTENSIONS.md#dịch-vụ-riêng-gọi-api) |
| Biết khi hồ sơ đổi | Hỏi lại API, hoặc webhook có chữ ký | Một đầu nhận webhook nếu dùng webhook | [Bên nhận webhook](./EXTENSIONS.md#bên-nhận-webhook), [Webhook sự kiện](./INTEGRATIONS.md#webhook-sự-kiện) |
| Chặn một hành động theo quy tắc của phần mềm bạn | Khóa `check` của hành động | Một dịch vụ trả lời đồng ý hoặc từ chối | [Kiểm tra trước khi chuyển trạng thái](./INTEGRATIONS.md#kiểm-tra-trước-khi-chuyển-trạng-thái) |
| Giao diện riêng, ở tên miền riêng, người dùng đăng nhập bằng tài khoản DX-OS | Public client, Authorization Code và PKCE | Đăng nhập OIDC trong giao diện | [Giao diện ngoài](./EXTENSIONS.md#giao-diện-ngoài) |
| Đưa người duyệt sang giao diện web của DX-OS | Liên kết tới `webUrl` của hồ sơ | Không | [Liên kết sang giao diện web](./EXTENSIONS.md#liên-kết-sang-giao-diện-web-của-dx-os) |
| Nạp dữ liệu có sẵn | `dxos import` từ tệp CSV | Không | [Nhập hồ sơ từ tệp CSV](../04_operate/OPERATIONS.md#nhập-hồ-sơ-từ-tệp-csv) |
| Nhận số đo từ thiết bị | Cầu nối MQTT tùy chọn | Thiết bị publish lên broker | [Cầu nối MQTT](./INTEGRATIONS.md#cầu-nối-mqtt-tùy-chọn) |
| Đưa dữ liệu sang kho hoặc công cụ báo cáo | Hồ dữ liệu, hoặc kết nối chỉ đọc | Không | [Hồ dữ liệu](./INTEGRATIONS.md#hồ-dữ-liệu), [`REPORTING.md`](./REPORTING.md) |
| Kiểm chứng lịch sử không bị sửa lén | Đọc dòng sự kiện, giữ `hash` ở ngoài | Một script đọc và so | [Lịch sử chống sửa](./INTEGRATIONS.md#lịch-sử-chống-sửa) |
| Cho người dùng sẵn có đăng nhập và có quyền riêng | Tài khoản DX-OS, hoặc nhà cung cấp ngoài qua Keycloak | Tùy tình huống | [Nối với người dùng và hệ định danh sẵn có](#nối-với-người-dùng-và-hệ-định-danh-sẵn-có) |
| Không muốn code | Người dùng làm việc trên giao diện web của DX-OS | Không | [Bắt đầu nhanh](../01_start/QUICKSTART.md) |

Các cách ghép được với nhau.
Trường hợp thường gặp nhất là dòng đầu cộng dòng hai: phần mềm gọi API để tạo hồ sơ và nhận webhook khi hồ sơ được duyệt.

## Việc phải làm ở phía bạn

Với cách nối phổ biến (phần mềm của bạn gọi API, tùy chọn nhận webhook):

1. **Chuyển nghiệp vụ thành tệp mô hình.**
   Liệt kê hồ sơ có những trường nào, ai được làm gì, hồ sơ đi qua những bước nào, rồi viết thành tệp mô hình hoặc để AI soạn bản nháp.
   Cách viết ở [`MODEL.md`](../02_build/MODEL.md).
2. **Cài DX-OS cạnh phần mềm và áp dụng mô hình:** `dxos start`, rồi `dxos plan` và `dxos apply`.
3. **Cấp tài khoản máy cho phần mềm:** `dxos connect <mô hình> --role <VAI>`.
   Lệnh ghi `DXOS_BASE_URL`, client id và secret vào `.env` của phần mềm.
4. **Đưa `.env` vào container của phần mềm** bằng `env_file` và `extra_hosts`.
5. **Viết mã gọi API:** lấy token, rồi tạo hồ sơ và gọi hành động bằng token đó.
   Tên biến do phần mềm của bạn tự đặt, DX-OS không đọc chúng.
   Cần client cho một ngôn ngữ thì sinh từ OpenAPI của mô hình: `GET /api/v1/meta/models/<mô hình>/openapi`.
6. **Xử lý lỗi đúng cách:** lấy token mới khi gặp `401`, không thử lại khi gặp `403`, đọc lại hồ sơ khi gặp `409`, chờ rồi gọi lại khi gặp `429`.
   Bảng đầy đủ ở [Gọi dữ liệu và quy trình](./EXTENSIONS.md#3-gọi-dữ-liệu-và-quy-trình).
7. **Nhận sự kiện (tùy chọn):** khai đích webhook, viết đầu nhận kiểm chữ ký `X-Dxos-Signature` và khử trùng theo `eventId`.
8. **Kiểm thử và đóng gói:** các tình huống cần kiểm ở [Chạy local và kiểm thử](./EXTENSIONS.md#4-chạy-local-và-kiểm-thử), cách nâng cấp ở [Đóng gói và nâng cấp](./EXTENSIONS.md#5-đóng-gói-và-nâng-cấp).

Bước 3 và 4 đi bằng lệnh và ví dụ từng dòng ở [Nối ứng dụng vào DX-OS](../01_start/CONNECT.md).

## Quyết định trước khi viết mã

- **Ai là người thực hiện.**
  Tài khoản máy giữ đúng một vai của một mô hình, phù hợp cho phần mềm tự động làm việc theo một vai.
  Khi từng người thật phải có quyền riêng và để lại dấu vết riêng thì họ đăng nhập bằng tài khoản DX-OS (giao diện của DX-OS, hoặc giao diện của bạn qua public client).
  Chi tiết ở [Nối với người dùng và hệ định danh sẵn có](#nối-với-người-dùng-và-hệ-định-danh-sẵn-có).
- **Nơi giữ sự thật của hồ sơ.**
  Hồ sơ nằm ở DX-OS; phần mềm của bạn đọc và ghi qua API, không ghi thẳng vào PostgreSQL và không đổi cột `status` ngoài `actions`.
  Nếu phần mềm cũ vẫn giữ bản sao, coi bản sao đó là dữ liệu dẫn xuất và đồng bộ từ sự kiện.
- **Mô hình đổi thì tích hợp phải kiểm lại.**
  OpenAPI sinh từ phiên bản mô hình đang chạy; sinh lại client và chạy lại kiểm thử sau mỗi lần áp dụng mô hình mới.

## Nối với người dùng và hệ định danh sẵn có

Danh tính nằm ở Keycloak (realm `dxos`); mật khẩu chỉ lưu ở đó.
Vai và đơn vị của mô hình gán cho từng tài khoản ở trang **Người dùng** của Console.
Phần mềm cũ của bạn thuộc một trong ba tình huống:

| Tình huống | Cách làm |
|---|---|
| Phần mềm tự làm việc, DX-OS không cần biết từng người | Dùng tài khoản máy. DX-OS thấy một tác nhân là client của vai đó. Cần ghi người thật của phần mềm cũ thì khai trong mô hình một trường `text` giữ mã người dùng của phần mềm cũ; đó là dữ liệu của bạn, DX-OS không kiểm |
| Từng người thật phải có quyền và dấu vết riêng | Tạo tài khoản DX-OS cho từng người, gán vai và đơn vị. Họ đăng nhập ở giao diện của DX-OS, hoặc ở giao diện của bạn qua [public client](./EXTENSIONS.md#giao-diện-ngoài). Chủ sở hữu hồ sơ là `sub` của token |
| Người dùng đã đăng nhập bằng hệ có sẵn (OIDC, SAML, LDAP) | Cấu hình nhà cung cấp ngoài ở Keycloak Admin Console; chính sách mật khẩu và MFA do Keycloak quản lý ([`OPERATIONS.md`](../04_operate/OPERATIONS.md#quản-trị-người-dùng)) |

Cần lưu ý:

- Tài khoản tạo ở Console, hoặc bằng `POST /api/v1/users`; API người dùng cần token `ADMIN`, còn client của ứng dụng gọi vào nhận `403`.
  Một script đồng bộ người dùng từ phần mềm cũ phải dùng tài khoản `ADMIN`.
- Vai `ADMIN` của nền tảng không cấp được ở trang **Người dùng**; cấp ở Keycloak Admin Console ([`OPERATIONS.md`](../04_operate/OPERATIONS.md#keycloak-admin-console)).
- Với nhà cung cấp ngoài, DX-OS không kèm cấu hình hay bài kiểm riêng; việc cấu hình và kiểm là của người triển khai.
  Vai và đơn vị của mô hình vẫn gán ở trang **Người dùng**.
- Đổi nhóm (đơn vị) của một người chỉ có hiệu lực khi họ lấy token mới.

## Quy tắc áp dụng cho mọi cách nối

- Một client giữ một vai; không đưa secret vào image, repository, URL hay log.
- Gửi `Idempotency-Key` khi tạo hồ sơ và khi gọi hành động có thể bị thử lại.
- Giao diện chạy trong trình duyệt không bao giờ giữ secret và không dùng `client_credentials`.
- Truyền `X-Request-Id` để đối chiếu log giữa các bên.

Danh sách đầy đủ ở [Nguyên tắc chung](./EXTENSIONS.md#nguyên-tắc-chung).

## Ví dụ chạy được

| Ví dụ | Minh họa |
|---|---|
| [`examples/order_approval`](../../examples/order_approval/README.md) | Ứng dụng nhỏ trong Docker Compose: lấy token, tạo hồ sơ, duyệt |
| [`examples/appliance-store`](../../examples/appliance-store/README.md) | Ứng dụng bán hàng thật, phần lớn thao tác ở Console |
| [`examples/itot-simulator`](../../examples/itot-simulator/README.md) | Dịch vụ ngoài tạo hồ sơ từ số đo, qua API hoặc MQTT |
| [`examples/history-witness`](../../examples/history-witness/README.md) | Bên ngoài đọc dòng sự kiện và kiểm lịch sử chống sửa |

## Giới hạn hiện tại

- Chưa có SDK đóng gói sẵn; client sinh từ OpenAPI của mô hình.
- Trang riêng hoặc thành phần form trong web của DX-OS cần sửa mã nguồn và dựng lại image frontend.
- Mức hỗ trợ của từng điểm mở rộng ở [bảng đầu `EXTENSIONS.md`](./EXTENSIONS.md#mức-hỗ-trợ-hiện-tại).
