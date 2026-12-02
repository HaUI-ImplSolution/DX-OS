# Bộ trả lời câu hỏi hội đồng

Những câu hội đồng dễ hỏi sau phần trình diễn, kèm câu trả lời của đội cho bản `2.1.1`.
Mười câu đầu theo thứ tự câu hỏi định hướng ở mục 13 của [đề thi](https://vfossa.vn/tin-tuc/de-thi-phan-mem-nguon-mo-olp-2026-798.html); các câu từ 12 đến 23 là câu hỏi phụ hay gặp; các câu từ 24 trở đi nối từ bài trình bày và phần trình diễn, gồm tầm nhìn, các con số trong slide và các bước của demo.
Mỗi câu trả lời nói được trong khoảng nửa phút.
Dòng **Bằng chứng** là chỗ mở ngay khi hội đồng muốn xem: đường dẫn trong repository, lệnh, bước CI.
Số liệu chỉ lấy từ số đã đo; chưa đo thì nói chưa đo.
Mức hoàn thiện của từng tính năng ở [Ma trận bằng chứng](./evidence-matrix.md), việc chưa làm ở [Việc tồn đọng](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/dynamic-core/BACKLOG.md).

| # | Câu hỏi |
|---|---|
| 1 | Open-Core nằm ở đâu, thành phần nào chạy headless? |
| 2 | Vì sao chọn kiến trúc và stack này, giấy phép gì? |
| 3 | Đổi ứng dụng nghiệp vụ thì lõi có phải đổi không? |
| 4 | Định danh, cổng API, dữ liệu và luồng công việc được cung cấp dùng chung thế nào? |
| 5 | Điểm nào thể hiện H-P-D-I thay vì một dashboard CRUD? |
| 6 | AI nằm ở đâu, dữ liệu và giới hạn là gì? |
| 7 | Một thành phần ngừng thì hệ thống ra sao? |
| 8 | Dựng lại từ mã nguồn trên máy mới được không? |
| 9 | Từ 100 lên 100.000 người dùng thì sao? |
| 10 | Cộng đồng muốn đóng góp thì làm thế nào? |
| 11 | Còn gì chưa làm? |
| 12 | Đội tự viết gì, khi đã dùng nhiều phần mềm nguồn mở? |
| 13 | Sao không dùng nền low-code có sẵn? |
| 14 | Lõi "không giao diện" mà sao có bảng điều khiển và trang quản trị Keycloak? |
| 15 | Đổi mô hình khi hệ thống đang chạy có an toàn không? |
| 16 | Lịch sử hồ sơ có chống sửa lén không? |
| 17 | Bảo mật: gọi thẳng API để lách quy trình thì sao? |
| 18 | Giấy phép tuân thủ thế nào? |
| 19 | Mã có phần do công cụ AI viết, đội kiểm soát thế nào? |
| 20 | Sao không kèm Grafana cho số đo của lõi? |
| 21 | Mất mạng thì hệ thống có chạy được không? |
| 22 | Nhiều đội cũng khai báo nghiệp vụ bằng manifest hoặc gói, DX-OS khác ở đâu? |
| 23 | Đề nêu bảy cụm dịch vụ Tầng 1, DX-OS còn thiếu cụm nào và vì sao? |
| 24 | Nếu nói trong một câu, DX-OS là gì và giải bài toán nào? |
| 25 | Phần đã làm nhỏ như vậy, giá trị nằm ở đâu? |
| 26 | Đã có người dùng thật chưa, ba nỗi đau lấy từ đâu? |
| 27 | Hai vụ Arup và Air Canada, DX-OS có chặn được không? |
| 28 | AI làm sai thì ai chịu trách nhiệm? |
| 29 | Khác gì công cụ duyệt kéo thả hay nền tảng chạy luồng tự động? |
| 30 | Hai con số 71 giây và 91,93% được đo thế nào? |
| 31 | "Tích hợp 109 dòng" gồm những gì? |
| 32 | Sao mẫu trả hàng trong demo không có số tiền hoàn? |
| 33 | Ứng dụng tự duyệt phiếu thì bị chặn: tài khoản máy là gì? |
| 34 | Hôm nay Agent làm được gì với DX-OS? |
| 35 | Để AI sửa quy trình có nguy hiểm không? |
| 36 | Kho kỹ năng khác kho prompt ở đâu, ai bảo đảm một kỹ năng an toàn? |
| 37 | Mạng cam kết là gì, có dùng OKDB không, đã chạy chưa? |
| 38 | Sao các bên chịu dùng chung một kỹ năng, và bên kia có làm hại mình không? |
| 39 | Luật bảo vệ dữ liệu cá nhân: DX-OS giúp được gì? |
| 40 | Nguồn mở thì dự án duy trì thế nào? |
| 41 | Bốn nguyên lý kỹ thuật của đề được đáp ứng ra sao? |
| 42 | "Giao thức quy trình mở" là gì, đã có chuẩn nào chưa? |

## 1. Open-Core nằm ở đâu, thành phần nào chạy headless?

- Tầng 1 là lõi: dịch vụ `dx-engine` (áp dụng mô hình, API chung, Flowable nhúng) cùng thư viện `dx-core`, Keycloak, APISIX, PostgreSQL và SeaweedFS.
  Không thành phần nào có trang cho người dùng cuối; mọi thứ qua API.
- Tầng 2 là ứng dụng: giao diện react-admin dựng từ metadata, portal và màn hình giám sát.
- Tầng 3 chỉ là tệp mô hình, không có mã.
- Mã lõi không chứa tên thực thể, vai hay luồng của một lĩnh vực; `dx-model` không phụ thuộc module nào, `dx-core` không phụ thuộc `dx-engine`.
- **Bằng chứng:** `ARCHITECTURE.md` mục 1 và 2; `backend/dx-engine/src/test/.../ArchitectureTest.java`; [Ma trận bằng chứng](./evidence-matrix.md) mục 1.

## 2. Vì sao chọn kiến trúc và stack này, giấy phép gì?

- Dùng phần mềm nguồn mở trưởng thành cho từng việc: Keycloak cho định danh, APISIX cho cổng, PostgreSQL cho dữ liệu, SeaweedFS cho tệp, Flowable cho quy trình, pgschema để đổi lược đồ.
  Đội tự viết phần nối chúng theo một tệp mô hình.
- Java 21 và Spring Boot vì ranh giới giữa các module kiểm được lúc biên dịch.
- Mã, tài liệu, ảnh, video và sơ đồ của đội theo Apache-2.0, hai tệp phông Noto Sans theo OFL-1.1; cả hai giấy phép đều được OSI công nhận và không xung đột.
  Dữ liệu của bộ phân loại hồ sơ theo CC-BY-4.0, giấy phép dữ liệu mở.
  Thành phần phần mềm bên thứ ba theo giấy phép OSI; không dùng BUSL, SSPL, RSAL, MSCL hay phần Enterprise.
- Bảng tham chiếu của đề có năm thành phần không đạt OSI: Vault, n8n, Redpanda, MongoDB và immudb.
  Đội không dùng thành phần nào trong số này; đó là quyết định thiết kế theo cam kết chỉ dùng phần mềm nguồn mở.
- **Bằng chứng:** [Thành phần được chọn và không chọn](./dependencies.md); `DEPENDENCIES.txt`; `sbom/`; job `Check licenses` của workflow `Compliance`.

## 3. Đổi ứng dụng nghiệp vụ thì lõi có phải đổi không?

- Không: nghiệp vụ nằm hoàn toàn trong tệp mô hình.
  Thư viện mẫu có mười mô hình, từ mượn thiết bị, cấp quyền IT, đặt phòng đến bàn một cửa của sinh viên, phủ cả ba họ quy trình và cùng chạy trên một lõi.
- Đưa một mô hình thuộc họ khác vào thì chạy được mà không sửa mã lõi, không build lại giao diện.
- Hai mô hình dùng cùng tên vai vẫn không vào được dữ liệu của nhau, vì mỗi mô hình có Keycloak client riêng cho vai của nó.
- **Bằng chứng:** `backend/dx-engine/src/main/resources/templates/`; `python3 e2e/api/check_demo.py` (tiêu chí 6); `python3 e2e/api/check_conformance.py` (cách ly giữa mô hình).

## 4. Định danh, cổng API, dữ liệu và luồng công việc được cung cấp dùng chung thế nào?

| Dịch vụ | Cách cung cấp |
|---|---|
| Định danh và SSO | Keycloak; vai, client và nhóm đơn vị sinh từ mô hình; quản trị người dùng ngay ở bảng điều khiển; quản trị viên có thể bị bắt nhập mã một lần (`STAFF_OTP_FLOW=CONDITIONAL`) |
| Cổng API | APISIX là cửa duy nhất: kiểm token, giới hạn tốc độ, định tuyến; route không kiểm token nằm trong danh sách công khai kiểm bởi `check_routes.py`; backend kiểm token lần hai |
| Dữ liệu có cấu trúc | PostgreSQL, mỗi mô hình một schema `m_<tên>`; bảng, ràng buộc, chỉ mục sinh từ mô hình |
| Dữ liệu phi cấu trúc | SeaweedFS qua API S3, trường `file` của mô hình, quét ClamAV, link tải có hạn |
| Luồng công việc | Flowable nhúng; ba họ mẫu `approval`, `work_item`, `reservation`; trạng thái hồ sơ chỉ đổi qua quy trình |

- **Bằng chứng:** `ARCHITECTURE.md` mục 3 đến 6 và 13; `python3 e2e/api/check_routes.py`; `python3 e2e/api/check_api.py`.

## 5. Điểm nào thể hiện H-P-D-I thay vì một dashboard CRUD?

- **H, môi trường số chung:** một lần đăng nhập, vai và đơn vị khai trong mô hình; sinh viên chỉ thấy hồ sơ của mình, cán bộ chỉ thấy hồ sơ của đơn vị mình hoặc được giao, và xử lý từ hộp việc.
- **P, rào chắn (Poka-yoke) và luồng tự động:** các rào chắn nằm ở máy chủ, không ở giao diện; trạng thái chỉ đổi qua quy trình (gọi thẳng API để đổi bị chặn); từ chối và trả lại bắt buộc có lý do; người tạo không tự quyết hồ sơ của mình; hạn xử lý, quá hạn lên đầu hộp việc; việc sau khi duyệt chạy qua hàng đợi và được thử lại.
- **D, một nguồn sự thật, không ốc đảo dữ liệu:** dữ liệu nghiệp vụ, lịch sử và hàng đợi cùng nằm ở PostgreSQL; lịch sử hồ sơ nối thành chuỗi hash; mọi thay đổi báo ra ngoài bằng webhook có chữ ký.
- **I, trí tuệ:** một thành phần, trợ lý đề xuất giá trị một trường bằng bộ phân loại tự huấn luyện, người xác nhận trước khi ghi nên con người vẫn nằm trong vòng quyết định (xem câu 6 và 11).
- **Bằng chứng:** `python3 e2e/api/check_demo.py` (tám tiêu chí của kịch bản trình diễn); `check_case.py`, `check_process.py`, `check_events.py`.

## 6. AI nằm ở đâu, dữ liệu và giới hạn là gì?

- Trợ lý nghiệp vụ đề xuất giá trị một trường của hồ sơ và rà hồ sơ ở Hộp việc; người dùng sửa, hủy hoặc xác nhận trước khi ghi qua API Core.
- Mô hình do đội tự huấn luyện: bộ phân loại hồ sơ tiếng Việt chạy trên CPU ngay trong trợ lý, không cần mô hình ngoài; đề xuất kèm cụm chữ của hồ sơ làm căn cứ, và từ chối khi không đủ căn cứ.
- Dữ liệu: câu huấn luyện là bản nháp do Claude (Anthropic) viết, theo CC-BY-4.0 trong phạm vi đội có quyền; tập chỉnh ngưỡng do Claude viết; điều khoản của Anthropic cấm dùng phần do Claude soạn để huấn luyện chatbot hoặc mô hình sinh văn bản, và dữ liệu công khai nên bên thứ ba có thể làm vậy, ghi ở thẻ dữ liệu; Codex không tạo dữ liệu nào; câu lạc đề lấy từ MASSIVE; bộ nghiệm thu do đội viết tay.
  Mã, trọng số, tập chỉnh và bộ nghiệm thu nằm trong repository.
- Giới hạn: số đo lấy trên câu do đội viết, chưa trên hồ sơ thật, và bộ nghiệm thu đã được đo ba lần; bộ phân loại mới bật cho ba mẫu; hỏi đáp có trích nguồn, tìm kiếm tri thức và tác tử nghe sự kiện nằm ngoài phạm vi.
- Lõi đã có sẵn chỗ để nối: hàng đợi sự kiện, webhook có chữ ký và `GET /api/v1/events` cho tác tử đọc việc mới, còn ghi lại vẫn đi qua API chung nên quyền, quy tắc và quy trình vẫn áp dụng.
- **Bằng chứng:** `tools/classifier/MODEL_CARD.md`; `tools/classifier/data/DATA_CARD.md`; [Việc tồn đọng](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/dynamic-core/BACKLOG.md), dòng "Phạm vi AI"; `docs/dynamic-core/README.md`, mục "Cam kết nguồn mở".

## 7. Một thành phần ngừng thì hệ thống ra sao?

- **Keycloak ngừng giữa lúc áp dụng mô hình:** lần áp dụng dừng, mô hình bị giữ kể cả sau khi khởi động lại; `resume` hoàn tất lần đó, `abandon` đưa bảng về phiên bản đang chạy.
  Khi Keycloak từ chối tài khoản dịch vụ, API báo riêng lỗi "từ chối" khác với "không trả lời".
- **Bước quy trình lỗi:** hồ sơ, quy trình và dòng lịch sử cùng quay về như cũ.
- **Hành động hoàn tất lỗi:** nằm lại ở hàng đợi, thử lại với thời gian chờ tăng dần, người triển khai xem lỗi và thử lại ở bảng điều khiển.
- **Bên nhận webhook lỗi:** thông điệp được gửi lại, các dòng của một hồ sơ vẫn tới đúng thứ tự, bên nhận lỡ tin thì kéo lại theo `eventId`.
- **Màn hình giám sát** là dịch vụ riêng, không phụ thuộc module nào khác của backend.
- **Bằng chứng:** `check_recovery.py`, `check_guards.py`, `check_events.py`, `KeycloakAdminClientTest`, `WebhookSenderTest`.

## 8. Dựng lại từ mã nguồn trên máy mới được không?

- Được, hai đường.
  Từ mã nguồn: `deploy/make_env.sh`, rồi `cd deploy && docker compose up -d --build`; mật khẩu sinh ngẫu nhiên, thiếu bí mật thì Compose không chạy.
  Không cần mã nguồn: `dxos-install.sh` của bản phát hành tải gói, kiểm SHA-256, cài vào `~/.dxos`; `dxos start <tệp mô hình>` lên đủ dịch vụ, áp dụng tệp và in tài khoản `admin`.
- Mọi cấu hình nằm ở `deploy/.env`, không sửa tệp mã.
- Đã kiểm: `dxos-install.sh` của release `v2.0.0` cài và `dxos start` kéo image `v2.0.0` từ GHCR trên máy chủ đã xóa stack cũ, rồi áp dụng một tệp mô hình.
- **Bằng chứng:** `README.md` mục Bắt đầu nhanh; các job `Test the install` và `Validate the Compose file` của workflow `Platform` (gói sai SHA-256 bị từ chối, mọi tệp Compose mount đều có); `docs/TESTING.md` mục 3.

## 9. Từ 100 lên 100.000 người dùng thì sao?

- Chưa đo tải ở quy mô đó.
  Tải đồng thời đã đo đến 200 người dùng ảo ở các cấu hình 12, 8, 4 và 2 nhân: từ 4 nhân trở lên đạt ngưỡng p95 dưới 500 ms đến 100 người dùng đồng thời, 2 nhân đạt đến 75; chi tiết ở [`docs/SIZING.md`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/SIZING.md).
  Số đã đo: danh sách 10.000 dòng có lọc và sắp xếp trả về ở phân vị 95 là 11 ms; cả tám dịch vụ dùng khoảng 1,8 GiB RAM lúc rảnh.
- Backend chạy một bản.
  Thử hai bản sau gateway cho thấy cả hai nhận lưu lượng, nhưng sau một lần áp dụng mô hình, danh sách mô hình và trạng thái giữ lệch nhau giữa hai bản; vì vậy đây là giới hạn đã ghi, không phải khả năng đã có.
- Mỗi mô hình có khóa riêng khi áp dụng nên các mô hình áp dụng song song; dữ liệu của mỗi mô hình nằm ở schema riêng.
- **Bằng chứng:** `docs/TESTING.md` (cách kiểm); `docs/OPERATIONS.md` (tài nguyên từng dịch vụ); [Việc tồn đọng](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/dynamic-core/BACKLOG.md) mục giới hạn chấp nhận.

## 10. Cộng đồng muốn đóng góp thì làm thế nào?

- Thêm một nghiệp vụ là thêm một tệp mô hình: đặt vào `backend/dx-engine/src/main/resources/templates/` và khai trong `index.json` để hiện ở thư viện mẫu; kiểm bằng `POST /api/v1/models/plan` hoặc `dxos plan`.
  Đặc tả cho trình soạn thảo là `model-v1.schema.json`; tệp sai mẫu ở `e2e/fixtures/invalid-models/`.
- Thêm họ mẫu quy trình mới là thêm một `ProcessFamily` và tệp BPMN cùng tên trong `dx-engine`.
- `CONTRIBUTING.md` nêu quy trình nhánh, pull request, kiểm trước khi gửi; có mẫu issue và pull request ở `.github/`; CI chạy riêng cho backend, web, nền tảng (kiểm đầu-cuối), phụ thuộc và tuân thủ.
- **Bằng chứng:** `CONTRIBUTING.md`; `.github/ISSUE_TEMPLATE/`; `.github/workflows/`.

## 11. Còn gì chưa làm?

- Phần AI mới có một thành phần, trợ lý đề xuất giá trị một trường cho vài mẫu đã huấn luyện; chưa có tìm kiếm tri thức có nguồn, hỏi đáp sinh câu trả lời và tác tử nghe sự kiện.
- Duyệt nhiều cấp tuần tự và rẽ nhánh theo ngưỡng khai báo được bằng quy trình tự khai báo, mới kiểm tay trên stack tạm chứ chưa có kiểm tự động.
- Hồ dữ liệu có phần lưu trữ hồ sơ đã đóng theo lịch và `dxos archive query` truy vấn từng lần chạy; hai nguyên lý kế tiếp của đề mới được đáp ứng một phần: dữ liệu vận hành mới vào qua bộ mô phỏng IT/OT và chưa có bản sao số; phả hệ mới dừng ở danh mục dữ liệu của mô hình, chưa đến từng trường.
- Một bản backend; chưa chịu lỗi nhiều nút; chưa thử tải lớn.
- Đích webhook dạng `chat` đã thử với Mattermost thật (ngày 13/11/2026, thông báo, tiếng Việt, gửi lại khi lỗi), chưa thử với Slack thật.
- Đổi vai hoặc đơn vị của người đang đăng nhập có hiệu lực sau tối đa khoảng 5 phút; không có quyền theo từng trường.
- Dữ liệu trong các kiểm là dữ liệu do script tạo trên stack rỗng; chưa có tổ chức nào dùng thật.
- **Bằng chứng:** [Việc tồn đọng](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/dynamic-core/BACKLOG.md); [Ma trận bằng chứng](./evidence-matrix.md) mục 4.

## 12. Đội tự viết gì, khi đã dùng nhiều phần mềm nguồn mở?

- Định dạng tệp mô hình và bộ kiểm báo lỗi theo dòng và cột.
- Phần điều khiển: so sánh hai phiên bản mô hình thành thay đổi `SAFE`, `MIGRATION`, `LOSS`; đổi tên trường giữ dữ liệu; chặn mọi thao tác xóa mà mô hình không yêu cầu; áp dụng từng bước chạy lại được; quay về, tiếp tục, hủy bỏ.
- API chung đọc mô hình lúc chạy, dựng truy vấn an toàn từ mô hình đã kiểm, quyền theo vai và theo dòng.
- Ba họ mẫu quy trình có tham số và các quy tắc chung mà quy trình nào cũng phải theo; trạng thái chỉ đổi qua quy trình, cùng giao dịch với việc ghi hồ sơ.
- Hàng đợi sự kiện, webhook có chữ ký và thứ tự, chuỗi hash của lịch sử cùng công cụ kiểm từ bên ngoài.
- Bảng điều khiển cho người triển khai và lệnh `dxos`.
- **Bằng chứng:** `ARCHITECTURE.md` mục 4 đến 10; `backend/dx-model`, `backend/dx-engine`; [Ma trận bằng chứng](./evidence-matrix.md) mục 2.

## 13. Sao không dùng nền low-code có sẵn?

- Nền cần tự sinh bảng, vai và quy trình từ một tệp khai báo, đổi được khi đã có dữ liệu, và là lõi không có giao diện cho người dùng cuối.
- Hai sản phẩm đội xem xét đầu tiên bị loại vì giấy phép: NocoBase có điều khoản cấm cung cấp hoặc phân phối sản phẩm no-code, low-code hay PaaS xây trên nó; Directus theo giấy phép có điều kiện, không thuộc OSI; Strapi trộn phần MIT với phần Enterprise đóng trong cùng kho.
- Supabase được đọc để học kiến trúc; lõi tự viết phần API chung vì cần đọc mô hình lúc chạy và chặn đổi trạng thái ngoài quy trình.
- Phần dùng được thì dùng lại nguyên bản: Keycloak, Flowable, APISIX, pgschema.
- **Bằng chứng:** [Thành phần được chọn và không chọn](./dependencies.md) mục 3; `docs/dynamic-core/README.md` mục Tư tưởng thiết kế.

## 14. Lõi "không giao diện" mà sao có bảng điều khiển và trang quản trị Keycloak?

- "Không giao diện" nghĩa là lõi không có màn hình nghiệp vụ.
  Bảng điều khiển của người triển khai, giao diện hồ sơ, portal và màn hình giám sát thuộc Tầng 2: chúng gọi lõi bằng API sau APISIX như mọi ứng dụng khác.
- Trang quản trị Keycloak đi kèm phần mềm nguồn mở dùng nguyên bản, là bàn làm việc của người vận hành; mặc định không mở ra gateway và không ứng dụng nào gọi tới.
- `dx-engine` chỉ phục vụ API.
- **Bằng chứng:** `ARCHITECTURE.md` mục 1 và 13; `frontend/src/console`; `deploy/apisix/`.

## 15. Đổi mô hình khi hệ thống đang chạy có an toàn không?

- Xem trước không đổi gì: kế hoạch nêu thay đổi theo mức `SAFE`, `MIGRATION`, `LOSS`, các dòng đang vi phạm quy tắc mới, số hồ sơ đang xử lý bị ảnh hưởng và câu lệnh sẽ chạy.
  Áp dụng chỉ chạy khi mức rủi ro không vượt mức người dùng đã xác nhận và không có dòng vi phạm.
- Đổi tên trường theo `renamed_from` giữ nguyên dữ liệu; mất bảng hay cột mà mô hình không yêu cầu thì áp dụng dừng lại.
- Trong lúc áp dụng, mô hình bị giữ; lỗi giữa chừng thì áp dụng lại để làm tiếp hoặc hủy bỏ; có quay về phiên bản trước.
- Đổi luật quy trình chỉ được khi thực thể không còn hồ sơ đang xử lý; vai `ADMIN` của nền tảng không khai báo được.
- Giới hạn: không có người thứ hai duyệt thay đổi mô hình, đây là chính sách tùy bản triển khai.
- **Bằng chứng:** `python3 e2e/api/check_change.py` (75 kiểm), `check_guards.py` (61), `check_recovery.py` (19); `ARCHITECTURE.md` mục 4.

## 16. Lịch sử hồ sơ có chống sửa lén không?

- Mỗi dòng lịch sử mang hash nối với dòng trước, có điểm neo định kỳ lưu ở kho đối tượng; một lệnh chỉ ra dòng nào đã bị sửa, xóa hoặc chèn.
- Chuỗi chỉ phát hiện, không ngăn sửa: người sửa được cả cơ sở dữ liệu lẫn kho đối tượng của cùng máy chủ có thể tính lại cả chuỗi và các điểm neo cho khớp nhau.
- Vì vậy bên nhận webhook giữ cặp `eventId` và `hash` của các tin đã nhận, rồi so với hệ thống bằng `examples/history-witness/witness.py`; sửa lại cả chuỗi vẫn bị lộ vì hash bên nhận đã giữ không đổi.
- Dòng `updated` ghi cả giá trị cũ và mới của từng trường.
- **Bằng chứng:** `python3 e2e/api/check_events.py` (kiểm sửa một dòng thì `firstBreak` chỉ đúng dòng đó); `examples/history-witness/README.md`; `docs/TESTING.md` mục 4.

## 17. Bảo mật: gọi thẳng API để lách quy trình thì sao?

- Mọi yêu cầu có cột `status` bị từ chối (403): trạng thái chỉ đổi qua `POST .../actions/{action}`, nơi quy trình kiểm người được làm và trạng thái đầu.
- Tên bảng và cột chỉ lấy từ mô hình đã kiểm, giá trị luôn đi qua tham số; tên trường hay toán tử không có trong mô hình bị từ chối.
- Quyền xét ở mọi đường: danh sách, bộ lọc, số đếm, lịch sử; thực thể con xét theo bản ghi cha; hồ sơ đã giao thì chỉ người được giao xử lý.
- Token kiểm ở gateway và ở backend; không có token thì 401; người giữ vai của mô hình này không đọc được dữ liệu của mô hình khác.
- Thay đổi tài khoản và áp dụng mô hình đều ghi `audit_log` kèm người thực hiện; mật khẩu không bao giờ được ghi; mật khẩu tạm do hệ thống sinh và phải đổi ở lần đăng nhập đầu.
- Quét mã độc tệp tải lên bật mặc định và chặn tệp khi chưa quét được; bí mật sinh ngẫu nhiên và gitleaks quét ở mọi pull request.
- **Bằng chứng:** `python3 e2e/api/check_conformance.py`, `check_demo.py` (tiêu chí 4), `check_users.py`; job `Scan for secrets` của workflow `Compliance`.

## 18. Giấy phép tuân thủ thế nào?

- Mã của đội theo Apache-2.0, có `LICENSE` toàn văn, `NOTICE` và dòng SPDX ở đầu mỗi tệp mã.
- Mã, tài liệu và ảnh của repository theo Apache-2.0, hai tệp phông theo OFL-1.1; không có thành phần AGPL nào trong cây mã.
- Mỗi bản phát hành có gói `.tar.gz` kèm `.sha256` và SBOM CycloneDX; không dùng định dạng đóng.
- Job `Check licenses` của workflow `Compliance` chạy ở mọi pull request: kiểm header, giấy phép của từng gói trong SBOM, danh mục image, và `docs/DEPENDENCY_INVENTORY.md` liệt kê mọi gói kể cả gói dev, test và plugin build; mỗi image phát hành kèm `LICENSE`, `NOTICE` và giấy phép của thư viện ở `/licenses`, và `docs/IMAGE_PACKAGES.md` liệt kê gói bên trong các image bên thứ ba.
- Cam kết của đội chặt hơn thể lệ: cả công cụ, mô hình AI và dữ liệu đều phải mở; thành phần không đạt đã gỡ khỏi bản phát hành.
- Mọi ngoại lệ ngoài danh sách OSI nêu tên kèm lý do ở phần "Giấy phép ngoài danh sách OSI" của `DEPENDENCIES.txt` và ở `docs/DEPENDENCY_INVENTORY.md`: dữ liệu (kể cả dữ liệu của bộ phân loại hồ sơ, CC-BY-4.0), phông, công cụ dựng và gói có sẵn trong image bên thứ ba.
  Image ClamAV của dự án đã bỏ `libclamunrar` (giấy phép UnRAR).
- **Bằng chứng:** `LICENSE`, `NOTICE`, `DEPENDENCIES.txt`; `python3 .github/scripts/check_licenses.py`; `python3 .github/scripts/check_license_inventory.py check`; [Thành phần được chọn và không chọn](./dependencies.md); [Rà soát PoF](./pof-audit.md).

## 19. Mã có phần do công cụ AI viết, đội kiểm soát thế nào?

- Đội dùng Claude (Anthropic) và Codex (OpenAI) để viết nháp mã và tài liệu; 443 trong 1326 commit trên `Khuong/main` (tính đến hết ngày 01/12/2026) mang dòng `Co-Authored-By` của công cụ, và GitHub hiện chúng ở trang thống kê người đóng góp; không phải commit nào có dùng công cụ cũng mang dòng đó.
- Người gửi pull request đọc, chạy và chịu trách nhiệm về từng thay đổi; công cụ không tự gộp vào nhánh nào.
- Mọi thay đổi đi qua cùng kiểm tra của CI: biên dịch, định dạng, kiểm đầu-cuối trên stack thật, kiểm giấy phép và quét bí mật; mã do công cụ viết không có đường tắt.
- Giấy phép của phần đóng góp do người gửi bảo đảm; thư viện mới qua kiểm OSI trước khi thêm, nên mã sinh ra không kéo theo thành phần ngoài danh sách.
- Quy tắc nằm ở mục "Công cụ AI hỗ trợ" của `CONTRIBUTING.md`.
- **Bằng chứng:** `git log --grep "Co-Authored-By"`; `CONTRIBUTING.md`; job `Check licenses` và `Scan for secrets` của workflow `Compliance`.

## 20. Sao không kèm Grafana cho số đo của lõi?

- Vì giấy phép: image `grafana/grafana:12.4.15` đóng gói trong giao diện web hai gói `@locker/near-membrane-shared` và `@locker/near-membrane-shared-dom` 0.14.0.
- `package.json` của hai gói ghi MIT, nhưng tệp `LICENSE.txt` phát hành kèm là Terms of Use của Salesforce.
- Điều khoản đó cấm người dùng ở nước bị Mỹ cấm vận, buộc người dùng bồi thường cho Salesforce và cho Salesforce thu dữ liệu sử dụng; theo đội đọc, nó không đạt định nghĩa nguồn mở của OSI.
- Mã của Grafana vẫn khai AGPL-3.0; phần không đạt là hai gói đi kèm, nên đội không đưa image này vào dự án.
- Lõi phát số đo theo định dạng Prometheus: dự án kèm Prometheus (Apache-2.0) tùy chọn, và người triển khai nối công cụ giám sát của mình vào.
- **Bằng chứng:** `npm pack @locker/near-membrane-shared@0.14.0` rồi mở `package/LICENSE.txt`; source map `public/build/*.js.map` trong image Grafana nêu hai gói; `deploy/docker-compose.prometheus.yml`.

## 21. Mất mạng thì hệ thống có chạy được không?

- Được, sau khi đã cài: mọi dịch vụ chạy trong Docker Compose trên một máy, đăng nhập, dữ liệu, quy trình, tệp và quét mã độc không gọi ra Internet; bộ phân loại hồ sơ của trợ lý AI chạy trên CPU của máy, không cần mô hình ngoài.
- Cần mạng ở hai lúc: lần cài đầu để kéo image từ GHCR, và lần chạy `dxos archive` đầu để DuckDB tải extension (các lần sau không cần).
- Đích webhook ở ngoài máy (ví dụ chat) không tới được khi mất mạng; thông điệp nằm ở hàng đợi và được thử lại, bên nhận kéo lại theo `eventId`.
- Phương án tại chỗ cho buổi trình diễn: cài sẵn một bản trên máy trình diễn, chạy `dxos demo` và `dxos archive` một lần khi còn mạng, rồi mọi bước chạy ở `http://localhost:9080`.
- Chưa có kiểm tự động với mạng bị cắt; điều trên dựa vào cách các dịch vụ được cấu hình và vào kiểm tay.
- **Bằng chứng:** `docs/DEMO.md` mục "Nếu mạng ở buổi thi có sự cố"; `docs/INTEGRATIONS.md` (extension DuckDB); `docs/AI.md`.

## 22. Nhiều đội cũng khai báo nghiệp vụ bằng manifest hoặc gói, DX-OS khác ở đâu?

- Một tệp mô hình khai báo cả dữ liệu (thực thể, trường, ràng buộc), quyền (vai, phạm vi dòng) và quy trình (trạng thái, hành động, điều kiện, hạn, leo thang); lõi dựng bảng, tài khoản và vai, API, quy trình BPMN và giao diện từ tệp đó.
- Hệ thống mức 1 và 2 không có dòng mã nào: mười mẫu đi kèm có 285 dòng khai báo và 0 dòng mã (đo bằng `tools/count_own_code.py`); mức 3 là phần logic ngoài lõi (dịch vụ gọi API, bên nhận webhook, hành động `check`).
- Đổi nghiệp vụ khi đang chạy đi qua kế hoạch có mức rủi ro (`SAFE`, `MIGRATION`, `LOSS`): đổi tên trường bằng `renamed_from` giữ nguyên số dòng, còn thay đổi làm hồ sơ cũ vi phạm bị từ chối kèm số dòng và vài mã hồ sơ.
- Một số thay đổi (hạn xử lý, trạng thái, hành động) chỉ áp dụng được khi thực thể không còn hồ sơ đang xử lý; kế hoạch báo trước điều đó.
- Không so sánh với đội khác: một số đội cũng khai báo dữ liệu, quyền và quy trình trong một tệp, và đội chưa chạy repo của họ, chỉ đọc tài liệu và mẫu.
- **Bằng chứng:** `docs/MODEL.md`; `docs/TARGETS.md` (mã tự viết, thời gian đổi mô hình); `e2e/api/check_change.py`; `python3 tools/count_own_code.py backend/dx-engine/src/main/resources/templates`.

## 23. Đề nêu bảy cụm dịch vụ Tầng 1, DX-OS còn thiếu cụm nào và vì sao?

- Phần mục đích yêu cầu của đề nêu bốn dịch vụ bắt buộc: định danh và đăng nhập một lần, cổng API, dữ liệu cấu trúc và phi cấu trúc, luồng công việc; cả bốn có và chạy headless.
- Phần giới thiệu Tầng 1 nêu bảy cụm. Đội đọc bốn dịch vụ trên là điều kiện bắt buộc, phần còn lại là tầm nhìn; đây là cách đọc của đội, chưa có xác nhận của Ban tổ chức.
- Đã có một phần: cổng API kèm giới hạn tốc độ, cách ly theo đơn vị và theo mô hình, hàng đợi gửi đi và webhook ký, lịch sử nối chuỗi hash, sao lưu và khôi phục, GitOps cho hạ tầng và nghiệp vụ.
- Chưa có: két bí mật, chữ ký số và PKI, đa thuê giữa các tổ chức, che dữ liệu cá nhân, tìm toàn văn, số liệu đóng băng theo kỳ, lớp ngữ nghĩa dựng sẵn cho báo cáo, kịch bản serverless và trục streaming riêng.
- Lý do: lõi tự cài trên một máy, nên các cụm này là thành phần người triển khai gắn ở biên của lõi; đội chọn làm sâu việc khai báo mô hình và đổi mô hình an toàn thay vì mở rộng bề ngang. Mở lại nếu Ban tổ chức xác nhận cả bảy cụm là bắt buộc.
- **Bằng chứng:** [`DANH_GIA.md`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/dynamic-core/DANH_GIA.md) mục 3; [Việc tồn đọng](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/dynamic-core/BACKLOG.md), dòng "Cụm Tầng 1 ngoài bốn dịch vụ bắt buộc".

## 24. Nếu nói trong một câu, DX-OS là gì và giải bài toán nào?

- Lớp giữ lan can cho người và AI cùng làm việc trong tổ chức: quy trình viết ra được, mọi hành động có dấu vết, mọi thay đổi có kiểm soát, dữ liệu ở yên nguồn.
- Hôm nay chạy được là một lõi nguồn mở dựng hệ thống hồ sơ có quy trình từ một tệp mô hình; nó gỡ hai nỗi đau: không chứng minh được và không dám đổi quy trình.
- Nỗi đau ốc đảo và việc mỗi nơi dựng lại cùng một quy trình là hướng phát triển (kho kỹ năng, mạng cam kết), chưa chạy.
- **Bằng chứng:** [`docs/TRINH_BAY.md`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/TRINH_BAY.md), slide 4, 5 và 15; `README.md`; `ROADMAP.md`.

## 25. Phần đã làm nhỏ như vậy, giá trị nằm ở đâu?

- Nhỏ nhưng chạy thật và kiểm được: tám mục kiểm tự động của kịch bản trình diễn, mười một bản phát hành từ `v1.0.0` đến `v2.1.1`, dựng hệ thống từ một tệp trong 71 giây.
- Nó là nền của các hướng sau: sự kiện có chữ ký, chuỗi bằng chứng, tài khoản máy với vai hẹp và kế hoạch rủi ro đều đã chạy.
- Đội tách rõ ở slide 15: cột "hôm nay chạy được" kiểm được ở kho mã, cột "sẽ xây" là kế hoạch.
- **Bằng chứng:** `python3 e2e/api/check_demo.py`; [Ma trận bằng chứng](./evidence-matrix.md); slide 8 và 15 của `docs/TRINH_BAY.md`.

## 26. Đã có người dùng thật chưa, ba nỗi đau lấy từ đâu?

- Chưa có tổ chức nào dùng thật; mọi kiểm chạy trên dữ liệu do script tạo trên stack rỗng.
- Ba nỗi đau (không chứng minh được, không dám đổi quy trình, ốc đảo) là giả thuyết của đội, chưa qua phỏng vấn.
- Hai vụ Arup và Air Canada là chuyện có thật nhưng đội đọc qua báo chí, chưa đọc hồ sơ gốc, và không dùng chúng như số liệu khảo sát.
- Bước đầu của lộ trình là chạy thử một quy trình thật ở một đơn vị (duyệt hoàn tiền hoặc duyệt chi) để biết nỗi đau nào là thật.
- **Bằng chứng:** câu 11; slide 15 và 16 của `docs/TRINH_BAY.md`; [Việc tồn đọng](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/dynamic-core/BACKLOG.md).

## 27. Hai vụ Arup và Air Canada, DX-OS có chặn được không?

- Không chặn được deepfake và không nhận diện giả mạo; DX-OS không làm việc đó.
- Nó đổi chỗ chốt của một khoản chi: khi khoản chi đi qua quy trình, người tạo không tự duyệt được, bước duyệt thuộc một vai khác, và mỗi bước có tên người cùng thời điểm; một cuộc gọi video không đủ để tiền ra.
- Điều đó chỉ đúng với việc thật sự đi qua quy trình này; nó không thay kiểm soát nội bộ của tổ chức.
- Với kiểu vụ Air Canada, DX-OS không bảo đảm một chatbot nói đúng; nó giúp truy lại ai làm gì và dựa trên gì, còn trách nhiệm vẫn thuộc tổ chức.
- **Bằng chứng:** `python3 e2e/api/check_demo.py` (tiêu chí 4); `python3 e2e/api/check_conformance.py`; câu 17.

## 28. AI làm sai thì ai chịu trách nhiệm?

- Người duyệt: hệ thống không thay trách nhiệm mà làm rõ ai làm gì, lúc nào, dựa trên gì.
- Hôm nay AI trong DX-OS chỉ đề xuất giá trị một trường; người dùng xác nhận trước khi ghi, và việc ghi đi qua API chung nên quyền và quy tắc vẫn áp dụng.
- Một Agent là tài khoản máy với vai hẹp, chỉ làm được việc của vai đó; nhãn "hành động của Agent" và bằng chứng đính kèm mỗi quyết định chưa có.
- Nghĩa vụ pháp lý cụ thể cần người am hiểu pháp lý xác nhận; đội không khẳng định thay.
- **Bằng chứng:** câu 6 và 34; `docs/AI.md`.

## 29. Khác gì công cụ duyệt kéo thả hay nền tảng chạy luồng tự động?

- Các công cụ đó nối ứng dụng và chạy luồng, thường gắn với một nhà cung cấp hoặc tính phí theo người dùng.
- DX-OS nhắm tới lớp giữ quy trình có trách nhiệm: ép thực thi quy tắc ở máy chủ, lịch sử chống sửa, đổi quy trình có kế hoạch rủi ro, chạy trên máy của người dùng bằng phần mềm nguồn mở.
- Đội chưa so sánh chi tiết từng sản phẩm cụ thể nên không đưa ra bảng so sánh.
- **Bằng chứng:** câu 13, 15, 16 và 22; [Thành phần được chọn và không chọn](./dependencies.md).

## 30. Hai con số 71 giây và 91,93% được đo thế nào?

- **71 giây:** đo trên máy đã có sẵn image, từ thư mục bản cài rỗng, lệnh `dxos start <tệp mô hình>` đưa các dịch vụ lên đủ, tạo tài khoản `admin` và áp dụng tệp; lần đầu còn thêm thời gian tải image, chưa đo.
  Thêm một trường và đổi tên một trường trên bảng có 2 hồ sơ mất 0,7 giây.
- **91,93%:** một luồng ticket cơ bản, 347 dòng Java viết tay của bản Lab so với một tệp YAML 28 dòng, tính `(347 − 28) / 347`.
- Đó là đếm theo số dòng, không phải giờ công; chỉ một luồng chứ không phải cả hệ thống; nhóm đếm không gồm AI, trao đổi nội bộ hay SLA theo ưu tiên.
- Core tái sử dụng mã nền tảng và giao diện sinh từ mô hình, phần đó không tính vào mã riêng của ứng dụng ticket; nên đây là mức giảm mã phải viết cho ứng dụng, không phải mức giảm của cả hệ thống.
- **Bằng chứng:** `docs/TARGETS.md` mục "Thời gian dựng và đổi"; `examples/effort-benchmark/README.md` và `measure.py`.

## 31. "Tích hợp 109 dòng" gồm những gì?

- Là mã bên trong ứng dụng bán hàng ví dụ, không tính chú thích và dòng trống: tệp `app/dxos.mjs` (lấy token, gửi phiếu, tra sản phẩm, đọc trạng thái), hàm gửi phiếu 28 dòng và hàm làm mới trạng thái 7 dòng trong `app/server.mjs`.
- Ứng dụng không có mã vòng duyệt, phân quyền hay lịch sử; những việc đó do DX-OS làm.
- Đây là số của ứng dụng ví dụ này, không phải của mọi ứng dụng; quy trình đổi trả dùng nguyên mẫu, quy trình bảo hành là 15 dòng YAML.
- **Bằng chứng:** `examples/appliance-store/README.md`, mục "Bạn đã thêm gì vào ứng dụng".

## 32. Sao mẫu trả hàng trong demo không có số tiền hoàn?

- Mẫu "Đổi trả hàng" ghi quyết định đổi hoặc trả hàng; chưa có trường số tiền hoàn.
- Thêm trường đó là một thay đổi mức `SAFE`: khai thêm trường, kế hoạch báo `SAFE`, áp dụng khi hệ thống đang chạy và không build lại.
- Thiếu trường này là việc của mẫu, không phải giới hạn của lõi.
- **Bằng chứng:** `docs/DEMO.md`, Slide 6 và 7; câu 15.

## 33. Ứng dụng tự duyệt phiếu thì bị chặn: tài khoản máy là gì?

- Ứng dụng ngoài có một tài khoản máy với một vai hẹp (ở demo là `CUSTOMER` của mô hình `retail`), đăng ký bằng `dxos connect`; nó chỉ làm được việc của vai đó.
- Gọi API duyệt phiếu bằng chính tài khoản đó trả `HTTP 403` kèm "Only STORE_STAFF can do this", và trạng thái phiếu không đổi; quyền được kiểm ở máy chủ, không ở giao diện.
- Cùng token đó gọi dữ liệu của mô hình khác hoặc `/api/v1/users` cũng bị 403.
- Dù ứng dụng lỗi hay bị chiếm quyền, nó vẫn chỉ làm được việc của vai mình.
- **Bằng chứng:** `examples/appliance-store/README.md` (phép thử lách); `python3 e2e/api/check_conformance.py`; câu 17.

## 34. Hôm nay Agent làm được gì với DX-OS?

- Một Agent hôm nay là một tài khoản máy (OIDC) với vai hẹp, làm việc qua API chung nên quyền, quy tắc và quy trình vẫn áp dụng.
- Lõi có sẵn chỗ để Agent đọc việc mới: hàng đợi sự kiện, webhook có chữ ký và `GET /api/v1/events`; gửi lại cùng việc dùng `Idempotency-Key` thì không bị làm hai lần.
- Chưa có: nhãn "hành động của Agent", bằng chứng đính kèm mỗi quyết định, Agent tự soạn mô hình.
- **Bằng chứng:** câu 6 và 11; `docs/API.md`; `docs/EXTENSIONS.md`.

## 35. Để AI sửa quy trình có nguy hiểm không?

- Vòng tự cải tiến có kiểm soát là kế hoạch, chưa chạy.
- Thiết kế: AI đọc thống kê, chỉ ra chỗ nghẽn và đề xuất; kế hoạch báo mức rủi ro; người duyệt; rồi đo lại. Thay đổi mức `LOSS` bị từ chối nếu người duyệt chưa xác nhận rõ, và thay đổi làm hồ sơ cũ vi phạm bị từ chối hẳn; đây là thiết kế, AI không có đường tắt riêng.
- Dữ liệu đầu vào đã có: thống kê thời gian xử lý và tỷ lệ đúng hạn.
- **Bằng chứng:** câu 15; `python3 e2e/api/check_change.py`; slide 13 của `docs/TRINH_BAY.md`.

## 36. Kho kỹ năng khác kho prompt ở đâu, ai bảo đảm một kỹ năng an toàn?

- Một lời hướng dẫn thì Agent có thể bỏ qua; một kỹ năng là tệp mô hình mà lõi ép thực thi: trạng thái chỉ đổi qua quy trình, vai nào làm được bước nào, bước nào cần người duyệt, hạn xử lý.
- Một mô hình ở mức 1 và 2 không chứa dòng mã nào (mười mẫu có 285 dòng khai báo, 0 dòng mã), nên tệp kỹ năng không chạy mã tùy ý; phần có mã ở mức 3 nằm ngoài lõi.
- Hôm nay đã có: tệp mô hình chạy được, mười mẫu, `dxos lint` và `dxos plan` kiểm tệp, đóng góp mẫu bằng pull request.
- Chưa có: định dạng gói chuẩn, kho công khai có đánh dấu "đã kiểm", phiên bản và cập nhật kỹ năng, hướng dẫn cho Agent.
- **Bằng chứng:** câu 10 và 22; `docs/MODEL.md`; slide 11 của `docs/TRINH_BAY.md`.

## 37. Mạng cam kết là gì, có dùng OKDB không, đã chạy chưa?

- Mỗi đơn vị là một bản cài DX-OS giữ dữ liệu, quy trình và lịch sử của mình; khi cần việc từ đơn vị khác, Agent không đọc dữ liệu của họ mà mở một yêu cầu theo kỹ năng chung hai bên cùng chạy; kết quả quay về là sự kiện có chữ ký và hai bên cùng giữ chuỗi bằng chứng.
- DX-OS không dùng mã hay sản phẩm của OKDB; đội chỉ mượn một ý tưởng: mỗi Agent có kho tri thức riêng và một lớp liên kết cho biết đi hỏi đúng nơi thay vì gom dữ liệu. DX-OS thêm hành động và bằng chứng.
- Chưa chạy. Phần nhỏ nhất đã chạy là demo: ứng dụng ngoài gửi yêu cầu, người duyệt xử lý ở DX-OS, trạng thái quay về bằng sự kiện ký.
- Nền đã có: sự kiện ký HMAC với `eventId` chống trùng, chuỗi hash, `Idempotency-Key`, tài khoản máy với vai hẹp, API riêng cho mỗi mô hình, đọc bù bằng `GET /api/v1/events`.
- Chưa có: liên kết danh tính giữa các bản cài, danh bạ năng lực, quyền theo từng yêu cầu, thương lượng phiên bản kỹ năng giữa hai bên.
- **Bằng chứng:** `examples/appliance-store/README.md`; câu 16 và 34; slide 12 của `docs/TRINH_BAY.md`.

## 38. Sao các bên chịu dùng chung một kỹ năng, và bên kia có làm hại mình không?

- Làm việc theo một hợp đồng có chữ ký, mỗi bên giữ một chuỗi bằng chứng, rẻ hơn và ít cãi hơn việc qua lại bằng email: hết cảnh "tôi gửi rồi, tôi chưa nhận".
- Mạng cần đủ nhiều bên mới có giá trị; cách phá thế khởi đầu là một bên có nhiều đối tác kéo các bên còn lại vào, và trước hết nó hữu ích bên trong một tổ chức, giữa các bộ phận.
- Yêu cầu từ bên ngoài đi qua quy trình và quyền của bên nhận, qua tài khoản máy với vai hẹp, và không đọc được dữ liệu của bên nhận.
- Xác thực danh tính giữa các bản cài chưa làm, và phải xây trước khi nói mạng này an toàn.
- **Bằng chứng:** câu 17 và 37; [Việc tồn đọng](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/dynamic-core/BACKLOG.md).

## 39. Luật bảo vệ dữ liệu cá nhân: DX-OS giúp được gì?

- Đội chỉ nói điều luật nêu: Luật số 91/2025/QH15 và Nghị định 356/2025/NĐ-CP có hiệu lực từ 01/01/2026; chuyển dữ liệu cá nhân ra nước ngoài phải lập hồ sơ đánh giá tác động và gửi cơ quan chuyên trách trong 60 ngày kể từ lần chuyển đầu tiên.
- DX-OS tự cài trên máy của đơn vị nên dữ liệu ở lại đó; trợ lý AI chạy trên CPU trong mạng nội bộ, không gửi hồ sơ ra ngoài.
- Với mạng cam kết, thiết kế là chỉ yêu cầu, quyết định và bằng chứng đi qua, dữ liệu cá nhân ở yên nguồn; đây là thiết kế, chưa chạy.
- Đội không tuyên bố đạt chuẩn tuân thủ; nghĩa vụ cụ thể của từng đơn vị cần người am hiểu pháp lý xác nhận.
- **Bằng chứng:** `docs/OPERATIONS.md`, mục "Dữ liệu cá nhân ra nước ngoài"; `docs/AI.md`.

## 40. Nguồn mở thì dự án duy trì thế nào?

- Mã theo Apache-2.0, chạy trên máy của đơn vị; đó là lý do lớp này phải là nguồn mở: tổ chức không giao quy trình và dữ liệu cho một nhà cung cấp kín, và các bên là đối thủ của nhau không chịu dùng chung lớp của một đối thủ.
- Duy trì nhờ cộng đồng: mẫu và kỹ năng đóng góp qua pull request, người trong nghề viết; hỗ trợ và vận hành là dịch vụ; lõi vẫn mở.
- Đội không nêu số tiền hay quy mô vì chưa có số liệu thật.
- **Bằng chứng:** câu 10 và 18; `CONTRIBUTING.md`; slide 14 của `docs/TRINH_BAY.md`.

## 41. Bốn nguyên lý kỹ thuật của đề được đáp ứng ra sao?

| Nguyên lý | Đã có | Còn thiếu |
|---|---|---|
| (i) Tách theo vòng đời dữ liệu | `dxos archive` ghi hồ sơ đã đóng ra Parquet kèm manifest có hash, `dxos archive check` kiểm lại, `dxos archive query` đọc bằng DuckDB mà không cần quyền cơ sở dữ liệu | Phạm vi là kho hồ sơ, tệp Parquet không kèm lớp bảng |
| (ii) Hội tụ IT và OT | `examples/itot-simulator`: chỉ số vượt ngưỡng, qua HTTP hoặc cầu nối MQTT tùy chọn, thành hồ sơ sự cố có quy trình và quyền như hồ sơ khác; gửi lại cùng lần đo không tạo hồ sơ mới | Lõi không giữ trạng thái thiết bị, chưa có bản sao số |
| (iii) Quản trị dữ liệu, phả hệ, chất lượng | Tab Danh mục dữ liệu ở `/console`, mục chất lượng dữ liệu (độ đầy đủ, độ mới), `dxos history verify` | Phả hệ dừng ở mô hình, chưa đến từng trường |
| (iv) Zero-Trust, GitOps, kiểm dịch mã độc, tự phục hồi | Token kiểm ở gateway và backend, tệp EICAR bị chặn khi quét bật, `dxos gitops status`, `dxos reconcile` dựng lại container bị xóa | Một máy chạy Compose; tự phục hồi chạy trên Compose |

- **Bằng chứng:** `docs/DEMO.md`, Slide 17; [`DANH_GIA.md`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/dynamic-core/DANH_GIA.md); câu 11 và 17.

## 42. "Giao thức quy trình mở" là gì, đã có chuẩn nào chưa?

- Đó là tầm nhìn xa nhất, như HTTP với web: một chuẩn mở để các tổ chức và Agent làm việc với nhau; đội chỉ nói ở lời kết, không dùng làm tên sản phẩm và chưa có đặc tả.
- Theo hiểu biết của đội, đã có giao thức cho Agent dùng công cụ, nhưng chưa thấy chuẩn mở cho quy trình có trách nhiệm giữa các tổ chức; đội chưa khảo sát đầy đủ nên không khẳng định chắc.
- Hôm nay phần gần nhất với nó là sự kiện ký, chuỗi bằng chứng và API riêng của mỗi mô hình.
- **Bằng chứng:** câu 37; slide 12 và 16 của `docs/TRINH_BAY.md`.
