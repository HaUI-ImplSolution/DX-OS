# Plan thực hiện: Phase 16

Plan tổng quan theo từng work package (WP).
Việc chi tiết nằm ở [`02_CHECKLIST.md`](./02_CHECKLIST.md).
Thứ tự làm: Spec → Swagger → Code.

## Nhánh và pull request

- Nhánh chung của phase là `phase/16-model-authoring`, tách từ `Khuong/main`.
- Mỗi WP là một nhánh con tách từ nhánh phase và một pull request vào nhánh phase.
- WP sau tách từ nhánh phase sau khi WP nó phụ thuộc đã merge.
- Mỗi WP có một issue, WP16-01 đến WP16-10 lần lượt là #471 đến #480; nhánh con đặt `<type>/<issue#>-<slug>`, commit nhắc `#N`.
- Phần chạy với máy chủ suy luận mã mở và mô hình mở của WP16-07 có issue riêng, #489.
- Pull request con ghi `Refs #N`; merge xong thì đóng issue bằng tay kèm bình luận kết quả, vì GitHub chỉ tự đóng khi merge vào `main`.
- Commit và push chỉ khi user ra lệnh cho lần đó.
- Pull request vào nhánh phase không có CI, nên trước mỗi lần xin merge chạy tại máy: format, compile, `tsc`, test của phần đụng tới, các script `.github/scripts/check_*.py` liên quan; chạy trọn bộ để CI lo.
- Sau khi WP16-01 merge, mở một pull request nháp từ nhánh phase vào `Khuong/main`: mỗi lần một nhánh con merge vào, CI chạy trên cả phase mà không phải sửa workflow.
- Pull request đó chỉ chuyển sang sẵn sàng merge khi đóng phase.

## Giấy phép và chuẩn mở

Áp dụng cho mọi WP.

**Quy tắc**

- Mọi mã, thư viện trực tiếp và kéo theo, công cụ build và kiểm thử, image, dữ liệu và mô hình thêm vào đều theo giấy phép được OSI công nhận; dữ liệu theo tiêu chuẩn ở mục "Cam kết nguồn mở" của `docs/dynamic-core/README.md`.
- Thư viện mới chỉ nhận giấy phép dễ dãi (MIT, Apache-2.0, BSD, ISC); loại khác thì dừng lại hỏi user.
- Phase không thêm dòng nào vào `.github/licenses/dependency-exceptions.json`.
- Trước khi thêm một thư viện: liệt kê cả cây phụ thuộc kèm phiên bản, giấy phép, script cài đặt, và nêu lý do cần; user đồng ý rồi mới thêm.
- Phiên bản ghim chính xác, có lockfile, cài bằng `npm ci --ignore-scripts`.
- Ưu tiên thư viện đã có trong repo; gọi LLM bằng `fetch`, không thêm SDK của hãng.
- Image của dịch vụ mới dùng đúng image nền Node đang ghim cho trợ lý.
- Mọi tệp mới có dòng SPDX; văn bản giấy phép đi cùng image.
- Chuẩn giao tiếp dùng đặc tả công khai: MCP, OAuth 2.1 (bản thảo IETF), PKCE (RFC 7636), metadata (RFC 8414, RFC 9728), token exchange (RFC 8693), OpenAPI.
- API kiểu OpenAI-compatible là giao diện phổ biến trên thực tế, không phải chuẩn của tổ chức tiêu chuẩn; tài liệu ghi đúng như vậy.

**Phần mềm và dịch vụ bên ngoài**

- Sản phẩm không kèm, không mặc định và không bắt buộc một mô hình hay dịch vụ LLM nào.
- Claude Code là phần mềm đóng của người dùng: được hỗ trợ như một client MCP, không nằm trong bản phát hành, không là công cụ kiểm bắt buộc.
- Kiểm MCP tự động bằng client mã mở (`@modelcontextprotocol/client`, Apache-2.0, chỉ dùng khi test).
- Hướng hội thoại phải đạt ít nhất một lần với máy chủ suy luận mã mở và mô hình mở tự chạy.
- Mô hình nào được tài liệu nêu tên làm khuyến nghị phải đạt tiêu chuẩn "Mô hình AI" của cam kết, gồm cả dữ liệu huấn luyện; chưa có mô hình đạt thì tài liệu không khuyến nghị tên.
- Bộ đề mẫu do thành viên đội viết, chỉ dùng để đo, không dùng để huấn luyện.

