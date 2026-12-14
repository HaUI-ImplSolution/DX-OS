# DX-OS

![DX-OS: lõi nguồn mở cho hệ thống hồ sơ có quy trình](website/static/img/banner.png)

🇻🇳 **Tiếng Việt** | 🇬🇧 [English](./README_EN.md)

> **Lõi dynamic nguồn mở cho hệ thống hồ sơ có quy trình.**
> Khai báo nghiệp vụ trong một tệp mô hình; DX-OS dựng cơ sở dữ liệu, tài khoản và vai, API có phân quyền, quy trình duyệt và giao diện.
> Đổi nghiệp vụ là đổi tệp, không đổi mã.

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](./LICENSE)
[![Release](https://img.shields.io/github/v/release/HaUI-ImplSolution/DX-OS)](https://github.com/HaUI-ImplSolution/DX-OS/releases)
[![SBOM](https://img.shields.io/badge/SBOM-CycloneDX-informational.svg)](./sbom/README.md)
[![REUSE status](https://api.reuse.software/badge/github.com/HaUI-ImplSolution/DX-OS)](https://api.reuse.software/info/github.com/HaUI-ImplSolution/DX-OS)
[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/16682/badge)](https://www.bestpractices.dev/projects/16682)
[![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/HaUI-ImplSolution/DX-OS/badge)](https://scorecard.dev/viewer/?uri=github.com/HaUI-ImplSolution/DX-OS)<br>
[![Platform](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-platform.yml/badge.svg)](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-platform.yml)
[![Backend](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-backend.yml/badge.svg)](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-backend.yml)
[![Frontend](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-frontend.yml/badge.svg)](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-frontend.yml)
[![Compliance](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-compliance.yml/badge.svg)](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-compliance.yml)

**[Dùng thử](#dùng-thử)** · **[Bắt đầu nhanh](./docs/01_start/QUICKSTART.md)** · **[Tài liệu](https://haui-implsolution.github.io/DX-OS/)** · **[Tính năng](./docs/01_start/FEATURES.md)** · **[Thay đổi theo bản](./CHANGELOG.md)**

Bài dự thi **OLP Phần mềm nguồn mở 2026**, khối thi DX-OS (VFOSSA), của đội **HaUI-ImplSolution**, Trường Công nghệ Thông tin và Truyền thông, Đại học Công nghiệp Hà Nội.

## Giới thiệu

Trường học, khoa, doanh nghiệp nhỏ nào cũng có quy trình giống nhau: một người gửi yêu cầu, một người khác xem xét, duyệt hoặc trả lại, và mọi bước phải để lại dấu vết.
Mỗi lần có nghiệp vụ mới, phần đăng nhập, phân quyền, lưu tệp và luồng duyệt lại bị dựng lại từ đầu.

DX-OS làm phần dùng chung đó một lần, thành một lõi không gắn với nghiệp vụ nào.
Người triển khai chỉ mô tả nghiệp vụ trong một tệp mô hình; đổi nghiệp vụ là đổi tệp, không đổi mã.
Cách viết tệp và các mẫu có sẵn ở [`docs/02_build/MODEL.md`](./docs/02_build/MODEL.md).

Toàn bộ hệ thống lắp từ phần mềm nguồn mở có giấy phép được OSI công nhận, tự cài trên máy của bạn, dữ liệu nằm hoàn toàn ở đó.

## Tầm nhìn

DX-OS muốn tổ chức, doanh nghiệp nhỏ dám giao việc cho AI: quy trình được viết ra, hệ thống ép đúng như thế, và người giữ quyền quyết định.

Khi quy trình đã là một tệp, đội hướng tới ba bước:

1. **Dùng lại:** một kho chung, nơi người đến sau lấy quy trình về rồi chỉnh cho hợp với mình.
2. **Nối các nơi:** mỗi nơi tự giữ tri thức của mình, còn Agent biết phải hỏi ở đâu.
3. **Thành chuẩn:** đủ nhiều nơi cùng mô tả quy trình theo một cách.

Hiện đã có tệp mô hình và các mẫu dùng lại được; kho chung và việc nối các nơi chưa làm.
Chi tiết ở [`ROADMAP.md`](./ROADMAP.md).

## Điểm nổi bật

- **Một tệp dựng cả hệ thống:** bảng dữ liệu, tài khoản, vai, quy trình, màn hình và tài liệu API đều sinh từ tệp mô hình.
- **AI soạn, người quyết định:** kể nhu cầu bằng lời hoặc nối trợ lý AI của mình để soạn bản nháp; AI chỉ lưu được bản nháp, quyền áp dụng luôn thuộc về người.
- **Đổi nghiệp vụ khi đang chạy:** xem trước tác động và mức rủi ro, giữ nguyên dữ liệu cũ, quay về được phiên bản trước.
- **Quy trình và quyền không lách được:** trạng thái chỉ đổi qua quy trình, không ai tự duyệt hồ sơ của mình, quá hạn thì tự báo và leo thang; mỗi người chỉ thấy những dòng thuộc phần việc của mình.
- **Lịch sử không sửa được lén:** ai sửa, xóa hoặc chèn một dòng thì một lệnh chỉ ra đúng dòng đó.
- **Nối với hệ thống khác:** mọi thay đổi báo ra ngoài kèm chữ ký, mỗi mô hình có tài liệu API riêng.
- **Trợ lý nghiệp vụ chạy tại chỗ:** mô hình AI do đội tự huấn luyện gợi ý cách điền hồ sơ kèm căn cứ; người dùng xác nhận mới lưu.
- **Cài bằng hai lệnh, đủ đồ dùng:** chạy trên một máy bằng Docker, dữ liệu không rời máy; có sẵn in PDF tiếng Việt, nhập từ bảng tính, lưu trữ, quét mã độc và sao lưu mã hóa.

Danh sách đầy đủ ở [`docs/01_start/FEATURES.md`](./docs/01_start/FEATURES.md); mỗi tính năng đối chiếu với bài kiểm của nó ở [ma trận bằng chứng](https://haui-implsolution.github.io/DX-OS/docs/evidence-matrix).

## Cách hoạt động

![Sơ đồ kiến trúc DX-OS: người dùng, ứng dụng và Agent gọi vào qua cổng APISIX, lõi dx-engine nối Keycloak, PostgreSQL, SeaweedFS và ClamAV, cùng trợ lý nghiệp vụ và dịch vụ soạn mô hình bằng AI](website/docs/images/video/architecture.gif)

Hệ thống có ba tầng:

| Tầng | Vai trò |
|---|---|
| Lõi | Dịch vụ không giao diện: đọc mô hình, áp dụng, API chung, quy trình, lịch sử, sự kiện |
| Ứng dụng | Giao diện web, bảng điều khiển, trợ lý nghiệp vụ và dịch vụ soạn mô hình bằng AI, dựng từ dữ liệu của lõi |
| Mô hình | Các tệp mô tả nghiệp vụ; thêm nghiệp vụ mới là thêm một tệp |

Cách một nghiệp vụ đi vào hệ thống:

1. **Khai báo.** Viết hoặc chọn một tệp mô hình.
2. **Áp dụng.** Xem kế hoạch rồi áp dụng; lõi dựng cơ sở dữ liệu, vai, API và quy trình, và ghi lại từng bước.
3. **Dùng.** Người dùng làm việc trên giao diện dựng từ chính tệp đó; mọi thay đổi để lại lịch sử và được báo ra ngoài.

Một hồ sơ đi từ lúc nộp đến khi được duyệt và in ra:

![Cán bộ mở một hồ sơ trong hộp việc, duyệt và in kết quả xử lý](website/docs/images/video/request-flow.gif)

Lõi lắp từ phần mềm nguồn mở nguyên bản, không sửa mã thượng nguồn: APISIX, Keycloak, PostgreSQL, SeaweedFS, Flowable và ClamAV.
Phiên bản và giấy phép của từng thành phần ở [`DEPENDENCIES.txt`](./DEPENDENCIES.txt) và [`sbom/`](./sbom/README.md).
Sơ đồ chi tiết ở [`ARCHITECTURE.md`](./ARCHITECTURE.md); cách viết tệp mô hình ở [`docs/02_build/MODEL.md`](./docs/02_build/MODEL.md).

## Bắt đầu nhanh

Cần máy Linux (hoặc WSL2 trên Windows) có Docker với Compose v2; không cần mã nguồn.

```bash
curl -fsSL https://github.com/HaUI-ImplSolution/DX-OS/releases/latest/download/dxos-install.sh | bash
dxos start
```

Bộ cài tải bản phát hành mới nhất, kiểm SHA-256 rồi cài vào `~/.dxos`.

1. `dxos start` tải image ở lần đầu, chờ mọi dịch vụ sẵn sàng, tạo tài khoản `admin` với mật khẩu tạm in ra màn hình.
2. Đăng nhập `http://localhost:9080/console` bằng `admin` và đổi mật khẩu.
3. Vào **Mô hình**, bấm **Từ mẫu có sẵn**, chọn một mẫu, xem kế hoạch rồi áp dụng.

- **Nối vào ứng dụng của bạn:** [nối vào ứng dụng](./docs/01_start/CONNECT.md) và [chọn cách nối](./docs/03_integrate/README.md).
- **Chỉ cần nền tảng API:** `dxos start --core`, xem [Chế độ chỉ lõi](./docs/04_operate/OPERATIONS.md#chế-độ-chỉ-lõi).
- **Tự build từ mã nguồn:** xem [`CONTRIBUTING.md`](./CONTRIBUTING.md).
- **Đưa lên máy chủ có tên miền:** [`docs/04_operate/DEPLOY.md`](./docs/04_operate/DEPLOY.md).
- **Yêu cầu máy, lệnh `dxos`, sao lưu và xử lý sự cố:** [`docs/04_operate/OPERATIONS.md`](./docs/04_operate/OPERATIONS.md).

## Dùng thử

Bản chạy công khai tại <https://khuongdev.io.vn/> với mô hình Một cửa sinh viên và hồ sơ mẫu ở nhiều trạng thái.
Chọn một vai để đăng nhập; mật khẩu chung và kịch bản trình diễn 15 phút ở [`docs/06_contest/DEMO.md`](./docs/06_contest/DEMO.md#phương-án-dự-phòng-bản-công-khai).

| Muốn xem | Đăng nhập |
|---|---|
| Sinh viên nộp hồ sơ | `judge_student` |
| Cán bộ xử lý hồ sơ của một phòng | `judge_officer` hoặc `judge_officer2` |
| Người giám sát đọc mọi hồ sơ, thống kê | `judge_supervisor` |

Trên bản tự cài, `dxos demo` tạo cùng bốn tài khoản cùng 40 hồ sơ mẫu.

## Dành cho giám khảo

Trang [Dành cho giám khảo](https://haui-implsolution.github.io/DX-OS/docs/danh-cho-giam-khao) gom ba cách tự kiểm, bảng đối chiếu từng yêu cầu của đề với bằng chứng và các kiểm tra tự động đang chạy.
Đường ngắn nhất để kiểm DX-OS:

1. Mở bản chạy sẵn ở <https://khuongdev.io.vn/>, đăng nhập theo mục [Dùng thử](#dùng-thử), rồi làm theo [kịch bản trình diễn 15 phút](./docs/06_contest/DEMO.md).
2. Hoặc tự cài bằng hai lệnh ở mục [Bắt đầu nhanh](#bắt-đầu-nhanh).
3. Đối chiếu từng tính năng với bài kiểm của nó ở [ma trận bằng chứng](https://haui-implsolution.github.io/DX-OS/docs/evidence-matrix), và với thang chấm kho mã ở [bảng rà soát PoF](https://haui-implsolution.github.io/DX-OS/docs/pof-audit).

## Giới hạn đã biết

**Sản phẩm**

- Trợ lý nghiệp vụ chỉ đề xuất giá trị một trường, người dùng xác nhận trước khi lưu; mới dùng được cho vài mẫu có sẵn, nghiệp vụ mới cần dữ liệu và huấn luyện riêng; độ chính xác đo trên câu do đội viết, chưa đo trên hồ sơ thật; chưa có hỏi đáp trên tri thức nội bộ.
- AI soạn mô hình cần một dịch vụ AI hoặc trợ lý của người dùng, nền tảng không kèm sẵn; bản nháp có thể sai ý nên người áp dụng phải đọc lại, và chưa chạy thử được trước khi áp dụng.
- Một bản cài chạy trên một máy bằng Docker Compose, chưa chạy nhiều bản sao của lõi; người dùng Windows chạy bản Linux trong WSL2 với Docker Desktop.
- Một số thay đổi mô hình, như hạn xử lý, trạng thái và hành động, chỉ làm được khi loại hồ sơ không còn hồ sơ đang xử lý; kế hoạch báo trước và từ chối nếu chưa đủ điều kiện.
- Lịch sử chống sửa là cơ chế phát hiện, không ngăn việc sửa; người sửa được cả cơ sở dữ liệu lẫn kho tệp chỉ bị lộ khi đối chiếu với giá trị mà bên nhận webhook đã giữ.
- Tìm kiếm chỉ trong các trường chữ của hồ sơ, không tìm trong nội dung tệp đính kèm.
- Đổi vai của người đang đăng nhập có hiệu lực sau tối đa khoảng 5 phút.
- Một số tài liệu, như hướng dẫn vận hành và kiểm thử, chỉ có tiếng Việt.

**Chủ động không làm**

- Chữ ký số, két bí mật, che dữ liệu theo trường và đa thuê giữa các tổ chức: nằm ngoài bốn dịch vụ bắt buộc của đề, và người triển khai gắn chúng ở biên của lõi; cách ly hiện theo từng mô hình.
- Bản sao số của thiết bị: số đo thành hồ sơ sự cố có quy trình và quyền như hồ sơ khác, lõi không giữ trạng thái thời gian thực.

Danh sách đầy đủ và lý do ở [`BACKLOG.md`](./docs/dynamic-core/BACKLOG.md); hướng đi tiếp ở [`ROADMAP.md`](./ROADMAP.md).

## Tài liệu

Trang tài liệu: <https://haui-implsolution.github.io/DX-OS/>; mục lục đầy đủ theo thư mục ở [`docs/README.md`](./docs/README.md).

| Cần gì | Xem |
|---|---|
| Từ máy sạch đến một quy trình chạy được | [`docs/01_start/QUICKSTART.md`](./docs/01_start/QUICKSTART.md) |
| Nối vào ứng dụng của bạn: tài khoản máy, API, webhook, người dùng sẵn có | [`docs/01_start/CONNECT.md`](./docs/01_start/CONNECT.md), [`docs/03_integrate/README.md`](./docs/03_integrate/README.md), [khu Nhà phát triển](https://haui-implsolution.github.io/DX-OS/docs/nha-phat-trien) |
| Dùng hệ thống theo vai, ảnh màn hình và video | [người nộp](https://haui-implsolution.github.io/DX-OS/docs/huong-dan/nguoi-nop), [người xử lý](https://haui-implsolution.github.io/DX-OS/docs/huong-dan/nguoi-xu-ly), [người triển khai](https://haui-implsolution.github.io/DX-OS/docs/huong-dan/nguoi-trien-khai), [trang hình ảnh](https://haui-implsolution.github.io/DX-OS/docs/hinh-anh) |
| Viết tệp mô hình | [`docs/02_build/MODEL.md`](./docs/02_build/MODEL.md) |
| AI trong DX-OS: trợ lý nghiệp vụ và soạn mô hình bằng AI | [`docs/02_build/AI.md`](./docs/02_build/AI.md), [`authoring/README.md`](./authoring/README.md) |
| Gọi API, viết dịch vụ và webhook | [`docs/03_integrate/API.md`](./docs/03_integrate/API.md), [`docs/03_integrate/EXTENSIONS.md`](./docs/03_integrate/EXTENSIONS.md) |
| Triển khai, lệnh `dxos`, sao lưu, sự cố, giám sát | [`docs/04_operate/DEPLOY.md`](./docs/04_operate/DEPLOY.md), [`docs/04_operate/OPERATIONS.md`](./docs/04_operate/OPERATIONS.md), [`docs/04_operate/MONITORING.md`](./docs/04_operate/MONITORING.md) |
| Kiến trúc, kiểm thử và thuật ngữ | [`ARCHITECTURE.md`](./ARCHITECTURE.md), [`docs/06_contest/TESTING.md`](./docs/06_contest/TESTING.md), [`docs/01_start/GLOSSARY.md`](./docs/01_start/GLOSSARY.md) |
| Thành phần bên thứ ba và giấy phép | [`DEPENDENCIES.txt`](./DEPENDENCIES.txt), [`NOTICE`](./NOTICE), [`sbom/`](./sbom/README.md) |

## Đóng góp

- **Báo lỗi:** [tạo bug report](https://github.com/HaUI-ImplSolution/DX-OS/issues/new?template=bug_report.yml).
- **Đề xuất tính năng:** [tạo feature request](https://github.com/HaUI-ImplSolution/DX-OS/issues/new?template=feature_request.yml).
- **Gửi mã:** đọc [`CONTRIBUTING.md`](./CONTRIBUTING.md), nơi có cả cấu trúc thư mục của repository, và tuân theo [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md).
- **Lỗ hổng bảo mật:** không đăng công khai, làm theo [`SECURITY.md`](./SECURITY.md).

## Nhóm phát triển

| Tên | GitHub |
|---|---|
| Phạm Minh Khương | [@KhuongSpring](https://github.com/KhuongSpring) |
| Nguyễn Đình Duy Khánh | [@nddKhanh](https://github.com/nddKhanh) |
| Trần Quang Tùng | [@tung51652-alt](https://github.com/tung51652-alt) |

## Giấy phép

DX-OS phát hành theo [Apache License 2.0](./LICENSE), gồm mã nguồn, tài liệu, ảnh chụp màn hình, video và sơ đồ.
Các thành phần bên thứ ba giữ giấy phép riêng và đều được OSI công nhận, trừ một số ngoại lệ nhỏ như dữ liệu (kể cả dữ liệu của bộ phân loại, CC-BY-4.0), phông và công cụ dựng; từng ngoại lệ nêu tên và lý do ở [`DEPENDENCIES.txt`](./DEPENDENCIES.txt) và [`NOTICE`](./NOTICE).
ClamAV (GPL-2.0) chạy thành dịch vụ riêng, giao tiếp qua mạng, không liên kết mã với DX-OS.

## Tham khảo

[Chủ đề cuộc thi](https://vfossa.vn/tin-tuc/gioi-thieu-mo-hinh-dx-os-va-chu-de-cuoc-thi-phan-mem-nguon-mo-olp-2026-761.html) · [Giáo trình DX-OS](https://opendigitransform.gitbook.io/dx-os)
