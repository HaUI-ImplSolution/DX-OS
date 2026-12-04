# Dịch vụ soạn mô hình

Dịch vụ Node.js soạn tệp mô hình bằng AI thay cho một quản trị viên.
Nó không giữ dữ liệu: bản nháp nằm ở lõi, người áp dụng bản nháp trên bảng điều khiển.
Nó chạy ở cả chế độ full và core, và lỗi của nó chỉ cảnh báo, không giữ nền tảng.
Nền tảng không kèm và không bắt buộc một mô hình ngôn ngữ hay dịch vụ LLM nào.

## Đường đi của một lời gọi

1. Dịch vụ nhận token có audience là client của nó (`dxos-authoring`), cấp cho ứng dụng web (`dxos-web`) hoặc client Agent (`dxos-agent`), của tài khoản có vai `ADMIN`.
2. Mỗi lời gọi tới lõi, nó đổi token đó lấy token `dxos-api` (token exchange, RFC 8693), dùng một lần và không giữ lại.
3. Lõi giới hạn token có `azp` là `dxos-authoring` vào danh sách API soạn: không áp dụng, không bỏ nháp, không đọc hồ sơ hay tài khoản.

Client của dịch vụ và client Agent trong Keycloak chưa được tạo tự động, nên chưa người dùng nào gọi được dịch vụ.
Khi chưa có client, dịch vụ vẫn healthy và trả `ERR_NOT_CONFIGURED` cho lời gọi cần tới lõi.

## Công cụ soạn

`src/tools/authoring.ts` giữ một danh sách công cụ, mỗi công cụ có tên, mô tả và JSON Schema của tham số.

| Công cụ | Làm gì |
|---|---|
| `read_spec` | JSON Schema của tệp mô hình và [`docs/MODEL.md`](../docs/MODEL.md) đóng trong image |
| `list_models`, `read_model` | Mô hình đang chạy và tệp của một phiên bản |
| `list_families`, `list_templates`, `read_template` | Họ quy trình và mẫu có sẵn |
| `check_model`, `show_process` | Kiểm tệp, xem kế hoạch áp dụng và quy trình; không đổi gì |
| `list_drafts`, `read_draft` | Bản nháp đã lưu |
| `save_draft`, `update_draft` | Lưu và sửa bản nháp; nguồn `console` hay `agent` lấy theo token, không theo tham số |

## API

| Đường dẫn | Xác thực | Trả về |
|---|---|---|
| `GET /authoring-api/v1/features` | Không | `enabled`; `ready` đúng khi đã có secret của client |
| `GET /authoring-api/v1/me` | Bearer | Người gọi, nguồn và số mô hình đọc được từ lõi bằng token đã đổi |
| `GET /authoring-api/v1/openapi.json` | Bearer | OpenAPI của dịch vụ |

## Cấu hình

Compose đặt sẵn mọi biến; cài đặt chỉ cần đổi `AUTHORING_CLIENT_ID` khi muốn tên client khác.
Secret của client do `authoring-init` sinh một lần ở `deploy/data/authoring/private/client.secret`.

## Phát triển

```bash
cd authoring
npm ci --ignore-scripts
npm test
```

`npm test` build, đối chiếu danh sách mã nhúng với gói đã cài (`scripts/bundled.mjs check`) rồi chạy test với một dịch vụ định danh và một lõi giả.

## Giấy phép

Mã theo Apache-2.0.
Gói máy chủ MCP mang sẵn mã của một số thư viện trong tệp của nó: danh sách ở `licenses/bundled.json`, văn bản giấy phép ở `licenses/THIRD-PARTY-ASSETS.txt`.
Nâng gói MCP mà mã nhúng đổi thì `npm test` và bước build image báo lỗi cho tới khi cập nhật hai tệp đó và `sbom/authoring.cdx.json`.
