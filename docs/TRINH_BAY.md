---
marp: true
theme: default
paginate: true
title: DX-OS, bài trình bày chung kết
---

# DX-OS

Lớp giữ lan can cho AI làm việc trong tổ chức.
Nguồn mở, chạy tại máy của bạn.

OLP Phần mềm nguồn mở 2026, khối thi DX-OS.
Đội HaUI-ImplSolution, Trường Công nghệ Thông tin và Truyền thông, Đại học Công nghiệp Hà Nội.

<!-- Lời nói từng slide: docs/DEMO.md, "Slide 1". -->

---

## AI đã làm việc thay người, và tổ chức chịu hậu quả

| Vụ | Chuyện gì xảy ra |
|---|---|
| **Arup, 2024** | Nhân viên tài chính chuyển khoảng 25 triệu đô sau một cuộc gọi video mà mọi người trong đó đều là deepfake |
| **Air Canada, 2024** | Chatbot hứa hoàn tiền trái với chính sách của hãng; tòa buộc hãng bồi thường |

**Thấy mặt, nghe giọng, đọc được câu trả lời: không còn là bằng chứng.**

<!-- Lời nói: docs/DEMO.md, "Slide 2". -->

---

## Agent sắp có mặt ở mọi bộ phận, và ba nỗi đau đi theo

- **Không chứng minh được, không lùi được:** việc nào do người làm, việc nào do AI, ai duyệt, dựa trên gì.
- **Không dám đổi quy trình:** mỗi lần đổi là một rủi ro không ai đo được cho hồ sơ đang mở.
- **Mỗi Agent một ốc đảo:** tri thức và việc bị nhốt trong từng bộ phận; gom hết về một chỗ thì dữ liệu rời khỏi tầm tay.

<!-- Lời nói: docs/DEMO.md, "Slide 3". -->

---

## Thiếu một lớp: giữ lan can và nối các nơi lại

- **Quy trình viết ra được:** ai làm được bước nào, bước nào cần người duyệt.
- **Mọi hành động có dấu vết:** không sửa lén được.
- **Mọi thay đổi có kiểm soát:** biết rủi ro trước khi áp dụng.
- **Dữ liệu ở yên nguồn:** các bên làm việc với nhau mà không gom dữ liệu.

**DX-OS là lớp đó. Hôm nay là một lõi nhỏ chạy được; đích đến lớn hơn nhiều.**

<!-- Lời nói: docs/DEMO.md, "Slide 4". -->

---

## Phần đã làm: lõi giữ lan can

| Nỗi đau | Lõi làm gì | Lợi ích |
|---|---|---|
| Không chứng minh được, không lùi được | Quy trình ép thực thi, người tạo không tự duyệt, lịch sử không sửa lén được | Giao việc cho AI mà biết ai làm gì, lúc nào, vì sao |
| Không dám đổi quy trình | Kế hoạch báo mức rủi ro trước khi áp dụng | Đổi khi đang chạy, biết trước hồ sơ nào bị ảnh hưởng |

Nỗi đau ốc đảo cần phần xây tiếp, ở sau demo.

<!-- Lời nói: docs/DEMO.md, "Slide 5". -->

---

## Demo: một phiếu trả hàng đi hết quy trình

| Bạn thấy | Lợi ích |
|---|---|
| Ứng dụng bán hàng có sẵn gửi phiếu trả hàng sang DX-OS | Gắn vào phần mềm đang chạy, không thay nó |
| Người duyệt xử lý ở hộp việc; ứng dụng tự hiện "Đã duyệt" | Quy trình duyệt do lõi giữ, ứng dụng không có mã duyệt |
| Lịch sử ghi đủ ai, lúc nào, vì sao | Chứng minh được từng bước |

<!-- Lời nói và thao tác: docs/DEMO.md, "Slide 6". -->

---

## Demo: thử lách, thử sửa, thử đổi

