# DX-OS Docs

Trang tài liệu của DX-OS, nằm trong thư mục `website/` của repository này, dựng bằng [Docusaurus](https://docusaurus.io).
Địa chỉ: https://khuongspring.github.io/DX-OS/

## Chạy trên máy

```bash
npm ci
npm start          # http://localhost:3000/DX-OS/
npm run build      # ra build/, báo lỗi khi có link hỏng
```

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `docs/` | Tài liệu chung (route `/docs/`): giới thiệu, hướng dẫn theo vai, kiến trúc, tham chiếu; thứ tự và nhóm ở `sidebars.js` |
| `developers/` | Tài liệu cho nhà phát triển (route `/developers/docs/`): trang chào, hướng dẫn triển khai; thứ tự và nhóm ở `sidebars-developers.js` |
| `docs/images/` | Ảnh dùng trong tài liệu |
| `docs/templates/` | Mẫu tài liệu theo phase |
| `docs/tai-lieu/`, `developers/tai-lieu/` | Tài liệu sản phẩm do `scripts/sync-docs.mjs` sinh vào đúng workspace, không commit |
| `i18n/en/` | Bản tiếng Anh: các trang viết riêng cho trang docs (giới thiệu, hướng dẫn theo vai, hình ảnh), còn tài liệu sản phẩm do `scripts/sync-docs.mjs` sinh từ các tệp trong `docs/en/` |
| `scripts/sync-docs.mjs` | Chép tài liệu sản phẩm từ `docs/` và `deploy/` trước mỗi lần dựng |
| `src/pages/index.js` | Trang chủ |
| `src/pages/tinh-nang.js`, `cach-hoat-dong.js`, `developers/index.js` | Các trang con của trang chủ và trang giới thiệu cho nhà phát triển; chữ của chúng ở `src/components/Site/content.js` (cả hai ngôn ngữ), phần tử dùng chung ở `src/components/Site/` |
| `src/clientModules/section.js` | Đặt `data-dx-section` cho trang để thanh trên của khu nhà phát triển thay thanh trên của site |
| `src/remark/dx-docs.js` | Plugin cho Markdown thường của `docs/`: tab mã, hộp ghi chú, nhãn phương thức |
| `src/components/Docs/` | Tab mã, nhãn phương thức, thẻ của trang chào, nút sao chép Markdown |
| `scripts/export-docs.mjs` | Ghi Markdown của từng trang vào `static/md/` và `static/llms.txt` trước mỗi lần dựng, không commit |
| `static/openapi.json` | Bản chụp OpenAPI của backend, đi kèm trang docs |
| `src/pages/developers/api.js` | Trang Thử gọi API: hiển thị `openapi.json` bằng RapiDoc |
| `scripts/api-viewer.mjs`, `licenses/bundled.json` | Chép RapiDoc vào `static/rapidoc/` trước mỗi lần dựng (không commit) và khai các thư viện nó mang sẵn |

Thêm một tài liệu: tạo tệp `.md` trong `docs/` (tài liệu chung) hoặc `developers/` (tài liệu cho nhà phát triển), rồi thêm id của nó vào `sidebars.js` hoặc `sidebars-developers.js`; bước `Docs` của CI báo khi một tài liệu chưa có trong thanh bên.
Tài liệu sản phẩm (`docs/02_build/MODEL.md`, `docs/04_operate/OPERATIONS.md` và các tệp khác ở danh sách đầu `scripts/sync-docs.mjs`) viết ở `docs/` và `deploy/` của repository; `npm run build` và `npm start` chép chúng vào `docs/tai-lieu/` (không commit), đổi liên kết giữa các tệp thành liên kết trong trang và liên kết sang các tệp khác thành liên kết GitHub.
Thêm một tài liệu sản phẩm: thêm dòng vào danh sách đó (trang thuộc workspace nào do `GENERAL` ở đầu `scripts/sync-docs.mjs` quyết định: tên trong `GENERAL` vào `/docs/tai-lieu/<trang>`, các trang còn lại vào `/developers/docs/<trang>`) và id `tai-lieu/<trang>` vào thanh bên của workspace đó.
Trang có hai workspace, mỗi workspace một plugin tài liệu, một thanh bên và một trang chào (`intro.mdx`): **Tài liệu** (`/docs/`) nói về dự án và **Nhà phát triển** (`/developers/docs/`, giới thiệu ở `/developers/`) nói về cài, nối, tích hợp và vận hành.
Thanh trên có mục Tài liệu và mục thả xuống Nhà phát triển; mỗi trang thuộc đúng một workspace.
`src/theme/DocSidebarItem/Category/` nhớ nhóm nào đang thu gọn khi người đọc chuyển giữa hai thanh bên.
Thêm bản tiếng Anh của một tài liệu sản phẩm: viết `docs/en/<TÊN>_EN.md` (cho `docs/<TÊN>.md`; `ARCHITECTURE.md` ở gốc có `docs/en/ARCHITECTURE_EN.md`) (tiêu đề tiếng Anh, liên kết tới tài liệu khác viết như bản Việt nhưng trỏ `_EN` khi trang đó đã dịch), rồi chạy `npm run build`.
Script sinh trang tiếng Anh, gắn cho mỗi tiêu đề mã neo của tiêu đề tiếng Việt cùng vị trí và đổi các liên kết theo; trang chưa dịch hiện bản tiếng Việt.
Trang viết riêng cho trang docs (giới thiệu, hướng dẫn theo vai, hình ảnh) có bản tiếng Anh nằm trực tiếp ở `i18n/en/docusaurus-plugin-content-docs/current/`, cùng đường dẫn với bản Việt.
Mỗi cặp hai bản được ghi mã băm ở `docs/translations.json`; sửa một bên thì `python3 .github/scripts/check_translations.py` báo lỗi cho đến khi bản kia được xem lại và cặp được ghi lại bằng `--stamp`.
Trong Markdown của `docs/`, hai khối mã liền nhau có `tab="curl"` và `tab="Python"` sau tên ngôn ngữ thành một khối có tab; một đoạn trích dẫn mở đầu bằng `[!TIP]`, `[!NOTE]`, `[!IMPORTANT]`, `[!WARNING]` hay `[!CAUTION]` thành hộp ghi chú; mã nội dòng như `GET /api/v1/models` hiện nhãn phương thức.
Trên GitHub cùng đoạn văn bản vẫn đọc được: các khối mã nối tiếp nhau, đoạn trích dẫn là cảnh báo của GitHub.
Tìm kiếm chạy trong trình duyệt bằng chỉ mục dựng sẵn lúc build, không gọi dịch vụ ngoài.
Sinh lại `static/openapi.json` khi API đổi, trên stack đang chạy: `curl -s http://localhost:9080/v3/api-docs | python3 -c "import json,sys; print(json.dumps(json.load(sys.stdin), ensure_ascii=False, indent=2, sort_keys=True))" > website/static/openapi.json`; `python3 e2e/api/check_docs.py` báo khi nó lệch.
Workflow `Docs` dựng trang trên mọi pull request đổi `website/` (liên kết hoặc anchor hỏng thì đỏ) và đăng lên GitHub Pages khi đẩy vào `main`.

## Giấy phép

Apache-2.0, xem [`LICENSE`](../LICENSE) ở thư mục gốc.
