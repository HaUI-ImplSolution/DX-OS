# Dịch vụ soạn mô hình

Dịch vụ Node.js soạn tệp mô hình bằng AI thay cho một quản trị viên.
Nó không giữ dữ liệu: bản nháp nằm ở lõi, người áp dụng bản nháp trên bảng điều khiển hoặc bằng lệnh `dxos`.
Nó chạy ở cả chế độ full và core, và lỗi của nó chỉ cảnh báo, không giữ nền tảng.
Nền tảng không kèm và không bắt buộc một mô hình ngôn ngữ hay dịch vụ LLM nào.

## Đường đi của một lời gọi

1. Dịch vụ nhận token có audience là client của nó (`dxos-authoring`), cấp cho ứng dụng web (`dxos-web`) hoặc client Agent (`dxos-agent`), của tài khoản có vai `ADMIN`.
2. Mỗi lời gọi tới lõi, nó đổi token đó lấy token `dxos-api` (token exchange, RFC 8693), dùng một lần và không giữ lại.
3. Lõi giới hạn token có `azp` là `dxos-authoring` vào danh sách API soạn: không áp dụng, không bỏ nháp, không đọc hồ sơ hay tài khoản.

`authoring-sso` đăng ký hai client vào Keycloak lúc khởi động bằng [`deploy/lib/authoring-sso.sh`](../deploy/lib/authoring-sso.sh):

| Client | Loại | Quyền |
|---|---|---|
| `dxos-authoring` | Bí mật, chỉ đổi token | Audience `dxos-api`, chỉ mang vai realm `ADMIN` |
| `dxos-agent` | Công khai, Authorization Code + PKCE, hỏi người dùng đồng ý, callback localhost cổng cố định, phiên offline | Audience chỉ là `dxos-authoring`, chỉ mang vai realm `ADMIN` |

Client đã có mà không do DX-OS quản lý thì không bị sửa.
Khi Keycloak chưa nhận client, dịch vụ vẫn healthy; lời gọi cần tới lõi bị từ chối.

## MCP

`/mcp` phục vụ [Model Context Protocol](https://modelcontextprotocol.io) qua streamable HTTP, không giữ phiên: mỗi yêu cầu mang token riêng.
Yêu cầu thiếu token nhận 401 kèm đường dẫn metadata (RFC 9728), từ đó Agent tìm tới Keycloak (RFC 8414).
Yêu cầu từ trang web khác nguồn bị từ chối.
Cách nối Agent ở [`docs/OPERATIONS.md`](../docs/OPERATIONS.md#kết-nối-agent-soạn-mô-hình).

## Công cụ soạn

`src/tools/authoring.ts` giữ một danh sách công cụ, mỗi công cụ có tên, mô tả và JSON Schema của tham số.
Qua MCP, kết quả về bản nháp có thêm `reviewUrl`, đường dẫn màn xem lại trên bảng điều khiển.
Ở chế độ lõi (`AUTHORING_WEB_MODE=core`) thay bằng `reviewCommand`, lệnh `dxos` xem bản nháp.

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
| `POST /mcp` | Bearer | Máy chủ MCP với các công cụ soạn |
| `GET /.well-known/oauth-protected-resource[/mcp]` | Không | Nơi Agent đăng nhập |

## Cấu hình

Compose đặt sẵn mọi biến; ba biến một bản cài có thể đổi ghi ở [`docs/OPERATIONS.md`](../docs/OPERATIONS.md#kết-nối-agent-soạn-mô-hình).
Secret của client do `authoring-init` sinh một lần ở `deploy/data/authoring/private/client.secret`; mô tả hai client nằm ở `deploy/data/authoring/sso/`.

## Phát triển

```bash
cd authoring
npm ci --ignore-scripts
npm test
```

`npm test` build, đối chiếu danh sách mã nhúng với gói đã cài (`scripts/bundled.mjs check`) rồi chạy test với một dịch vụ định danh và một lõi giả, gồm client MCP mã mở.
`python3 e2e/api/check_agent.py` kiểm đăng nhập và MCP trên stack đang chạy.

## Giấy phép

Mã theo Apache-2.0.
Gói máy chủ MCP mang sẵn mã của một số thư viện trong tệp của nó: danh sách ở `licenses/bundled.json`, văn bản giấy phép ở `licenses/THIRD-PARTY-ASSETS.txt`.
Nâng gói MCP mà mã nhúng đổi thì `npm test` và bước build image báo lỗi cho tới khi cập nhật hai tệp đó và `sbom/authoring.cdx.json`.