| Thử | Kết quả | Lợi ích |
|---|---|---|
| Ứng dụng tự duyệt phiếu của chính nó | Bị chặn 403 | Dù ứng dụng lỗi hay bị chiếm quyền, vai vẫn giữ |
| Sửa một dòng lịch sử trong cơ sở dữ liệu | `dxos history verify` chỉ ra đúng dòng | Bằng chứng không sửa lén được |
| Đổi quy trình khi đang có phiếu mở | `SAFE`, `LOSS`, hoặc từ chối | Biết hậu quả trước khi áp dụng |

<!-- Lời nói và thao tác: docs/DEMO.md, "Slide 7". -->

---

## Phần đã chạy được, đo được

| Chỉ số | Kết quả |
|---|---|
| Dựng hệ thống từ một tệp mô hình | 71 giây; đổi một trường trong 0,7 giây |
| Mã phải viết cho một luồng ticket | Lab 347 dòng Java, Core 28 dòng YAML, giảm 91,93% (đếm theo số dòng) |
| Gắn vào ứng dụng có sẵn | 109 dòng mã, không có mã quy trình, phân quyền hay lịch sử |
| Bản phát hành và kiểm | Mười một bản `v1.0.0` đến `v2.1.1`, có `.sha256`, SBOM; tám mục kiểm tự động |

<!-- Lời nói: docs/DEMO.md, "Slide 8". -->

---

## Đáp ứng đề: bốn dịch vụ bắt buộc, đều là phần mềm nguồn mở nguyên bản

| Dịch vụ của đề | Thành phần | Giấy phép |
|---|---|---|
| Định danh, SSO | Keycloak | Apache-2.0 |
| Cổng API | Apache APISIX | Apache-2.0 |
| Dữ liệu có cấu trúc | PostgreSQL | PostgreSQL |
| Dữ liệu phi cấu trúc | SeaweedFS, ClamAV | Apache-2.0, GPL-2.0 |
| Luồng công việc | Flowable nhúng | Apache-2.0 |

Image chính thức, phiên bản ghim, không sửa mã thượng nguồn; mã của đội theo Apache-2.0.

<!-- Lời nói: docs/DEMO.md, "Slide 9". -->

---

## Từ lõi này đi tiếp

*Hướng phát triển*

| Chặng | Gỡ nỗi đau | Trạng thái |
|---|---|---|
| Lõi giữ lan can | Không chứng minh được; không dám đổi quy trình | Chạy được |
| Kho kỹ năng | Mỗi nơi tự dựng lại cùng một quy trình | Kế hoạch |
| Mạng cam kết | Mỗi Agent một ốc đảo | Kế hoạch |

<!-- Lời nói: docs/DEMO.md, "Slide 10". -->

---

## Kho kỹ năng: một quy trình đã kiểm, lấy về là dùng

*Hướng phát triển*

| | |
|---|---|
| **Nỗi đau** | Mỗi nơi tự viết lại cùng một quy trình, tự dò từng quy định đổi |
| **Giải pháp** | Quy trình đóng gói thành kỹ năng, người trong nghề viết, kiểm tự động, đăng lên kho công khai |
| **Lợi ích** | Lấy về dùng ngay; quy định đổi thì biết hồ sơ nào bị ảnh hưởng; Agent dùng thì không lách được |

<!-- Lời nói: docs/DEMO.md, "Slide 11". -->

---

## Mạng cam kết: các bên làm việc với nhau mà không gom dữ liệu

*Hướng phát triển*

| | |
|---|---|
| **Nỗi đau** | Agent mỗi nơi một ốc đảo; muốn nối thì phải gom dữ liệu về một chỗ |
| **Giải pháp** | Không đọc dữ liệu của nhau: Agent bên này mở yêu cầu theo kỹ năng chung, bên kia xử lý theo quy trình của họ, kết quả về có chữ ký, hai bên cùng giữ bằng chứng |
| **Lợi ích** | Việc đi xuyên bộ phận và tổ chức, dữ liệu ở yên nguồn, hết cãi nhau "tôi gửi rồi, tôi chưa nhận" |

<!-- Lời nói: docs/DEMO.md, "Slide 12". -->