**Cây thư viện dự kiến của `authoring/`**

| Thư viện trực tiếp | Phiên bản | Giấy phép | Ghi chú |
|---|---|---|---|
| `@modelcontextprotocol/server` | 2.4.0 | gói khai Apache-2.0 | Kéo `@modelcontextprotocol/core` 2.4.0 và `zod` (MIT) |
| `@modelcontextprotocol/node` | 2.1.2 | gói khai Apache-2.0 | Kéo `hono`, `@hono/node-server` (MIT) |
| `fastify`, `@fastify/swagger`, `jose` | như `assistant/` | MIT | Đã có trong repo |

- Cây chạy thật có 63 gói: 51 MIT, 5 BSD-3-Clause, 4 ISC, 3 Apache-2.0; không gói nào có script cài đặt.
- So với bộ thư viện của trợ lý, chỉ thêm 6 tên gói.
- Gói máy chủ MCP mang sẵn trong `dist/` mã của 8 thư viện (MIT, BSD-3-Clause, BSD-2-Clause) mà lockfile không liệt kê; chúng được kê ở `authoring/licenses/bundled.json`, đối chiếu với sourcemap ở mỗi lần test và build.
- Gói `@modelcontextprotocol/sdk` 1.32.2 làm cây thành 143 gói nên không chọn.
- Tệp `LICENSE` của các gói MCP ghi dự án đang chuyển từ MIT sang Apache-2.0, phần đóng góp chưa đổi vẫn là MIT, tài liệu theo CC-BY-4.0; kiểm kê ghi `MIT AND Apache-2.0`, và image bỏ `README.md`, tệp tài liệu duy nhất trong các gói.
- `abstract-logging` 2.0.1 khai giấy phép nhưng không kèm tệp giấy phép; gói này đã có trong cây của trợ lý.
- Thư viện chỉ dùng khi build và test được kiểm kê cùng cách ở WP16-05.

## Thứ tự và phụ thuộc

```
WP16-01 plan và kiểm trước
  ├─ WP16-02 chặn quyền ─ WP16-03 bản nháp ─ WP16-04 xem lại ─┐
  └─ WP16-05 khung dịch vụ ─ WP16-06 MCP và đăng nhập ────────┤
                                                               ├─ WP16-07 hội thoại ─ WP16-08 AI review
                                                               └─ WP16-09 kết nối và thu hồi Agent
WP16-10 tài liệu và đóng phase
```

WP16-06 cần cả WP16-03.
Mốc chạy trọn đầu tiên là WP16-04 cùng WP16-06: soạn bằng Claude Code, xem lại và áp dụng trên Console, không cần khóa LLM.

## WP16-01: Plan và kiểm trước

- Mục tiêu: plan nằm trong nhánh phase, và các giả định có thể làm đổi thiết kế được kiểm trước khi viết mã.

**Hướng làm**

- Đưa thư mục plan này vào pull request đầu.
- Trên stack thử, bằng client tạm:
  - Client Agent tắt full scope: token đổi ở dịch vụ soạn vẫn mang `ADMIN`, token Agent không còn gọi được API tài khoản.
  - Phiên offline hết hạn theo số ngày cấu hình, và Claude Code xin được phiên đó.
  - Route `.well-known` sửa ở APISIX đủ để đăng nhập.
  - `@modelcontextprotocol/server` 2.4.0 nói chuyện được với client MCP mã mở và với Claude Code.

**Kết quả đầu ra**

- Mỗi giả định có kết quả đúng hoặc sai ghi trong pull request; sai thì sửa plan trước khi sang WP16-02.

**Kết quả kiểm** (Keycloak 26.8.2, APISIX 3.11, SDK MCP 2.4.0, Claude Code 2.1.336)

