# Bộ trả lời câu hỏi hội đồng

Những câu hội đồng dễ hỏi hoặc dễ ngắt lời trong lúc trình bày, kèm câu trả lời của đội cho bản `2.2.1`.
Các câu chia theo ba hướng: mã nguồn và phần đã làm, giấy phép, hướng phát triển và các phản bác.
Mỗi câu mở bằng một dòng trả lời thẳng, rồi đến chi tiết; mỗi câu nói được trong khoảng nửa phút.
Dòng **Hay bị hỏi ở** cho biết slide nào dễ gặp câu đó; dòng **Bằng chứng** là chỗ mở ngay khi hội đồng muốn xem: đường dẫn trong repository, lệnh, bước CI.
Số liệu chỉ lấy từ số đã đo; chưa đo hoặc chưa có thì nói chưa.
Mức hoàn thiện của từng tính năng ở [Ma trận bằng chứng](./evidence-matrix.md), việc chưa làm ở [Việc tồn đọng](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/dynamic-core/BACKLOG.md).

## Câu hỏi theo đề

Mười câu định hướng ở mục 13 của [đề thi](https://vfossa.vn/tin-tuc/de-thi-phan-mem-nguon-mo-olp-2026-798.html) nằm trong ba hướng dưới đây.

| Câu hỏi của đề | Trả lời ở |
|---|---|
| Open-Core nằm ở đâu, thành phần nào chạy headless? | 1 |
| Vì sao chọn kiến trúc và stack này, giấy phép gì? | 2 và 16 |
| Đổi ứng dụng nghiệp vụ thì lõi có phải đổi không? | 3 |
| Định danh, cổng API, dữ liệu và luồng công việc dùng chung thế nào? | 1 |
| Điểm nào thể hiện H-P-D-I thay vì một dashboard CRUD? | 4 |
| AI nằm ở đâu, dữ liệu và giới hạn là gì? | 15 và 19 |
| Một thành phần ngừng thì hệ thống ra sao? | 9 |
| Dựng lại từ mã nguồn trên máy mới được không? | 8 |
| Từ 100 lên 100.000 người dùng thì sao? | 9 |
| Cộng đồng muốn đóng góp thì làm thế nào? | 34 |

## Hướng 1. Mã nguồn, phần đã làm và bằng chứng chạy thật

| # | Câu hỏi |
|---|---|
| 1 | Open-Core nằm ở đâu, và bốn dịch vụ bắt buộc được cung cấp thế nào? |
| 2 | Vì sao chọn kiến trúc và stack này? |
| 3 | Đổi ứng dụng nghiệp vụ thì lõi có phải đổi không, đội tự viết gì? |
| 4 | Điểm nào thể hiện H-P-D-I thay vì một dashboard CRUD? |
| 5 | Gọi thẳng API để lách quy trình thì sao, tài khoản máy là gì? |
| 6 | Đổi mô hình khi hệ thống đang chạy có an toàn không? |
| 7 | Lịch sử hồ sơ có chống sửa lén không? |
| 8 | Dựng lại từ mã nguồn trên máy mới được không, mất mạng thì sao? |
| 9 | Một thành phần ngừng thì sao, từ 100 lên 100.000 người dùng thì sao? |
| 10 | Các con số 71 giây, 91,93% và 109 dòng được đo thế nào? |
| 11 | Demo chạy thật hay dựng sẵn? |
| 12 | Kiểm thử và CI bao phủ đến đâu? |
| 13 | Bốn nguyên lý kỹ thuật của đề được đáp ứng ra sao? |
| 14 | Còn gì chưa làm, và đề nêu bảy cụm Tầng 1 thì còn thiếu cụm nào? |
| 15 | AI nằm ở đâu, giới hạn là gì? |

## 1. Open-Core nằm ở đâu, và bốn dịch vụ bắt buộc được cung cấp thế nào?

**Hay bị hỏi ở:** Slide 4 và 9.

Lõi là các dịch vụ không có trang cho người dùng cuối; mọi thứ qua API.

- Tầng 1 là lõi: `dx-engine` (áp dụng mô hình, API chung, Flowable nhúng), thư viện `dx-core`, Keycloak, APISIX, PostgreSQL và SeaweedFS.
- Tầng 2 là ứng dụng: giao diện react-admin dựng từ metadata, portal, bảng điều khiển và màn hình giám sát; chúng gọi lõi bằng API sau APISIX như mọi ứng dụng khác.
- Tầng 3 chỉ là tệp mô hình, không có mã.
- Trang quản trị Keycloak là phần mềm nguồn mở dùng nguyên bản, mặc định không mở ra gateway.
- Mã lõi không chứa tên thực thể, vai hay luồng của một lĩnh vực.

| Dịch vụ của đề | Cách cung cấp |
|---|---|
| Định danh và SSO | Keycloak; vai, client và nhóm đơn vị sinh từ mô hình; quản trị viên có thể bị bắt nhập mã một lần |
| Cổng API | APISIX là cửa duy nhất: kiểm token, giới hạn tốc độ, định tuyến; backend kiểm token lần hai |
| Dữ liệu có cấu trúc | PostgreSQL, mỗi mô hình một schema `m_<tên>` |
| Dữ liệu phi cấu trúc | SeaweedFS qua API S3, quét ClamAV, link tải có hạn |
| Luồng công việc | Flowable nhúng; ba họ mẫu `approval`, `work_item`, `reservation`; trạng thái chỉ đổi qua quy trình |

- **Bằng chứng:** `ARCHITECTURE.md` mục 1 đến 6 và 13; `backend/dx-engine/src/test/.../ArchitectureTest.java`; `python3 e2e/api/check_routes.py`; [Ma trận bằng chứng](./evidence-matrix.md) mục 1.

## 2. Vì sao chọn kiến trúc và stack này?

**Hay bị hỏi ở:** Slide 9.

Mỗi việc dùng một phần mềm nguồn mở trưởng thành; đội tự viết phần nối chúng theo một tệp mô hình.

- Keycloak cho định danh, APISIX cho cổng, PostgreSQL cho dữ liệu, SeaweedFS cho tệp, Flowable cho quy trình, pgschema để đổi lược đồ.
- Java 21 và Spring Boot vì ranh giới giữa các module kiểm được lúc biên dịch.
- Phần giấy phép của stack ở câu 16.
- **Bằng chứng:** [Thành phần được chọn và không chọn](./dependencies.md); `DEPENDENCIES.txt`; `ARCHITECTURE.md`.

## 3. Đổi ứng dụng nghiệp vụ thì lõi có phải đổi không, đội tự viết gì?

**Hay bị hỏi ở:** Slide 4 và 5.

Không đổi lõi: nghiệp vụ nằm hoàn toàn trong tệp mô hình.

- Bộ mẫu có sẵn gồm mười mô hình, phủ cả ba họ quy trình và cùng chạy trên một lõi; đưa một mô hình thuộc họ khác vào thì chạy được mà không sửa mã lõi, không build lại giao diện.
- Hai mô hình dùng cùng tên vai vẫn không vào được dữ liệu của nhau, vì mỗi mô hình có Keycloak client riêng.
- Đội tự viết: định dạng tệp mô hình và bộ kiểm báo lỗi theo dòng và cột; phần điều khiển so sánh hai phiên bản thành `SAFE`, `MIGRATION`, `LOSS`; API chung đọc mô hình lúc chạy; ba họ quy trình; hàng đợi sự kiện, webhook có chữ ký, chuỗi hash của lịch sử; bảng điều khiển và lệnh `dxos`.
- Phần dùng được thì dùng nguyên bản: Keycloak, Flowable, APISIX, pgschema.
- **Bằng chứng:** `backend/dx-engine/src/main/resources/templates/`; `python3 e2e/api/check_demo.py` (tiêu chí 6); `python3 e2e/api/check_conformance.py`; `ARCHITECTURE.md` mục 4 đến 10.

## 4. Điểm nào thể hiện H-P-D-I thay vì một dashboard CRUD?

**Hay bị hỏi ở:** Slide 6 và 9.

Quy tắc nằm ở máy chủ và ở quy trình, không ở giao diện.

- **H, môi trường số chung:** một lần đăng nhập, vai và đơn vị khai trong mô hình; mỗi người chỉ thấy hồ sơ của mình, của đơn vị mình hoặc được giao.
- **P, rào chắn và luồng tự động:** trạng thái chỉ đổi qua quy trình (gọi thẳng API để đổi bị chặn); từ chối và trả lại bắt buộc có lý do; mặc định người tạo không tự quyết hồ sơ của mình; hạn xử lý, quá hạn lên đầu hộp việc; việc sau khi duyệt chạy qua hàng đợi và được thử lại.
- **D, một nguồn sự thật:** dữ liệu nghiệp vụ, lịch sử và hàng đợi cùng nằm ở PostgreSQL; lịch sử nối thành chuỗi hash; mọi thay đổi báo ra ngoài bằng webhook có chữ ký.
- **I, trí tuệ:** trợ lý đề xuất giá trị một trường, người xác nhận trước khi ghi; phần tùy chọn để AI soạn tệp mô hình thành bản nháp, người xem lại rồi áp dụng (câu 15).
- **Bằng chứng:** `python3 e2e/api/check_demo.py` (tám tiêu chí); `check_case.py`, `check_process.py`, `check_events.py`.

## 5. Gọi thẳng API để lách quy trình thì sao, tài khoản máy là gì?

**Hay bị hỏi ở:** Slide 6.

Bị chặn ở máy chủ, kể cả khi dùng đúng tài khoản của ứng dụng.

- Mọi yêu cầu có cột `status` bị từ chối (403): trạng thái chỉ đổi qua `POST .../actions/{action}`, nơi quy trình kiểm người được làm và trạng thái đầu.
- Ứng dụng ngoài có một tài khoản máy với một vai hẹp (ở demo là `CUSTOMER` của mô hình `retail`, đăng ký bằng `dxos connect`); gọi API duyệt phiếu bằng chính nó trả `HTTP 403` kèm "Only STORE_STAFF can do this", trạng thái phiếu không đổi.
- Cùng token đó gọi dữ liệu của mô hình khác hoặc `/api/v1/users` cũng bị 403, nên dù ứng dụng lỗi hay bị chiếm quyền, nó vẫn chỉ làm được việc của vai mình.
- Tên bảng và cột chỉ lấy từ mô hình đã kiểm, giá trị luôn đi qua tham số; quyền xét ở mọi đường: danh sách, bộ lọc, số đếm, lịch sử.
- Token kiểm ở gateway và ở backend; thay đổi tài khoản và áp dụng mô hình ghi `audit_log`; quét mã độc tệp tải lên bật mặc định; bí mật sinh ngẫu nhiên và gitleaks quét ở mọi pull request.
- **Bằng chứng:** `examples/appliance-store/README.md` (phép thử lách); `python3 e2e/api/check_conformance.py`, `check_demo.py` (tiêu chí 4), `check_users.py`; job `Scan for secrets` của workflow `Compliance`.

## 6. Đổi mô hình khi hệ thống đang chạy có an toàn không?

**Hay bị hỏi ở:** Slide 6.

Xem trước không đổi gì, và áp dụng chỉ chạy khi mức rủi ro đã được xác nhận.

- Kế hoạch nêu thay đổi theo mức `SAFE`, `MIGRATION`, `LOSS`, các dòng đang vi phạm quy tắc mới, số hồ sơ đang xử lý bị ảnh hưởng và câu lệnh sẽ chạy.
- Đổi tên trường theo `renamed_from` giữ nguyên dữ liệu; mất bảng hay cột mà mô hình không yêu cầu thì áp dụng dừng lại.
- Trong lúc áp dụng, mô hình bị giữ; lỗi giữa chừng thì áp dụng lại để làm tiếp hoặc hủy bỏ; có quay về phiên bản trước.
- Đổi luật quy trình chỉ được khi thực thể không còn hồ sơ đang xử lý; vai `ADMIN` của nền tảng không khai báo được.
- Giới hạn: không có người thứ hai duyệt thay đổi mô hình, đây là chính sách tùy bản triển khai.
- **Bằng chứng:** `python3 e2e/api/check_change.py` (75 kiểm), `check_guards.py` (61), `check_recovery.py` (19); `ARCHITECTURE.md` mục 4.

## 7. Lịch sử hồ sơ có chống sửa lén không?

**Hay bị hỏi ở:** Slide 3 và 6.

Phát hiện được, không ngăn được; ngăn thì cần bên nhận giữ hash.

- Mỗi dòng lịch sử mang hash nối với dòng trước, có điểm neo định kỳ lưu ở kho đối tượng; một lệnh chỉ ra dòng nào đã bị sửa, xóa hoặc chèn.
- Chuỗi chỉ phát hiện: người sửa được cả cơ sở dữ liệu lẫn kho đối tượng của cùng máy chủ có thể tính lại cả chuỗi.
- Vì vậy bên nhận webhook giữ cặp `eventId` và `hash`, rồi so bằng `examples/history-witness/witness.py`; sửa lại cả chuỗi vẫn bị lộ.
- Dòng `updated` ghi cả giá trị cũ và mới của từng trường.
- **Bằng chứng:** `python3 e2e/api/check_events.py`; `examples/history-witness/README.md`; `docs/06_contest/TESTING.md` mục 4.

## 8. Dựng lại từ mã nguồn trên máy mới được không, mất mạng thì sao?

**Hay bị hỏi ở:** Slide 5 và 9.

Được, hai đường, và chạy được khi không có mạng sau khi đã cài.

- Từ mã nguồn: `deploy/make_env.sh`, rồi `cd deploy && docker compose up -d --build`; mật khẩu sinh ngẫu nhiên.
- Không cần mã nguồn: `dxos-install.sh` của bản phát hành tải gói, kiểm SHA-256, cài vào `~/.dxos`; `dxos start <tệp mô hình>` lên đủ dịch vụ, áp dụng tệp và in tài khoản `admin`.
- Đã kiểm trên container Ubuntu 24.04 mới, Docker chưa có image nào: dựng từ bản clone lên đủ dịch vụ; `dxos-install.sh` của release `v2.1.1` cài, kéo image từ GHCR và chạy được.
- Mọi dịch vụ chạy trong Docker Compose trên một máy và không gọi ra Internet, trừ khi người triển khai đặt dịch vụ AI bên ngoài cho phần soạn mô hình; cần mạng ở lần cài đầu (kéo image) và lần chạy `dxos archive` đầu (DuckDB tải extension). Đích webhook ở ngoài máy thì được thử lại khi có mạng.
- Chưa có kiểm tự động với mạng bị cắt; điều này dựa vào cách cấu hình và kiểm tay.
- **Bằng chứng:** `README.md` mục Bắt đầu nhanh; job `Test the install` và `Validate the Compose file` của workflow `Platform`; `docs/06_contest/DEMO.md` mục "Nếu mạng ở buổi thi có sự cố".

## 9. Một thành phần ngừng thì sao, từ 100 lên 100.000 người dùng thì sao?

**Hay bị hỏi ở:** Slide 9.

Lỗi được xử lý ở từng bước; về quy mô, chưa đo ở mức 100.000.

- **Keycloak ngừng giữa lúc áp dụng mô hình:** lần áp dụng dừng, mô hình bị giữ kể cả sau khi khởi động lại; `resume` hoàn tất, `abandon` đưa về phiên bản đang chạy.
- **Bước quy trình lỗi:** hồ sơ, quy trình và dòng lịch sử cùng quay về như cũ.
- **Hành động hoàn tất lỗi:** nằm ở hàng đợi, thử lại với thời gian chờ tăng dần; **bên nhận webhook lỗi:** gửi lại đúng thứ tự, bên nhận kéo lại theo `eventId`.
- **Tải:** đo đến 200 người dùng ảo; từ 4 nhân trở lên đạt p95 dưới 500 ms đến 100 người dùng đồng thời, 2 nhân đạt đến 75; danh sách 10.000 dòng có lọc trả về ở p95 là 11 ms; cả tám dịch vụ dùng khoảng 1,8 GiB RAM lúc rảnh.
- **Giới hạn:** backend chạy một bản; thử hai bản sau gateway thì trạng thái giữ lệch nhau sau một lần áp dụng mô hình, nên đây là giới hạn đã ghi, không phải khả năng đã có.
- **Bằng chứng:** `check_recovery.py`, `check_guards.py`, `check_events.py`; [`docs/04_operate/SIZING.md`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/04_operate/SIZING.md); `docs/06_contest/TESTING.md`.

## 10. Các con số 71 giây, 91,93% và 109 dòng được đo thế nào?

**Hay bị hỏi ở:** Slide 5.

Đều là số đếm được và có giới hạn, không phải số giờ công.

- **71 giây:** đo trên máy đã có sẵn image, từ thư mục bản cài rỗng; `dxos start <tệp mô hình>` đưa các dịch vụ lên đủ, tạo tài khoản `admin` và áp dụng tệp; lần đầu còn thêm thời gian tải image, chưa đo. Thêm và đổi tên một trường trên bảng 2 hồ sơ mất 0,7 giây.
- **91,93%:** một luồng ticket cơ bản, 347 dòng Java viết tay của bản Lab so với YAML 28 dòng, tính `(347 − 28) / 347`; chỉ một luồng chứ không phải cả hệ thống, không gồm AI, trao đổi nội bộ hay SLA theo ưu tiên; Core tái sử dụng mã nền tảng nên đây là mức giảm mã phải viết cho ứng dụng.
- **109 dòng:** mã bên trong ứng dụng bán hàng ví dụ, không tính chú thích và dòng trống (`app/dxos.mjs`, hàm gửi phiếu 28 dòng và hàm làm mới trạng thái 7 dòng); ứng dụng không có mã vòng duyệt, phân quyền hay lịch sử; là số của ứng dụng ví dụ này, không phải của mọi ứng dụng.
- **Bằng chứng:** `docs/06_contest/TARGETS.md` mục "Thời gian dựng và đổi"; `examples/effort-benchmark/README.md` và `measure.py`; `examples/appliance-store/README.md` mục "Bạn đã thêm gì vào ứng dụng".

## 11. Demo chạy thật hay dựng sẵn?

**Hay bị hỏi ở:** Slide 5 và 6.

Chạy thật, qua API, trên hai hệ thống riêng; dữ liệu là dữ liệu mẫu do đội tạo.

- Ứng dụng bán hàng là một hệ thống riêng ở cổng 3000 gửi phiếu sang DX-OS qua API; trạng thái quay về ứng dụng bằng sự kiện có chữ ký, không phải ứng dụng tự ghi.
- Tám tiêu chí của kịch bản được kiểm tự động bằng `check_demo.py`, và máy trình diễn có thể đưa về trạng thái sạch bằng `./reset.sh` để làm lại từ đầu.
- Ứng dụng bán hàng là ví dụ của đội, không phải hệ thống của một khách hàng; chưa có tổ chức nào dùng thật.
- Mẫu "Đổi trả hàng" ghi quyết định đổi hoặc trả; chưa có trường số tiền hoàn, thêm trường đó là một thay đổi `SAFE`, áp dụng khi đang chạy và không build lại.
- Có phương án dự phòng nếu mạng hoặc máy trình diễn có sự cố.
- **Bằng chứng:** `docs/06_contest/DEMO.md`; `examples/appliance-store/README.md`; `python3 e2e/api/check_demo.py`.

## 12. Kiểm thử và CI bao phủ đến đâu?

**Hay bị hỏi ở:** Slide 9.

Mọi thay đổi đi qua cùng một bộ kiểm trên stack thật; không có đường tắt.

- Backend: `./mvnw verify` gồm test đơn vị, định dạng và kiểm kiến trúc, dùng Testcontainers; web có kiểm kiểu, phân tích tĩnh, test đơn vị và độ phủ; trợ lý, bộ phân loại và dịch vụ soạn mô hình có bộ kiểm riêng.
- Nền tảng: các script `e2e/api/check_*.py` chạy trên stack dựng thật ở workflow `Platform`, gồm kiểm cài đặt và kiểm gói sai SHA-256 bị từ chối.
- Tuân thủ: header giấy phép, giấy phép của từng gói, danh mục image, quét bí mật; các check này là check bắt buộc của nhánh chính theo `.github/rulesets/main.json`.
- Giới hạn: dữ liệu trong các kiểm do script tạo trên stack rỗng; chưa có kiểm tự động với mạng bị cắt và chưa thử tải lớn.
- **Bằng chứng:** `docs/06_contest/TESTING.md`; `.github/workflows/`; `.github/rulesets/main.json`; tab Actions của repository.

## 13. Bốn nguyên lý kỹ thuật của đề được đáp ứng ra sao?

**Hay bị hỏi ở:** Slide 9 và 11.

Cả bốn đáp ứng ở mức một máy chạy Compose; phần còn thiếu nêu rõ trong bảng.

| Nguyên lý | Đã có | Còn thiếu |
|---|---|---|
| (i) Tách theo vòng đời dữ liệu | `dxos archive` ghi hồ sơ đã đóng ra Parquet kèm manifest có hash, `dxos archive check` kiểm lại, `dxos archive query` đọc bằng DuckDB | Phạm vi là kho hồ sơ, tệp Parquet không kèm lớp bảng |
| (ii) Hội tụ IT và OT | `examples/itot-simulator`: chỉ số vượt ngưỡng, qua HTTP hoặc cầu nối MQTT, thành hồ sơ sự cố có quy trình và quyền như hồ sơ khác | Lõi không giữ trạng thái thiết bị, chưa có bản sao số |
| (iii) Quản trị dữ liệu, phả hệ, chất lượng | Trang Danh mục dữ liệu ở `/console`, chất lượng dữ liệu (độ đầy đủ, độ mới), `dxos history verify` | Phả hệ dừng ở mô hình, chưa đến từng trường |
| (iv) Zero-Trust, GitOps, kiểm dịch mã độc, tự phục hồi | Token kiểm ở gateway và backend, tệp EICAR bị chặn, `dxos gitops status`, `dxos reconcile` dựng lại container bị xóa | Một máy chạy Compose |

- **Bằng chứng:** `docs/06_contest/DEMO.md`, Slide 11; [`DANH_GIA.md`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/dynamic-core/DANH_GIA.md); câu 5 và 14.

## 14. Còn gì chưa làm, và đề nêu bảy cụm Tầng 1 thì còn thiếu cụm nào?

**Hay bị hỏi ở:** Slide 10.

Chưa có người dùng thật; phần AI còn hẹp; bốn dịch vụ bắt buộc đủ, ba cụm còn lại một phần hoặc chưa có.

- AI: có trợ lý đề xuất giá trị một trường cho vài mẫu đã huấn luyện, và phần tùy chọn để AI soạn tệp mô hình thành bản nháp; chưa có tìm kiếm tri thức có nguồn, hỏi đáp sinh câu trả lời và tác tử nghe sự kiện.
- Duyệt nhiều cấp tuần tự và rẽ nhánh theo ngưỡng khai báo được, mới kiểm tay trên stack tạm, chưa có kiểm tự động.
- Hồ dữ liệu có lưu trữ hồ sơ đã đóng theo lịch và truy vấn từng lần chạy; dữ liệu vận hành mới vào qua bộ mô phỏng IT/OT, chưa có bản sao số.
- Một bản backend, chưa chịu lỗi nhiều nút, chưa thử tải lớn; đích webhook `chat` đã thử với Mattermost thật, chưa thử Slack thật.
- Đổi vai hoặc đơn vị của người đang đăng nhập có hiệu lực sau tối đa khoảng 5 phút; không có quyền theo từng trường.
- **Bảy cụm Tầng 1:** đội đọc bốn dịch vụ bắt buộc là điều kiện cần, phần còn lại là tầm nhìn; đây là cách đọc của đội, chưa có xác nhận của Ban tổ chức.
  Đã có một phần: cổng API kèm giới hạn tốc độ, cách ly theo đơn vị và mô hình, hàng đợi và webhook ký, lịch sử nối chuỗi hash, sao lưu khôi phục, GitOps.
  Chưa có: két bí mật, chữ ký số và PKI, đa thuê giữa các tổ chức, che dữ liệu cá nhân, tìm toàn văn, số liệu đóng băng theo kỳ, lớp ngữ nghĩa cho báo cáo, kịch bản serverless, trục streaming riêng.
  Lý do: lõi tự cài trên một máy, nên đội chọn làm sâu việc khai báo mô hình và đổi mô hình an toàn thay vì mở rộng bề ngang; mở lại nếu Ban tổ chức xác nhận cả bảy cụm là bắt buộc.
- **Bằng chứng:** [Việc tồn đọng](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/dynamic-core/BACKLOG.md); [Ma trận bằng chứng](./evidence-matrix.md) mục 4; [`DANH_GIA.md`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/dynamic-core/DANH_GIA.md) mục 3.

## 15. AI nằm ở đâu, giới hạn là gì?

**Hay bị hỏi ở:** Slide 6.

Trợ lý đề xuất giá trị một trường, và phần tùy chọn để AI soạn tệp mô hình; cả hai đều do người xác nhận.

- Trợ lý đề xuất giá trị của một trường hồ sơ và rà hồ sơ ở Hộp việc; người dùng sửa, hủy hoặc xác nhận, việc ghi đi qua API chung nên quyền và quy tắc vẫn áp dụng.
- Bộ phân loại tiếng Việt do đội tự huấn luyện, chạy trên CPU trong trợ lý, không cần mô hình ngoài; đề xuất kèm cụm chữ làm căn cứ và từ chối khi không đủ căn cứ.
- Giới hạn: số đo lấy trên câu do đội viết, chưa trên hồ sơ thật; bộ phân loại mới bật cho ba mẫu; hỏi đáp có trích nguồn, tìm kiếm tri thức và tác tử nghe sự kiện nằm ngoài phạm vi.
- Soạn mô hình: quản trị viên mô tả bằng lời trên bảng điều khiển hoặc nối Agent của mình qua MCP; AI chỉ lưu bản nháp, người xem lại rồi tự áp dụng.
  Nền tảng không kèm mô hình ngôn ngữ nào; người triển khai tự chọn dịch vụ AI hoặc Agent.
- Lõi đã có chỗ để nối: hàng đợi sự kiện, webhook có chữ ký và `GET /api/v1/events`.
- Nguồn dữ liệu và giấy phép của mô hình ở câu 19.
- **Bằng chứng:** `tools/classifier/MODEL_CARD.md`; `docs/02_build/AI.md`; `authoring/README.md`; [Việc tồn đọng](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/dynamic-core/BACKLOG.md), dòng "Phạm vi AI".

## Hướng 2. Giấy phép

| # | Câu hỏi |
|---|---|
| 16 | Giấy phép của dự án và các thành phần tuân thủ thế nào? |
| 17 | ClamAV là GPL-2.0, chạy cạnh mã Apache-2.0 có lây giấy phép không? |
| 18 | Thượng nguồn đổi giấy phép thì sao? |
| 19 | Bộ phân loại AI dùng mô hình và dữ liệu giấy phép gì? |
| 20 | Mã có phần do công cụ AI viết, đưa vào Apache-2.0 được không? |
| 21 | Ai giữ bản quyền, đóng góp được nhận theo cơ chế nào? |
| 22 | Sao không kèm Grafana cho số đo của lõi? |

## 16. Giấy phép của dự án và các thành phần tuân thủ thế nào?

**Hay bị hỏi ở:** Slide 9.

Mã của đội Apache-2.0, thành phần bên thứ ba đều theo giấy phép OSI; ngoại lệ nêu tên kèm lý do.

- Mã, tài liệu, ảnh, video và sơ đồ của đội theo Apache-2.0, có `LICENSE`, `NOTICE` và dòng SPDX ở đầu mỗi tệp mã; hai tệp phông Noto Sans theo OFL-1.1; dữ liệu của bộ phân loại theo CC-BY-4.0.
- Không dùng BUSL, SSPL, RSAL, MSCL hay phần Enterprise; không có thành phần AGPL nào trong cây mã.
- Bảng tham chiếu của đề có năm thành phần không đạt OSI: Vault, n8n, Redpanda, MongoDB và immudb; đội không dùng thành phần nào trong số này.
- Mỗi bản phát hành có gói `.tar.gz` kèm `.sha256` và SBOM CycloneDX; mỗi image kèm `LICENSE`, `NOTICE` và giấy phép của thư viện ở `/licenses`.
- Job `Check licenses` của workflow `Compliance` chạy ở mọi pull request: header, giấy phép từng gói trong SBOM, danh mục image, và `docs/05_reference/DEPENDENCY_INVENTORY.md` liệt kê mọi gói kể cả gói dev, test và plugin build.
- Mọi ngoại lệ ngoài danh sách OSI nêu tên kèm lý do ở `DEPENDENCIES.txt`: dữ liệu, phông, công cụ dựng và gói có sẵn trong image bên thứ ba.
- **Bằng chứng:** `LICENSE`, `NOTICE`, `DEPENDENCIES.txt`; `python3 .github/scripts/check_licenses.py`; `python3 .github/scripts/check_license_inventory.py check`; [Thành phần được chọn và không chọn](./dependencies.md); [Rà soát PoF](./pof-audit.md).

## 17. ClamAV là GPL-2.0, chạy cạnh mã Apache-2.0 có lây giấy phép không?

**Hay bị hỏi ở:** Slide 9.

Không lây: ClamAV chạy là một container riêng, mã của đội không liên kết với nó.

- Backend chỉ gửi tệp tải lên cho dịch vụ `clamav` qua mạng (clamd) và đọc kết quả; hai bên là hai chương trình riêng.
- Image ClamAV của dự án dựng trên image chính thức `clamav/clamav:1.5.4` ghim digest, chỉ bỏ `libclamunrar` (giấy phép UnRAR không phải OSI); thiếu thư viện đó thì backend từ chối tệp có chữ ký RAR.
- Image phát hành kèm GPL-2.0 của ClamAV và giấy phép các phần bên thứ ba ở `/licenses/THIRD-PARTY-LICENSES-clamav.txt`, nguồn ở `github.com/Cisco-Talos/clamav` tag `clamav-1.5.4`.
- Chữ ký virus do freshclam tải từ mạng phân phối chính thức của ClamAV vào volume của từng bản cài; dự án không mirror hay đóng gói chúng.
- Đội đọc ranh giới này là ranh giới giữa hai chương trình riêng; đây là cách đọc của đội, không phải ý kiến pháp lý.
- **Bằng chứng:** `DEPENDENCIES.txt` chú thích [1]; `clamav/Dockerfile`; `docs/05_reference/IMAGE_PACKAGES.md`.

## 18. Thượng nguồn đổi giấy phép thì sao?

**Hay bị hỏi ở:** Slide 9.

Bản đã ghim giữ giấy phép của nó; CI kiểm giấy phép của đúng phiên bản đang dùng mỗi khi đổi phiên bản và hàng tuần.

- Image và gói tải về đều ghim phiên bản; một bản phát hành đã có không đổi giấy phép khi thượng nguồn đổi.
- `check_upstream_licenses.py` đọc phiên bản đang dùng rồi hỏi GitHub giấy phép của dự án thượng nguồn ở đúng phiên bản đó; giấy phép tìm được phải khớp danh mục và thuộc danh sách OSI, nếu không CI đỏ, kể cả khi không nhận diện được giấy phép.
- Một pull request đổi tag bị kiểm ở phiên bản nó đề nghị; lần chạy hàng tuần bắt đầu không dùng bộ nhớ đệm, nên giấy phép đổi ở một phiên bản vẫn bị phát hiện.
- Thượng nguồn đổi sang giấy phép không mở ở bản mới thì đội giữ bản cũ hoặc gỡ thành phần, như đã làm với các thành phần không đạt OSI.
- Giới hạn: bản cũ đã ghim vẫn nhận bản vá bảo mật chỉ khi đội tự cập nhật.
- **Bằng chứng:** `.github/scripts/check_upstream_licenses.py`; job kiểm giấy phép thượng nguồn của workflow `Compliance`; `.github/licenses/component-catalog.json`.

## 19. Bộ phân loại AI dùng mô hình và dữ liệu giấy phép gì?

**Hay bị hỏi ở:** Slide 6.

Mô hình đội tự huấn luyện, không dùng mô hình ngoài; dữ liệu theo CC-BY-4.0 trong phạm vi đội có quyền.

- Mô hình là hồi quy logistic trên n-gram ký tự và từ, không dùng mạng nơ-ron hay LLM; huấn luyện bằng thư viện chuẩn của Python, chỉ CPU, chạy lại cho cùng từng byte; mã, trọng số, tập chỉnh và bộ nghiệm thu nằm trong repository.
- Câu huấn luyện và tập chỉnh do Claude (Anthropic) soạn, nên đội không khẳng định bản quyền từng câu, chỉ phát hành phần quyền mình có (nhãn, cách chọn và sắp xếp, mã sinh biến thể) theo CC-BY-4.0.
- Điều khoản của Anthropic cấm dùng phần do Claude soạn để huấn luyện chatbot hoặc mô hình sinh văn bản, và dữ liệu công khai nên bên thứ ba có thể làm vậy; điều này ghi ở thẻ dữ liệu.
- Codex không tạo dữ liệu nào; câu lạc đề lấy từ MASSIVE; bộ nghiệm thu do đội viết tay.
- CC-BY-4.0 không thuộc danh sách OSI nhưng là giấy phép dữ liệu mở, và nằm trong danh sách ngoại lệ có tên của `DEPENDENCIES.txt`.
- **Bằng chứng:** `tools/classifier/MODEL_CARD.md`; `tools/classifier/data/DATA_CARD.md`; `NOTICE`; `DEPENDENCIES.txt`.

## 20. Mã có phần do công cụ AI viết, đưa vào Apache-2.0 được không?

**Hay bị hỏi ở:** Slide 9.

Đội công khai việc dùng công cụ, người gửi chịu trách nhiệm về từng thay đổi và về giấy phép của nó.

- Đội dùng Claude (Anthropic) và Codex (OpenAI) để viết nháp mã và tài liệu; 443 trong 1436 commit trên `Khuong/main` (tính đến ngày 07/12/2026) mang dòng `Co-Authored-By` của công cụ, và GitHub hiện chúng ở trang người đóng góp; không phải commit nào dùng công cụ cũng mang dòng đó.
- Người gửi pull request đọc, chạy và chịu trách nhiệm về từng thay đổi; công cụ không tự gộp vào nhánh nào.
- Mọi thay đổi đi qua cùng kiểm tra của CI: biên dịch, định dạng, kiểm đầu-cuối, kiểm giấy phép, quét bí mật.
- Giấy phép của phần đóng góp do người gửi bảo đảm; thư viện mới qua kiểm OSI trước khi thêm, nên mã sinh ra không kéo theo thành phần ngoài danh sách.
- Địa vị bản quyền của phần do công cụ AI soạn là chủ đề pháp lý còn đang thay đổi; đội không khẳng định thay.
- **Bằng chứng:** `git log --grep "Co-Authored-By"`; mục "Công cụ AI hỗ trợ" của `CONTRIBUTING.md`; job `Check licenses` và `Scan for secrets`.

## 21. Ai giữ bản quyền, đóng góp được nhận theo cơ chế nào?

**Hay bị hỏi ở:** Slide 9.

Tên ghi ở `NOTICE` và header là HaUI-ImplSolution; đóng góp vào theo chính Apache-2.0, chưa có CLA hay DCO.

- `NOTICE` ghi "Copyright 2026 HaUI-ImplSolution", và mỗi tệp mã có dòng `SPDX-FileCopyrightText: 2026 HaUI-ImplSolution`; `reuse lint` kiểm các dòng này ở mọi pull request.
- Theo mục 5 của Apache-2.0, đóng góp gửi vào dự án mặc định theo chính giấy phép đó; repository chưa yêu cầu ký CLA hay `Signed-off-by`.
- Đội không khẳng định thay về quan hệ pháp lý giữa đội, nhà trường và các cá nhân đóng góp.
- **Bằng chứng:** `NOTICE`; `REUSE.toml`; `CONTRIBUTING.md`; `LICENSE` mục 5.

## 22. Sao không kèm Grafana cho số đo của lõi?

**Hay bị hỏi ở:** khi hội đồng hỏi về giám sát.

Vì giấy phép của hai gói đi kèm trong image, theo cách đội đọc.

- Image `grafana/grafana:12.4.15` đóng gói trong giao diện web hai gói `@locker/near-membrane-shared` và `@locker/near-membrane-shared-dom` 0.14.0.
- `package.json` của hai gói ghi MIT, nhưng tệp `LICENSE.txt` phát hành kèm là Terms of Use của Salesforce, cấm người dùng ở nước bị Mỹ cấm vận, buộc bồi thường và cho thu dữ liệu sử dụng; theo đội đọc, nó không đạt định nghĩa nguồn mở của OSI.
- Mã của Grafana vẫn khai AGPL-3.0; phần không đạt là hai gói đi kèm, nên đội không đưa image này vào dự án.
- Lõi phát số đo theo định dạng Prometheus; dự án kèm Prometheus (Apache-2.0) tùy chọn, và người triển khai nối công cụ giám sát của mình vào.
- **Bằng chứng:** `npm pack @locker/near-membrane-shared@0.14.0` rồi mở `package/LICENSE.txt`; `deploy/docker-compose.prometheus.yml`.

## Hướng 3. Hướng phát triển và các phản bác

| # | Câu hỏi |
|---|---|
| 23 | Nếu nói trong một câu, DX-OS là gì, và phần đã làm nhỏ như vậy thì giá trị ở đâu? |
| 24 | Đã có người dùng thật chưa, ba nỗi đau lấy từ đâu? |
| 25 | Hai vụ Air Canada và Replit, DX-OS có chặn được không, AI làm sai thì ai chịu trách nhiệm? |
| 26 | Khác gì low-code, công cụ duyệt kéo thả hay các đội khai báo bằng manifest? |
| 27 | Hệ thống đã có quy trình riêng, hoặc hãng lớn tự làm lớp này, thì DX-OS còn gì? |
| 28 | Hôm nay Agent làm được gì, để AI sửa quy trình có nguy hiểm không? |
| 29 | Kho kỹ năng khác kho prompt ở đâu, ai bảo đảm một kỹ năng an toàn? |
| 30 | Mạng tri thức là gì, sao các bên chịu tham gia, bên kia có làm hại mình không? |
| 31 | Đã có chuẩn mở nào cho việc này chưa, DX-OS định đi đến đâu? |
| 32 | Tầm nhìn rộng hơn nhiều so với bản chạy, sao không làm sâu một thứ? |
| 33 | Luật bảo vệ dữ liệu cá nhân: DX-OS giúp được gì? |
| 34 | Nguồn mở thì dự án duy trì thế nào, cộng đồng đóng góp ra sao? |

## 23. Nếu nói trong một câu, DX-OS là gì, và phần đã làm nhỏ như vậy thì giá trị ở đâu?

**Hay bị hỏi ở:** Slide 4, 5 và 6.

Một lớp giữ lan can cho người và AI cùng làm việc trong tổ chức; phần đã làm nhỏ nhưng chạy thật và là nền cho các hướng sau.

- Lan can nghĩa là quy trình viết ra được, mọi hành động có dấu vết, mọi thay đổi có kiểm soát, dữ liệu ở yên nguồn.
- Hôm nay là một lõi nguồn mở dựng hệ thống hồ sơ có quy trình từ một tệp mô hình; nó gỡ hai nỗi đau: không chứng minh được và không dám đổi quy trình.
- Giá trị của phần nhỏ này: kiểm được (tám mục kiểm tự động của kịch bản, mười bốn bản phát hành từ `v1.0.0` đến `v2.2.1`, dựng hệ thống từ một tệp trong 71 giây) và là nền: sự kiện có chữ ký, chuỗi bằng chứng, tài khoản máy với vai hẹp và kế hoạch rủi ro đều đã chạy.
- Ốc đảo và việc mỗi nơi dựng lại cùng một quy trình là hướng phát triển (kho kỹ năng, mạng tri thức), chưa chạy; thang năm bậc ở Slide 4 phân biệt phần đã chạy.
- **Bằng chứng:** `python3 e2e/api/check_demo.py`; [Ma trận bằng chứng](./evidence-matrix.md); [`docs/06_contest/TRINH_BAY.md`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/06_contest/TRINH_BAY.md) slide 4, 5, 6 và 11; `ROADMAP.md`.

## 24. Đã có người dùng thật chưa, ba nỗi đau lấy từ đâu?

**Hay bị hỏi ở:** Slide 3 và 10.

Chưa; ba nỗi đau là giả thuyết của đội.

- Chưa có tổ chức nào dùng thật; mọi kiểm chạy trên dữ liệu do script tạo trên stack rỗng.
- Ba nỗi đau (không chứng minh được, không dám đổi quy trình, ốc đảo) chưa qua phỏng vấn.
- Hai vụ Air Canada và Replit là chuyện có thật nhưng đội đọc qua báo chí, chưa đọc hồ sơ gốc, và không dùng chúng như số liệu khảo sát.
- Bước tiếp theo là một sandbox nhỏ để thử tính khả thi và nhu cầu: chạy thử một quy trình thật ở một đơn vị (duyệt hoàn tiền hoặc duyệt chi) để biết nỗi đau nào là thật; có thể ba nỗi đau không đúng như đội nghĩ, và đó chính là điều cần kiểm.
- **Bằng chứng:** câu 14; slide 3 và 10 của `docs/06_contest/TRINH_BAY.md`.

## 25. Hai vụ Air Canada và Replit, DX-OS có chặn được không, AI làm sai thì ai chịu trách nhiệm?

**Hay bị hỏi ở:** Slide 2 và 3.

Không chặn được chatbot nói sai hay một công cụ có quyền thẳng vào cơ sở dữ liệu; DX-OS giữ lan can cho việc đi qua lõi và làm rõ ai làm gì, còn trách nhiệm thuộc tổ chức.

- DX-OS không bảo đảm một chatbot nói đúng; với kiểu vụ Air Canada, nó giúp truy lại ai làm gì và dựa trên gì.
- Agent đi qua lõi chỉ là một tài khoản máy với vai hẹp: không đổi được trạng thái ngoài quy trình, và thay đổi mô hình làm mất dữ liệu bị từ chối nếu không xác nhận rõ.
- Với kiểu vụ Replit, điều đó chỉ đúng khi Agent không được cấp quyền vào máy chủ hay cơ sở dữ liệu; DX-OS không thay việc phân quyền hạ tầng và sao lưu.
- Hôm nay AI trong DX-OS chỉ đề xuất giá trị một trường và soạn bản nháp mô hình; người xác nhận trước khi ghi hoặc áp dụng, và chịu trách nhiệm về quyết định đó.
- Nhãn "hành động của Agent" và bằng chứng đính kèm mỗi quyết định chưa có; nghĩa vụ pháp lý cụ thể cần người am hiểu pháp lý xác nhận.
- **Bằng chứng:** `python3 e2e/api/check_demo.py` (tiêu chí 4); `python3 e2e/api/check_conformance.py`; câu 5 và 15; `docs/02_build/AI.md`.

## 26. Khác gì low-code, công cụ duyệt kéo thả hay các đội khai báo bằng manifest?

**Hay bị hỏi ở:** Slide 4 và 5.

Điểm khác là việc ép thực thi và đổi quy trình có kế hoạch rủi ro, trên phần mềm nguồn mở chạy tại máy của người dùng.

- Công cụ kéo thả và nền tảng luồng tự động nối ứng dụng và chạy luồng, thường gắn với một nhà cung cấp hoặc tính phí theo người dùng; DX-OS giữ quy trình: ép quy tắc ở máy chủ, lịch sử chống sửa, đổi quy trình có kế hoạch rủi ro.
- Một tệp mô hình khai báo cả dữ liệu, quyền và quy trình; lõi dựng bảng, tài khoản và vai, API, quy trình và giao diện từ đó; mười mẫu đi kèm có 285 dòng khai báo và 0 dòng mã (`tools/count_own_code.py`).
- Các nền low-code đội xem đầu tiên bị loại vì giấy phép: NocoBase có điều khoản cấm cung cấp sản phẩm no-code, low-code hay PaaS xây trên nó; Directus theo giấy phép có điều kiện, không thuộc OSI; Strapi trộn phần MIT với phần Enterprise đóng.
- Supabase được đọc để học kiến trúc; lõi tự viết API chung vì cần đọc mô hình lúc chạy và chặn đổi trạng thái ngoài quy trình.
- Đội chưa chạy sản phẩm hay kho mã của các đội khác và không có bảng so sánh chi tiết; một số đội cũng khai báo dữ liệu, quyền và quy trình trong một tệp, đội chỉ đọc tài liệu của họ.
- **Bằng chứng:** [Thành phần được chọn và không chọn](./dependencies.md) mục 3; `docs/02_build/MODEL.md`; `docs/06_contest/TARGETS.md`; `e2e/api/check_change.py`.

## 27. Hệ thống đã có quy trình riêng, hoặc hãng lớn tự làm lớp này, thì DX-OS còn gì?

**Hay bị hỏi ở:** Slide 4 và 5.

Nếu hệ thống đó đã giữ trách nhiệm đầy đủ thì không cần DX-OS; đội nhắm chỗ quy trình chưa nằm trong hệ thống nào hoặc rải ở nhiều ứng dụng.

- DX-OS không thay hệ thống đang chạy mà gắn vào: ở demo, ứng dụng bán hàng có sẵn thêm 109 dòng để gửi phiếu sang và nhận trạng thái về, không có mã vòng duyệt.
- Giá trị nằm ở việc người giữ quy trình đổi được quy trình bằng một tệp, biết trước hậu quả, và lịch sử khó sửa lén, mà không chờ nhà cung cấp.
- Một hãng lớn có thể làm lớp tương tự; điều đội dựa vào là nguồn mở, chạy tại máy của người dùng, và quy trình là tệp mang đi được, không khóa vào một nhà cung cấp (xem câu 34).
- Chưa có người dùng thật nên đội chưa biết chỗ nào thật sự đang thiếu; đội không có so sánh chi tiết với sản phẩm cụ thể.
- **Bằng chứng:** `examples/appliance-store/README.md`; câu 24 và 26; slide 5 và 9 của `docs/06_contest/TRINH_BAY.md`.

## 28. Hôm nay Agent làm được gì, để AI sửa quy trình có nguy hiểm không?

**Hay bị hỏi ở:** Slide 6.

Hôm nay Agent là một tài khoản máy với vai hẹp; vòng AI tự cải tiến là kế hoạch và không có đường tắt.

- Một Agent là tài khoản máy (OIDC) với vai hẹp, làm việc qua API chung nên quyền, quy tắc và quy trình vẫn áp dụng.
- Lõi có chỗ để Agent đọc việc mới: hàng đợi sự kiện, webhook có chữ ký, `GET /api/v1/events`; gửi lại cùng việc dùng `Idempotency-Key` thì không bị làm hai lần.
- Agent của quản trị viên soạn được mô hình thành bản nháp qua MCP; Agent không áp dụng được, người xem lại rồi áp dụng.
- Chưa có: nhãn "hành động của Agent", bằng chứng đính kèm mỗi quyết định.
- Vòng tự cải tiến có kiểm soát (AI chỉ ra chỗ nghẽn và đề xuất, kế hoạch báo rủi ro, người duyệt, đo lại) là kế hoạch, chưa chạy; dữ liệu đầu vào đã có (thời gian xử lý, tỷ lệ đúng hạn).
- Theo thiết kế, thay đổi mức `LOSS` bị từ chối nếu người duyệt chưa xác nhận rõ và thay đổi làm hồ sơ cũ vi phạm bị từ chối hẳn; AI không có đường tắt riêng.
- **Bằng chứng:** câu 6 và 15; `docs/03_integrate/API.md`; `docs/03_integrate/EXTENSIONS.md`; slide 6 của `docs/06_contest/TRINH_BAY.md`.

## 29. Kho kỹ năng khác kho prompt ở đâu, ai bảo đảm một kỹ năng an toàn?

**Hay bị hỏi ở:** Slide 7.

Một kỹ năng là tệp mô hình mà lõi ép thực thi, không phải lời hướng dẫn; tổ chức áp dụng vẫn chịu trách nhiệm về quy trình mình lấy về.

- Một lời hướng dẫn thì Agent có thể bỏ qua; một kỹ năng ép trạng thái chỉ đổi qua quy trình, vai nào làm được bước nào, bước nào cần người duyệt, hạn xử lý.
- Mô hình ở mức 1 và 2 không chứa dòng mã nào (mười mẫu có 285 dòng khai báo, 0 dòng mã), nên tệp kỹ năng không chạy mã tùy ý.
- Nếu một kỹ năng viết sai (kế toán trưởng viết nhầm một điều kiện): `dxos lint` kiểm tệp, `dxos plan` báo hồ sơ đang mở nào bị ảnh hưởng, người duyệt rồi mới áp dụng; trách nhiệm với quy trình đã lấy về thuộc tổ chức áp dụng, giống một thư viện nguồn mở.
- Chưa có: định dạng gói chuẩn, kho công khai, dấu "đã kiểm", phiên bản và cập nhật kỹ năng, hướng dẫn cho Agent; dấu "đã kiểm" khi có sẽ nghĩa là qua kiểm tự động, không phải bảo đảm đúng nghiệp vụ hay pháp luật.
- **Bằng chứng:** `docs/02_build/MODEL.md`; câu 3 và 26; slide 7 của `docs/06_contest/TRINH_BAY.md`.

## 30. Mạng tri thức là gì, sao các bên chịu tham gia, bên kia có làm hại mình không?

**Hay bị hỏi ở:** Slide 8.

Mỗi Agent có kho tri thức riêng và biết phải hỏi ở đâu, thay vì gom dữ liệu về một chỗ; đây là hướng phát triển, nền móng mới có một phần.

- Thứ được chia sẻ là bản đồ cho biết ai biết điều gì; kho được hỏi tự quyết trả lời phần nào theo quyền, kèm nguồn; cần làm gì thì gửi yêu cầu, bên nhận xử lý theo quy trình của họ.
- Đội không dùng mã hay sản phẩm của OKDB; chỉ mượn ý hỏi đúng nơi thay vì gom dữ liệu, và thêm hành động cùng bằng chứng.
- Nền đã có: tệp mô hình khai dữ liệu và quyền, OpenAPI sinh từ mô hình đang chạy, tài khoản máy với vai hẹp, sự kiện ký HMAC với `eventId` chống trùng, chuỗi hash.
- Sao các bên chịu tham gia: không ai phải giao dữ liệu; mạng cần đủ nhiều bên mới có giá trị, nên trước hết nó hữu ích bên trong một tổ chức, giữa các bộ phận.
- Bên kia có làm hại mình không: yêu cầu từ ngoài đi qua quy trình và quyền của bên nhận, qua tài khoản máy với vai hẹp.
- Chưa có: bản đồ tri thức, việc chọn đúng kho, đưa tài liệu và kinh nghiệm vào kho, liên kết danh tính giữa các bản cài; chọn sai kho hay kho trả lời sai thì ai chịu là câu hỏi chưa giải.
- **Bằng chứng:** `examples/appliance-store/README.md`; `docs/03_integrate/EXTENSIONS.md`; câu 5, 7 và 28; slide 8 của `docs/06_contest/TRINH_BAY.md`.

## 31. Đã có chuẩn mở nào cho việc này chưa, DX-OS định đi đến đâu?

**Hay bị hỏi ở:** Slide 8.

Có chuẩn cho từng phần; đội chưa khảo sát đủ sâu để nói chuẩn nào dùng lại được, và chưa có đặc tả riêng.

- Bậc xa nhất là "thành chuẩn": nhiều nơi cùng mô tả theo một cách thì cách đó có thể thành một chuẩn mở, như HTTP với web; đội chưa có đặc tả công khai và chưa có bên thứ hai dùng.
- Theo hiểu biết của đội, đã có chuẩn cho trao đổi dữ liệu giữa tổ chức (như EDI, X-Road) và giao thức cho Agent dùng công cụ hoặc gọi nhau (như MCP, A2A); đội chưa đánh giá chúng đủ sâu.
- Nguyên tắc của đội: dùng lại chuẩn nào phủ được, và chỉ làm riêng phần chưa chuẩn nào có.
- Hôm nay phần gần nhất là định dạng tệp mô hình có đánh phiên bản và API sinh riêng cho mỗi mô hình.
- **Bằng chứng:** `docs/02_build/MODEL.md`; câu 30; slide 8 của `docs/06_contest/TRINH_BAY.md`.

## 32. Tầm nhìn rộng hơn nhiều so với bản chạy, sao không làm sâu một thứ?

**Hay bị hỏi ở:** Slide 4 và 8.

Đúng là rộng hơn nhiều, và thang năm bậc ở Slide 4 tách rõ; mọi hướng đứng trên cùng một lõi đã chạy.

- Đã chạy hai bậc "mọi lĩnh vực" và "ai cũng viết được", và một phần "dùng lại được"; "nối các nơi" và "thành chuẩn" là hướng.
- Đội không nói các hướng đã chạy; thứ tự xây nằm ở `ROADMAP.md`, và bước đầu là thử với một đơn vị thật để biết hướng nào đáng làm sâu trước.
- **Bằng chứng:** `ROADMAP.md`; câu 14 và 24; slide 4 và 8 của `docs/06_contest/TRINH_BAY.md`.

## 33. Luật bảo vệ dữ liệu cá nhân: DX-OS giúp được gì?

**Hay bị hỏi ở:** Slide 8 và 9.

DX-OS giữ dữ liệu ở máy của đơn vị; đội không tuyên bố đạt chuẩn tuân thủ.

- Đội chỉ nói điều luật nêu: Luật số 91/2025/QH15 và Nghị định 356/2025/NĐ-CP có hiệu lực từ 01/01/2026; chuyển dữ liệu cá nhân ra nước ngoài phải lập hồ sơ đánh giá tác động và gửi cơ quan chuyên trách trong 60 ngày kể từ lần chuyển đầu tiên.
- DX-OS tự cài trên máy của đơn vị nên dữ liệu ở lại đó; trợ lý AI chạy trên CPU trong mạng nội bộ, không gửi hồ sơ ra ngoài; phần soạn mô hình bằng AI, nếu bật, gửi lời mô tả và tệp mô hình, không gửi hồ sơ, tới dịch vụ người triển khai chọn.
- Với mạng tri thức, thiết kế là dữ liệu cá nhân ở yên nguồn và mỗi kho trả lời theo quyền của người hỏi; đây là thiết kế, chưa chạy.
- Nghĩa vụ cụ thể của từng đơn vị cần người am hiểu pháp lý xác nhận.
- **Bằng chứng:** `docs/04_operate/OPERATIONS.md`, mục "Dữ liệu cá nhân ra nước ngoài"; `docs/02_build/AI.md`.

## 34. Nguồn mở thì dự án duy trì thế nào, cộng đồng đóng góp ra sao?

**Hay bị hỏi ở:** Slide 9 và 10.

Lõi vẫn mở và duy trì nhờ cộng đồng đóng góp; đội không nêu số tiền hay quy mô vì chưa có số liệu thật.

- Lớp này phải là nguồn mở: tổ chức không giao quy trình và dữ liệu cho một nhà cung cấp kín, và các bên là đối thủ của nhau không chịu dùng chung lớp của một đối thủ.
- Duy trì nhờ cộng đồng: mẫu và kỹ năng đóng góp qua pull request, người trong nghề viết; hỗ trợ và vận hành là dịch vụ.
- Thêm một nghiệp vụ là thêm một tệp mô hình: đặt vào `backend/dx-engine/src/main/resources/templates/` và khai trong `index.json`; kiểm bằng `POST /api/v1/models/plan` hoặc `dxos plan`; tệp sai mẫu ở `e2e/fixtures/invalid-models/`.
- Thêm họ mẫu quy trình mới là thêm một `ProcessFamily` và tệp BPMN cùng tên trong `dx-engine`.
- `CONTRIBUTING.md` nêu quy trình nhánh, pull request và kiểm trước khi gửi; có mẫu issue và pull request ở `.github/`; CI chạy riêng cho backend, web, nền tảng, phụ thuộc và tuân thủ.
- **Bằng chứng:** `CONTRIBUTING.md`; `.github/ISSUE_TEMPLATE/`; `.github/workflows/`; câu 16 và 21; slide 9 của `docs/06_contest/TRINH_BAY.md`.