---

## Ba khả năng chạy trên cùng nền

*Hướng phát triển*

| Khả năng | Lợi ích |
|---|---|
| **Cầu nối nội bộ:** phòng này hỏi phòng kia qua yêu cầu có kiểm soát | Không ai phải xin quyền đọc dữ liệu của nhau |
| **Agent là một vai:** quyền hẹp, nhãn "của Agent", bằng chứng kèm mỗi quyết định | Giao việc cho Agent mà vẫn truy được từng bước |
| **Tự cải tiến có kiểm soát:** AI chỉ ra chỗ nghẽn, đề xuất sửa, người duyệt, đo lại | Quy trình tốt lên mà không ai bị bất ngờ |

<!-- Lời nói: docs/DEMO.md, "Slide 13". -->

---

## Vì sao phải là nguồn mở

| | |
|---|---|
| **Nỗi đau** | Bị khóa vào nhà cung cấp kín; dữ liệu cá nhân ra nước ngoài phải lập hồ sơ theo luật từ 01/01/2026; các bên cạnh tranh không dùng chung lớp của đối thủ |
| **Giải pháp** | Mã Apache-2.0, chạy tại máy của đơn vị, AI chạy tại máy, quy trình là tệp mang đi được |
| **Lợi ích** | Dữ liệu ở lại, không thành con tin, một lớp trung lập mà mọi bên kiểm được |

<!-- Lời nói: docs/DEMO.md, "Slide 14". -->

---

## Hôm nay chạy được, và sẽ xây

| Hôm nay chạy được | Sẽ xây (kế hoạch) |
|---|---|
| Quy trình ép thực thi, lịch sử không sửa lén được | Kho kỹ năng công khai, có đánh dấu "đã kiểm" |
| Kế hoạch rủi ro trước khi đổi quy trình | Kỹ năng theo ngành, cập nhật khi quy định đổi |
| Sự kiện ký, chống trùng; ứng dụng ngoài gắn được | Liên kết danh tính và danh bạ giữa các bản cài |
| Mười mẫu, GitOps cho nghiệp vụ | Agent là một vai; vòng tự cải tiến có kiểm soát |

Chưa có: khách hàng thật, Agent tự soạn mô hình, liên thông nhiều đơn vị.

<!-- Lời nói: docs/DEMO.md, "Slide 15". -->

---

## Lời kêu gọi

- **Đơn vị có quy trình cần giữ lan can:** chạy thử trên một quy trình thật, ví dụ duyệt hoàn tiền hay duyệt chi.
- **Công ty phần mềm:** gắn DX-OS vào ứng dụng đang giao cho khách thay vì tự viết vòng duyệt.
- **Người trong nghề:** kế toán, vận hành viết kỹ năng bằng biểu mẫu.
- **Người đóng góp:** mã và mẫu qua pull request.

**Đổi nghiệp vụ là đổi tệp, không đổi mã.**

Mã nguồn, tài liệu và bản dùng thử: <https://github.com/HaUI-ImplSolution/DX-OS>

<!-- Lời nói: docs/DEMO.md, "Slide 16". -->

---

## Dự phòng: bốn nguyên lý của đề, mỗi nguyên lý một lệnh

| Nguyên lý | Bằng chứng |
|---|---|
| (i) Vòng đời dữ liệu | `dxos archive` ghi hồ sơ đã đóng ra Parquet, `dxos archive query` đọc bằng DuckDB |
| (ii) IT và OT | `examples/itot-simulator`: chỉ số vượt ngưỡng, qua HTTP hoặc qua cầu nối MQTT, thành hồ sơ sự cố |
| (iii) Phả hệ và chất lượng | Tab Danh mục dữ liệu ở `/console`, `dxos history verify` |
| (iv) Zero-Trust, GitOps | Tệp EICAR bị chặn, `dxos gitops status`, `dxos reconcile` dựng lại container |

<!-- Chỉ mở khi hội đồng hỏi: docs/DEMO.md, "Slide 17". -->