| Giả định | Kết quả |
|---|---|
| Client Agent tắt full scope | Đúng: token Agent chỉ có audience `dxos-authoring`, gọi lõi và API tài khoản nhận 401; token đổi vẫn mang `ADMIN` |
| Quyền của token đổi | Client `dxos-authoring` để full scope thì token đổi gọi được API tài khoản; tắt full scope và chỉ gắn vai `ADMIN` thì còn audience `dxos-api`, API tài khoản 401, API soạn mô hình vẫn 200 |
| Cần giới hạn ở lõi | Đúng: token đổi gọi `/api/v1/users` nhận 200 |
| Phiên offline | Đặt `offline_access` làm scope mặc định của client Agent thì client không xin scope vẫn nhận phiên offline; thời hạn đặt theo từng client bằng `client.offline.session.idle.timeout` |
| Route `.well-known` | Đúng: một route chuyển sang metadata của Keycloak, kèm một dòng khai route công khai trong `render.lua` |
| SDK MCP 2.4.0 | Đúng: client mã mở chạy được giao thức 2026-07-28 và 2025-11-25; Claude Code đăng nhập thẳng vào Keycloak, kết nối và gọi được công cụ |
| Công bố scope | Metadata của dịch vụ cần `scopes_supported`: thiếu mục này thì có client MCP xin mọi scope của realm và bị Keycloak từ chối |

## WP16-02: Giới hạn quyền cho dịch vụ soạn

- Mục tiêu: token đi từ dịch vụ soạn chỉ gọi được các API soạn, kể cả khi người đăng nhập là `ADMIN`.

**Hành vi thay đổi**

| Tình huống | Hành vi hiện tại | Hành vi sau thay đổi |
|---|---|---|
| Token `azp` là client soạn gọi API ngoài danh sách | Được theo vai của người dùng | 403, ghi nhật ký từ chối |
| Token của web, CLI, client khác | Theo vai | Không đổi |

**Hướng làm**

- `dx-core` thêm một hợp đồng giới hạn theo client: mã client và danh sách cặp phương thức, đường dẫn được phép; mặc định từ chối. `ClientRestrictionPolicy` giữ nguyên vì nó bỏ qua tài khoản staff.
- `dx-engine` khai danh sách cho client soạn: `GET /api/v1/models`, `/models/schema`, `/models/families`, `/models/templates`, `/models/{model}/versions`, `/models/{model}/versions/{version}`; `POST /api/v1/models/plan`, `/merge`, `/diagram`; các API bản nháp trừ áp dụng và bỏ.
- Vai `ADMIN` vẫn được kiểm như trước, sau lớp giới hạn.

**Phạm vi ảnh hưởng**

- Module: `dx-core`, `dx-engine`.
- Trợ lý cũng nhận token có audience `dxos-api`, nên từ chối mọi token có `azp` là client soạn.
- Biến môi trường: `AUTHORING_CLIENT_ID` (cấu hình `security.authoring.client-id`), mặc định `dxos-authoring`.
- Tương thích ngược: không đổi hành vi của client đang có.

**Kết quả đầu ra**

- Mọi endpoint ngoài danh sách trả 403 với token của client soạn, endpoint mới thêm sau này cũng vậy.

## WP16-03: Bản nháp mô hình

- Mục tiêu: lõi lưu bản nháp, người áp dụng bản nháp, bản nháp cũ bị phát hiện.

**Hành vi thay đổi**

| Tình huống | Hành vi hiện tại | Hành vi sau thay đổi |
|---|---|---|
| Soạn xong chưa muốn áp dụng | Nội dung chỉ nằm trong trình soạn hoặc trên máy | Lưu thành bản nháp, quản trị viên khác cũng thấy |
| Mô hình đổi sau khi soạn nháp | | Bản nháp được đánh dấu cũ và không áp dụng được |

**Hướng làm**

- API `/api/v1/model-drafts`: tạo, danh sách, xem, sửa, bỏ, và `POST /{id}/apply`.
- Bản nháp giữ: tên mô hình, nội dung, phiên bản gốc, người tạo, nguồn (`console` hoặc `agent`), lời yêu cầu, trạng thái, kết quả AI review kèm hash nội dung đã review.
- Tạo và sửa nháp chạy bộ đọc mô hình; nội dung lỗi được trả lỗi theo dòng và cột, không lưu.
- Áp dụng đi qua đúng đường áp dụng đang có, với `base` là phiên bản gốc và `accept` do người chọn.
- Mỗi lần sửa nội dung tăng số lần sửa của nháp; áp dụng và sửa phải nêu số đã đọc, nên cái được áp dụng đúng là cái đã xem.
- CLI: `dxos model draft list | show <id> | apply <id> --revision N`, để chế độ chỉ lõi áp dụng được nháp.

**Phạm vi ảnh hưởng**

- Module: `dx-engine`, `deploy`.
- Bảng DB: bảng bản nháp trong schema `engine` (migration `V14`).
- Vai: `ADMIN`.

**Kết quả đầu ra**

- Vòng tạo, xem, áp dụng nháp chạy bằng API và CLI; nháp cũ bị từ chối.

**Phụ thuộc, lưu ý**: WP16-02.

## WP16-04: Màn xem lại bản nháp

- Mục tiêu: người không đọc YAML vẫn kiểm được bản nháp rồi áp dụng.

**Hành vi thay đổi**

| Tình huống | Hành vi hiện tại | Hành vi sau thay đổi |
|---|---|---|
| Xem trước khi áp dụng | Kế hoạch và sơ đồ cạnh trình soạn | Console có danh sách nháp và một màn xem lại riêng |

**Hướng làm**

- `GET /api/v1/model-drafts/{id}/review`: kế hoạch, dữ kiện tóm tắt (vai, thực thể, trường, ai xem được gì, các bước, ai làm, hạn) của bản nháp và của bản đem so, kèm nội dung hai bản.
- Dữ kiện do lõi đọc từ mô hình đã phân tích; Console dựng câu tiếng Việt và tiếng Anh từ dữ kiện đó, không qua LLM.
- Phần thay đổi: danh sách thay đổi của kế hoạch, kèm so sánh chữ hai bản; mục bị bỏ hiện riêng, trên cùng.
- Tóm tắt đánh dấu từng dòng là mới, đổi (cũ và mới) hay bỏ; nháp đã đóng so với phiên bản mà nó được viết trên đó.
- Bố cục: mục bị bỏ, rồi kế hoạch kèm nút áp dụng cạnh tệp mô hình, rồi tóm tắt với một bảng vai và quyền.
- Dùng lại `PlanPanel`.
- Nút áp dụng đòi chọn mức rủi ro khi kế hoạch cao hơn `SAFE`; nút mở bản nháp trong trình soạn để sửa tay.
- Mục bị bỏ do lõi so hai tệp theo tên, kể cả vai và đơn vị mà kế hoạch không có dòng riêng.
- Sửa trong trình soạn thì lưu lại vào bản nháp, áp dụng chỉ ở màn xem lại; nháp cũ được lưu lên phiên bản đang chạy khi người sửa xác nhận đã đối chiếu.
- Địa chỉ `/console?draft=<số>` mở thẳng màn xem lại.

**Phạm vi ảnh hưởng**

- Module: `dx-engine`, frontend.

**Kết quả đầu ra**

- Tạo nháp bằng API, mở Console, hiểu nội dung và áp dụng mà không cần đọc YAML.

**Phụ thuộc, lưu ý**: WP16-03.

## WP16-05: Khung dịch vụ soạn

- Mục tiêu: dịch vụ `authoring/` chạy cùng stack, tách khỏi trợ lý.

**Hướng làm**

- Node/TypeScript theo cách đóng gói của `assistant/`; không giữ dữ liệu, bản nháp nằm ở lõi.
- Nhận token, kiểm chữ ký, issuer, audience `dxos-authoring`, `azp` thuộc web hoặc Agent (`dxos-web`, `dxos-agent`) và vai `ADMIN`; đổi sang token `dxos-api` bằng token exchange rồi gọi lõi.
- Secret của client `dxos-authoring` do `authoring-init` sinh; client được đăng ký vào Keycloak ở WP16-06.
- Chạy ở cả hai chế độ core và full; lỗi của dịch vụ chỉ cảnh báo, không giữ nền tảng.
- Bộ công cụ soạn là một lớp dùng chung cho MCP và vòng hội thoại: đọc đặc tả, liệt kê và đọc mô hình, đọc mẫu, kiểm và lập kế hoạch, lưu và đọc bản nháp.
- Đặc tả đưa cho AI lấy từ `GET /api/v1/models/schema` và `docs/MODEL.md` đóng vào image.

**Phạm vi ảnh hưởng**

- Module: `authoring/` mới, deploy, CI.
- File chính: `deploy/docker-compose.yml`, `deploy/apisix/common.yaml`, `deploy/apisix/render.lua`, `deploy/dxos`, `deploy/update.sh`, `deploy/reset.sh`, `deploy/.env.example`, `.github/workflows/`, `.github/scripts/check_*`, `DEPENDENCIES.txt`, `sbom/`.
- `assistant/REMOVAL.md` là danh sách tham khảo các chỗ một dịch vụ phải được nối vào.
- Dependency theo mục "Giấy phép và chuẩn mở".
- Nối vào kiểm giấy phép: `NPM_PROJECTS` của `check_license_inventory.py`, các danh sách dự án của `check_licenses.py`, `component-catalog.json`, `check_image_packages.py`, thông báo bên thứ ba, SBOM `sbom/authoring.cdx.json`, `ci-compliance.yml`, `release-images.yml`, `dependabot.yml`.
- Workflow `ci-authoring.yml` theo mẫu `ci-assistant.yml`, chạy cho `main` và `Khuong/main`.

**Kết quả đầu ra**

- `docker compose up -d --build` trên bản sạch có dịch vụ healthy; kiểm giấy phép và image đạt.

**Phụ thuộc, lưu ý**: WP16-01.

## WP16-06: MCP và đăng nhập Agent

- Mục tiêu: Claude Code kết nối, đăng nhập qua trình duyệt, soạn và lưu bản nháp.

**Hướng làm**

- Keycloak, đồng bộ lúc khởi động như `deploy/lib/assistant-sso.sh`:
  - Client công khai cho Agent: PKCE, hỏi người dùng đồng ý, callback localhost cổng cố định, tắt full scope, audience chỉ là `dxos-authoring`, `offline_access` là scope mặc định.
  - Client bí mật `dxos-authoring`: bật standard token exchange, audience `dxos-api`, tắt full scope và chỉ gắn vai `ADMIN`.
  - Phiên Agent không dùng 7 ngày thì hết (`client.offline.session.idle.timeout`), đổi được bằng cấu hình.
- Dịch vụ phục vụ `/mcp` (streamable HTTP) và `/.well-known/oauth-protected-resource`, trong đó `scopes_supported` là `openid` và `offline_access`.
- APISIX: route cho hai đường trên; thêm route chuyển `/.well-known/oauth-authorization-server/realms/dxos` tới `/realms/dxos/.well-known/oauth-authorization-server` của Keycloak, khai route công khai trong `render.lua`.
- Công cụ MCP: lớp công cụ của WP16-05; kết quả lưu nháp trả đường dẫn màn xem lại, ở chế độ lõi trả lệnh `dxos model draft show`.

**Phạm vi ảnh hưởng**

- Module: `authoring/`, `sso/`, deploy.
- Bản đã cài: client mới được tạo khi cập nhật, không đổi client, người dùng hay vai đang có.

**Kết quả đầu ra**

- `claude mcp add` và `claude mcp login` chạy với bản cài local; Agent lưu được nháp; token của Agent gọi thẳng lõi nhận 401.

**Phụ thuộc, lưu ý**: WP16-02, WP16-03, WP16-05.
Dựng theo kết quả kiểm của WP16-01.
Hai client do dịch vụ `authoring-sso` đăng ký từ mô tả mà `authoring-init` sinh; cả hai chỉ được gắn vai realm `ADMIN`.
Cổng callback mặc định 18792; thời hạn phiên và cổng đổi bằng `AUTHORING_AGENT_IDLE_DAYS`, `AUTHORING_AGENT_CALLBACK_PORT`.

## WP16-07: Soạn bằng hội thoại trong Console

- Mục tiêu: mô tả bằng chữ, nhận bản nháp, không cần Agent riêng.

**Hướng làm**

- Cấu hình một địa chỉ OpenAI-compatible, một khóa và tên mô hình; khóa chỉ nằm ở dịch vụ soạn.
- Vòng soạn: mô hình dùng lớp công cụ, hỏi lại chỗ thiếu, kiểm tệp, sửa theo lỗi với số lần giới hạn, rồi lưu nháp.
- Yêu cầu vượt khả năng của định dạng thì trả lời là chưa làm được và nêu phần đó, không dựng thứ thay thế.
- Sửa mô hình đang chạy bắt đầu từ nội dung phiên bản hiện hành.
- Dịch vụ không lưu hội thoại; Console gửi lại lịch sử mỗi lượt.
- Console hiện ô hội thoại khi dịch vụ báo đã cấu hình LLM, và ghi rõ nội dung được gửi tới dịch vụ ngoài.
- Có giới hạn số yêu cầu theo người.

**Phạm vi ảnh hưởng**

- Module: `authoring/`, frontend, `sso/` (token của web thêm audience `dxos-authoring`).
- Biến môi trường: `AUTHORING_LLM_BASE_URL`, `AUTHORING_LLM_API_KEY`, `AUTHORING_LLM_MODEL`, mặc định trống.

**Kết quả đầu ra**

- Hai kịch bản demo phía Console chạy được với LLM của Q1 và với một bộ mở tự chạy.
- Bộ đề mẫu chạy lại được bằng một lệnh và báo số đề đạt.

**Phụ thuộc, lưu ý**: WP16-04, WP16-05, Q1.
Chỉ token của ứng dụng web dùng được hội thoại; `authoring-sso` thêm audience `dxos-authoring` vào client `dxos-web`.
Mô hình đang chạy chỉ được sửa sau khi AI đọc tệp của nó; AI chỉ sửa bản nháp của cuộc hội thoại hoặc bản nháp người dùng nêu số.
Một lượt tối đa 16 lần gọi mô hình và 5 lần sửa tệp lỗi; mỗi người một lượt một lúc, số lượt một giờ đặt bằng `AUTHORING_LLM_HOURLY_LIMIT`, mặc định 60.
Bộ đề mẫu ở `authoring/eval/cases.json`, đo bằng `python3 e2e/api/eval_authoring.py`.
Phần bộ mở tự chạy theo dõi ở #489.

## WP16-08: AI review bản nháp

- Mục tiêu: một lượt đọc độc lập chỉ ra chỗ đáng ngờ khi tạo hoặc sửa quy trình.

**Hướng làm**

- Chạy trong ngữ cảnh mới, nhận lời yêu cầu, bản đang chạy, bản nháp và danh sách thay đổi do lõi tính.
- Tìm: mục bị bỏ mà không được yêu cầu, vai mất hoặc thêm quyền, trạng thái không còn đường ra, chỗ bản nháp không đáp ứng lời yêu cầu.
- Chỉ cảnh báo: không chặn áp dụng, không sửa bản nháp.
- Kết quả gắn hash nội dung; nội dung đổi thì kết quả hiện là đã cũ.
- Áp dụng cho nháp từ cả hai nguồn khi đã cấu hình LLM; chưa cấu hình thì màn xem lại ghi là không có review.
- Lượt review chỉ chạy khi người xem bấm nút, nên không có gì được gửi tới dịch vụ AI chỉ vì mở màn xem lại.
- `authoring` gọi mô hình và lưu kết quả bằng `PUT /api/v1/model-drafts/{id}/ai-review`; client soạn được thêm API này và `GET /{id}/review`.
- Hash gồm nội dung, lời yêu cầu và phiên bản đem so.
- Lượt review tính chung hạn mức giờ với hội thoại.

**Phụ thuộc, lưu ý**: WP16-07.

## WP16-09: Kết nối và thu hồi Agent

- Mục tiêu: người dùng tự kết nối và tự cắt Agent từ Console.

**Hướng làm**

- Trang "Kết nối Agent": lệnh `claude mcp add` điền sẵn địa chỉ, mã client và cổng callback.
- API lõi liệt kê và thu hồi phiên Agent của chính người đăng nhập; quản trị viên thu hồi được của người khác.
- Trang và API là của DX-OS, không đưa người dùng sang trang tài khoản của Keycloak.
- Phiên là offline session của client `dxos-agent` do Keycloak giữ; lõi đọc và kết thúc qua Admin API bằng `dxos-backend-admin`, không thêm quyền hay bảng.
- Trình duyệt đã nối Agent còn đăng nhập trên cùng phiên thì Keycloak đăng xuất cả trình duyệt đó khi thu hồi phiên; hộp xác nhận nói trước.
- Ngắt mọi Agent của một người bằng cách rút quyền đã cấp cho `dxos-agent`, không đăng xuất trình duyệt nào.
- Danh sách của mọi người lấy phiên theo từng người, vì danh sách theo client của Keycloak giữ cả phiên đã hết hạn.
- Dịch vụ soạn đổi token ở mỗi yêu cầu MCP và mỗi lần gọi lõi, nên Agent bị thu hồi nhận 401 ngay.

**Phạm vi ảnh hưởng**

- Module: `dx-core`, `dx-engine`, `authoring`, frontend.

**Phụ thuộc, lưu ý**: WP16-06.

## WP16-10: Tài liệu và đóng phase

- Làm mục 10 của [`00_OVERVIEW.md`](./00_OVERVIEW.md), chạy lại toàn bộ [`03_TEST_PLAN.md`](./03_TEST_PLAN.md), chuyển việc còn lại vào BACKLOG, xóa thư mục phase.

## Thay đổi hợp đồng (API, schema, cấu hình)

| Loại | Đối tượng | Thay đổi | Phá tương thích? |
|---|---|---|---|
| Endpoint | `/api/v1/model-drafts`, `/{id}`, `/{id}/review`, `/{id}/ai-review`, `/{id}/apply` | Mới | Không |
| Endpoint | `/api/v1/agent-sessions`, `/{id}` | Mới | Không |
| Endpoint | `/mcp`, `/authoring-api/*`, `/.well-known/oauth-protected-resource` | Mới, do `authoring` phục vụ | Không |
| Endpoint | `/.well-known/oauth-authorization-server/realms/dxos` | Trả thông tin của Keycloak | Không |
| Tệp mô hình | | Không đổi | Không |
| Bảng DB | bảng bản nháp | Mới | Không |
| Keycloak | client Agent, client `dxos-authoring`, audience trên client web | Mới | Không |
| Biến môi trường | `AUTHORING_LLM_*`, thời hạn phiên Agent, mã client soạn | Mới, có mặc định | Không |

## Dữ liệu, migration và rollback

- Migration: `V14` thuộc `db/migration/engine`, chạy khi backend khởi động.
- Dữ liệu cũ: không đụng.
- Rollback: tắt `authoring` và xóa hai client mới; bảng bản nháp để lại không ảnh hưởng.

## Quyết định thiết kế đã chốt

| # | Quyết định | Lý do ngắn |
|---|---|---|
| D1 | Hai hướng soạn: hội thoại trong Console và MCP | Người không rành công cụ và người đã có Agent |
| D2 | Tạo mới và sửa mô hình đang chạy | Việc hằng ngày là sửa |
| D3 | Hai hướng cùng lưu bản nháp, áp dụng trên Console | Một màn xem lại, một ranh giới quyền |
| D4 | Người soạn tự áp dụng được; Agent không áp dụng được | Đơn vị nhỏ chỉ có một người lo |
| D5 | Màn xem lại không đòi đọc YAML, có phần thay đổi | Bắt được thay đổi bị bỏ sót |
| D6 | AI review chạy lượt riêng, chỉ cảnh báo | Phần tin được là dữ kiện do lõi tính |
| D7 | MCP chỉ có công cụ soạn, làm nền cho vận hành sau | Giữ phạm vi nhỏ |
| D8 | Dịch vụ mới tách khỏi trợ lý; lõi chạy đủ khi không có nó | Khóa LLM và cửa Agent bật tắt riêng |
| D9 | LLM là một địa chỉ và một khóa; hội thoại chỉ hiện khi đã cấu hình | Đơn giản, dùng được dịch vụ ngoài hoặc tự chạy |
| D10 | MCP bật sẵn cùng stack; Agent đầu tiên là Claude Code | |
| D11 | Agent đăng nhập qua trình duyệt, phiên hết hạn sau vài ngày không dùng, thu hồi được từ Console | Lộ token không thành rủi ro lâu dài |
| D12 | Nhập bằng chữ trước | Tách lỗi nghe khỏi lỗi soạn |
| D13 | Dùng SDK MCP dòng tách gói (`server`, `node`) | Cây thư viện nhỏ |
| D14 | Pull request nháp từ nhánh phase vào `Khuong/main` thay cho CI riêng | CI chạy sớm, không sửa workflow đang có |
| D15 | Không phần nào của phase bắt buộc phần mềm hay dịch vụ đóng | Cam kết nguồn mở |
