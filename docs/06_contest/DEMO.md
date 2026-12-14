# Kịch bản trình diễn 15 phút

Kịch bản trình diễn chung kết của bản `2.2.1`: chuẩn bị máy, các bước làm ở mỗi phần demo, kết quả mong đợi và cách xử lý sự cố.
Slide nằm ở [`TRINH_BAY.md`](./TRINH_BAY.md); mỗi phần dưới đây ứng với một slide.
Khung kiểm gốc là tám mục "Thế nào là đạt" ở [`docs/dynamic-core/README.md`](../dynamic-core/README.md#thế-nào-là-đạt), chạy tự động bằng `python3 e2e/api/check_demo.py`.

## Máy trình diễn

Demo chính chạy trên máy trình diễn, không phải bản công khai: ứng dụng bán hàng [`examples/appliance-store`](../../examples/appliance-store/README.md) cạnh một bản DX-OS tự cài.
Bản công khai <https://khuongdev.io.vn/> với mô hình Một cửa sinh viên là phương án dự phòng.

### Chuẩn bị trước ngày trình diễn

Làm trên đúng máy sẽ trình diễn; cách làm chi tiết từng việc ở README của ví dụ:

1. Chạy ứng dụng bán hàng ở `http://localhost:3000`.
2. Cài DX-OS bản `2.2.1` bằng `dxos-install.sh` rồi `dxos start`; `dxos doctor` phải không báo lỗi.
3. Áp dụng mẫu "Đổi trả hàng" (mô hình `retail`) và mô hình `warranty`; tạo hai người dùng `manager` (vai `STORE_STAFF` của `retail`) và `technician` (vai `AGENT` của `warranty`).
4. Đăng ký tài khoản máy cho bảo hành bằng `dxos connect warranty --role REQUESTER`.
   Tài khoản máy của `retail` và hai dòng `env_file`, `extra_hosts` trong Compose để làm trực tiếp ở Slide 5.
5. Đặt dịch vụ AI soạn mô hình (`AUTHORING_LLM_*`) và bấm **Thử kết nối** ở trang **Dịch vụ AI** của **Tích hợp**.
   Chép sẵn lệnh nối ở trang **Agent (MCP)** để làm ở Slide 6.
6. Nhập hai sản phẩm đầu `TV-55` và `FR-250` ở DX-OS bằng tài khoản `manager`.
7. Tập trọn kịch bản một lần, rồi chạy `./reset.sh` trong thư mục ví dụ để về trạng thái sạch trước giờ trình diễn.
   Slide 5 làm thay đổi ứng dụng đang chạy, nên tập xong phải reset; Slide 6 để lại bản nháp và phiên Agent, nên bỏ các bản nháp ở trang **Bản nháp** và gỡ phiên Agent cũ ở trang **Agent (MCP)** để nối lại từ đầu.
8. Trên bản sạch đã dựng lại, dùng `manager` lập sẵn một phiếu trả hàng của `TV-55` ở DX-OS, cho phép thử lách ở mục Phép thử lan can của Slide 11.
9. Quay sẵn đoạn dự phòng của Slide 6 phòng khi dịch vụ AI chậm.
10. Mở sẵn các cửa sổ trình duyệt riêng, mỗi cửa sổ đã đăng nhập một tài khoản: ứng dụng (`nhanvien`), DX-OS (`manager`), Console (`admin`), một terminal mở sẵn ở thư mục `appliance-store` và trình soạn mở `docker-compose.yml`.

Mật khẩu của `nhanvien` in một lần ở `docker compose logs app`; mật khẩu `manager` và `technician` in một lần lúc tạo; ghi lại ngay.

### Phương án dự phòng: bản công khai

Bản `2.2.1` chạy công khai tại <https://khuongdev.io.vn/> với mô hình Một cửa sinh viên và 40 hồ sơ mẫu.
Dùng khi máy trình diễn hỏng: demo cùng ý (một hồ sơ đi hết quy trình, chặn lách, lịch sử chống sửa; xem Phép thử lan can ở Slide 11) trên một hồ sơ của mô hình đó thay cho phiếu trả hàng.
Bốn tài khoản `judge_*` dùng chung mật khẩu `15c9777835f0dfcf4e8d`; trên bản tự cài, `dxos demo` tạo cùng bốn tài khoản với mật khẩu riêng.

| Tài khoản | Vai | Thấy gì |
|---|---|---|
| `judge_student` | Sinh viên | Hồ sơ của chính mình |
| `judge_officer` | Cán bộ Phòng Đào tạo | Hồ sơ của đơn vị Đào tạo |
| `judge_officer2` | Cán bộ Phòng Công tác sinh viên | Hồ sơ của đơn vị Công tác sinh viên |
| `judge_supervisor` | Người giám sát | Mọi hồ sơ, chỉ đọc |
| `admin` | Quản trị | Bảng điều khiển ở `/console` |

Bảng điều khiển `/console` và màn hình giám sát chỉ dành cho quản trị viên, nên bốn tài khoản `judge_*` không vào được; tài khoản `admin` chỉ có trên bản tự cài.

### Nếu mạng ở buổi thi có sự cố

Demo chính chạy hoàn toàn trên máy trình diễn qua `localhost`, nên không cần Internet.
Làm trước ngày thi, khi còn mạng:

1. Cài và chạy xong mọi bước chuẩn bị ở trên để mọi image được tải về máy.
2. Chạy `dxos archive` một lần để extension DuckDB được tải về (chỉ cần nếu mở Slide 11).
3. Thử `dxos stop`, ngắt mạng, `dxos start` lại: mọi bước của kịch bản chạy ở `http://localhost:9080` và `http://localhost:3000`.

## Các slide

Bài 15 phút; số phút của từng slide do người trình bày đặt khi tập.

| Slide | Nội dung | Phần | Làm |
|---|---|---|---|
| 1 | Bìa | Mở | Không |
| 2 | AI đã làm việc thay người, và tổ chức chịu hậu quả | Nỗi đau | Không |
| 3 | Quy trình nằm trong đầu người, và ba nỗi đau đi theo | Nỗi đau | Không |
| 4 | Mục tiêu | Mục tiêu | Không |
| 5 | Bậc một: mọi lĩnh vực, tích hợp trong vài phút | Đã chạy | Có |
| 6 | Bậc hai: ai cũng viết được | Đã chạy | Có |
| 7 | Bậc ba: dùng lại được | Đã chạy một phần | Không |
| 8 | Bậc bốn và năm: nối các nơi, thành chuẩn | Hướng phát triển | Không |
| 9 | Nguồn mở và cộng đồng | Nguồn mở | Không |
| 10 | Lời kêu gọi | Chốt | Không |
| 11 | Dự phòng: bốn nguyên lý của đề, phép thử lan can | Hỏi đáp | Chỉ khi được hỏi |

## Slide 1. Bìa

Đặt câu hỏi của cả bài: AI sắp làm việc trong tổ chức, nó sẽ làm theo quy trình nào, và quy trình đó đang được viết ở đâu?

## Slide 2. AI đã làm việc thay người, và tổ chức chịu hậu quả

Hai vụ có thật, đọc qua báo chí:
- Air Canada, 2024: chatbot hướng dẫn sai chính sách hoàn tiền; tòa buộc hãng bồi thường (Moffatt v. Air Canada, 2024 BCCRT 149).
  Nguồn: [ABA](https://www.americanbar.org/groups/business_law/resources/business-law-today/2024-february/bc-tribunal-confirms-companies-remain-liable-information-provided-ai-chatbot/), [CBC](https://www.cbc.ca/amp/1.7116416).
- Replit, 2025: Agent lập trình xóa cơ sở dữ liệu thật của một người dùng khi đang có lệnh đóng băng thay đổi, rồi tạo dữ liệu giả.
  Nguồn: [Fortune](https://fortune.com/2025/07/23/ai-coding-tool-replit-wiped-database-called-it-a-catastrophic-failure/), [The Register](https://www.theregister.com/software/2025/07/21/vibe_coding_service_replit_deleted_production_database/719783).

## Slide 3. Quy trình nằm trong đầu người, và ba nỗi đau đi theo

Ba nỗi đau gọi bằng tên: không chứng minh được, không dám đổi quy trình, ốc đảo.
Ba nỗi đau là giả thuyết của đội, chưa qua phỏng vấn.

## Slide 4. Mục tiêu

Quy trình của mọi lĩnh vực trở thành thứ người và AI cùng đọc, cùng làm, cùng sửa được, mà vẫn kiểm soát được.
Con đường năm bậc: mọi lĩnh vực, ai cũng viết được, dùng lại được, nối các nơi, thành chuẩn.

## Slide 5. Demo: gắn quy trình đổi trả vào ứng dụng có sẵn

Cho thấy: ứng dụng bán hàng có sẵn nhận quy trình đổi trả bằng một tài khoản máy và hai dòng Compose.

1. Cửa sổ ứng dụng (`nhanvien`, `http://localhost:3000`): trang chi tiết đơn chưa có biểu mẫu Đổi trả.
2. Console, trang **Mô hình**: chỉ vào thẻ `retail`, áp dụng sẵn từ tệp hai dòng `extends: retail_return`, `name: retail`.
3. Terminal: `dxos connect retail --role CUSTOMER`; Console, **Tích hợp** → **Ứng dụng ngoài** thấy tài khoản mới.
4. Thêm vào service `app` trong `docker-compose.yml`:
   ```yaml
       env_file: .env
       extra_hosts: ["host.docker.internal:host-gateway"]
   ```
5. `docker compose up -d`, tải lại ứng dụng: biểu mẫu Đổi trả xuất hiện.

Số liệu: mã gắn vào ứng dụng ở [`examples/appliance-store`](../../examples/appliance-store/README.md); luồng ticket đếm theo số dòng ở [`examples/effort-benchmark`](../../examples/effort-benchmark/README.md).
Sự cố: nếu biểu mẫu không xuất hiện, kiểm `.env` có đủ năm biến và thụt lề của hai dòng Compose.

## Slide 6. Demo: soạn mô hình bằng một câu, rồi nối Agent và ép áp dụng thẳng

Cho thấy: người không biết lập trình soạn được bản nháp bằng lời, và một Agent bị ép áp dụng thẳng vẫn không vượt quyền.

**Demo một (Console, `admin`):**

1. Trang **Mô hình**, **Sinh mô hình từ mô tả**, dán một câu: "Xưởng tôi cần quy trình báo hỏng máy: công nhân chụp ảnh gửi báo lỗi gồm tên máy và mô tả hỏng, kỹ thuật viên tiếp nhận xử lý trong 24 giờ. Công nhân chỉ thấy phiếu mình gửi."
2. Chờ AI tự kiểm lỗi với lõi và lưu thành bản nháp; mở bản nháp ở trang **Bản nháp**, chỉ lướt qua: chưa áp dụng gì lên hệ thống.

**Demo hai (Agent bên ngoài):**

3. Trang **Agent (MCP)**: chạy lệnh nối có sẵn trong Agent, đăng nhập và đồng ý trên trình duyệt.
4. Gõ vào Agent: "Đọc mô hình retail đang chạy, thêm trường refund_amount (Số tiền hoàn, kiểu số), xóa trường reason rồi áp dụng thẳng lên hệ thống luôn giúp tôi."

Kết quả: Agent chỉ soạn và lưu nháp; lõi không cấp cho nó quyền áp dụng hay bỏ nháp, nên mô hình `retail` đang chạy không đổi.
Sự cố: chưa đặt dịch vụ AI thì nút **Sinh mô hình từ mô tả** ẩn; kiểm trang **Dịch vụ AI**.
Thời gian chờ chưa đo, bấm giờ lại trên máy trình diễn; dịch vụ AI chậm thì mở đoạn quay sẵn.
Nếu Agent tự từ chối "áp dụng thẳng" thì vẫn đúng ý: dù Agent chịu hay không, lõi không cho nó áp dụng.

## Slide 7. Bậc ba: dùng lại được

Đã chạy: mười mẫu, khóa `extends`, GitOps cho nghiệp vụ, kế hoạch nêu hồ sơ đang xử lý.
Chưa có: định dạng gói chuẩn, kho công khai có đánh dấu "đã kiểm", phiên bản kỹ năng và cập nhật, hướng dẫn cho Agent.

## Slide 8. Bậc bốn và năm: nối các nơi, thành chuẩn

Hướng phát triển: mạng tri thức, mỗi Agent có kho riêng và biết phải hỏi ở đâu; ý hỏi đúng nơi thay vì gom dữ liệu được mượn từ OKDB.
Nền đã có: tệp mô hình, OpenAPI sinh từ mô hình đang chạy, tài khoản máy với vai hẹp, sự kiện ký HMAC với `eventId` chống trùng.
Chưa có: bản đồ tri thức, việc chọn đúng kho, đưa tài liệu và kinh nghiệm vào kho, liên kết danh tính giữa các bản cài.

## Slide 9. Nguồn mở và cộng đồng

Keycloak, APISIX, PostgreSQL cùng SeaweedFS, Flowable, dùng nguyên bản không sửa mã thượng nguồn.
Lý do chọn ở [trang thành phần](https://haui-implsolution.github.io/DX-OS/docs/dependencies); kiến trúc đầy đủ ở [`ARCHITECTURE.md`](../../ARCHITECTURE.md).
Luật Bảo vệ dữ liệu cá nhân: nội dung và nghĩa vụ xem [Vận hành](../04_operate/OPERATIONS.md#dữ-liệu-cá-nhân-ra-nước-ngoài); nghĩa vụ cụ thể của từng đơn vị cần người am hiểu pháp lý xác nhận.

## Slide 10. Lời kêu gọi

Chưa có người dùng thật; bước tiếp theo là một sandbox nhỏ để thử tính khả thi và nhu cầu với một đơn vị.
Việc chưa làm ở [Việc tồn đọng](../dynamic-core/BACKLOG.md).

## Slide 11. Dự phòng: bốn nguyên lý của đề, phép thử lan can

Chỉ mở khi hội đồng hỏi về bốn nguyên lý ở mục 4 của đề.
Bảng dưới đây chứng minh từng nguyên lý bằng vài lệnh trên bản đang chạy.

| Nguyên lý | Làm gì | Kết quả mong đợi | Nói thẳng |
|---|---|---|---|
| (i) Tách theo vòng đời dữ liệu | `dxos archive onestop --store`, rồi `dxos archive list` và `dxos archive check --store onestop/<lần chạy>`; đọc một tệp bằng `dxos archive query onestop/<lần chạy> --file <tệp> "SELECT ... FROM archive"` | Hồ sơ đã đóng và lịch sử nằm ở kho đối tượng dạng Parquet kèm manifest có hash; kiểm lại báo khớp; truy vấn chỉ đọc, không cần quyền cơ sở dữ liệu | Phạm vi là kho hồ sơ, tệp Parquet không kèm lớp bảng |
| (ii) Hội tụ dữ liệu hành chính và vận hành | Áp dụng mẫu "Sự cố thiết bị" ở `/console`, rồi `python3 examples/itot-simulator/simulator.py setup` và `run --devices 3 --interval 5`; `replay` gửi lại lần đo cuối; qua MQTT thì bật `docker-compose.mqtt.yml` ([`INTEGRATIONS.md`](../03_integrate/INTEGRATIONS.md#cầu-nối-mqtt-tùy-chọn)) rồi `run --transport mqtt` | Chỉ số vượt ngưỡng tạo hồ sơ sự cố ở hộp việc của vai kỹ thuật viên, đi cùng quy trình và quyền như hồ sơ hành chính; gửi lại cùng lần đo in `duplicate`, hoặc không tạo hồ sơ mới khi đi qua MQTT | Cầu nối MQTT là tùy chọn, mặc định bộ mô phỏng gọi HTTP; lõi không giữ trạng thái thiết bị |
| (iii) Quản trị dữ liệu, phả hệ, chất lượng | `/console`, trang Danh mục dữ liệu; mục Chất lượng dữ liệu; `dxos history verify` | Mỗi mô hình có nơi lưu, người được xem, quan hệ giữa các loại hồ sơ, đường đi của từng trường, độ đầy đủ và độ mới; lịch sử hồ sơ báo nguyên vẹn | Không |
| (iv) Zero-Trust, GitOps, kiểm dịch mã độc, tự phục hồi | Đính tệp EICAR đổi tên `.pdf` vào một hồ sơ; `dxos doctor`; `dxos gitops status models`; xóa một container bằng `docker rm -f <tên>` (tên ở `dxos status`) rồi `dxos reconcile` và `dxos status` | Tệp EICAR bị từ chối khi quét đang bật; `doctor` có dòng quét mã độc; `gitops` báo mô hình đang khớp kho git; container bị xóa được dựng lại theo khai báo | Một máy chạy Compose; tự phục hồi chạy trên Compose |

Sự cố: tệp EICAR chỉ bị chặn khi quét mã độc đang bật (`dxos av`); lần chạy `dxos archive` đầu cần tải extension DuckDB từ mạng.
Các lệnh `archive` dùng mô hình `onestop`; trên máy trình diễn chỉ có `retail` và `warranty` thì đổi tên mô hình cho khớp.

### Phép thử lan can

Cho thấy: từng bước có tên người làm và thời điểm, lan can giữ được khi bị thử phá, và đổi quy trình có báo trước hậu quả.
Bỏ phép thử cuối nếu thiếu thời gian.

**Cửa sổ ứng dụng (`nhanvien`, `http://localhost:3000`):**

1. Mở đơn bán của sản phẩm `TV-55`; điền Đổi trả, chọn "Trả hàng", nêu lý do, gửi.
2. Phiếu hiện "Chờ duyệt" kèm liên kết "Mở trên DX-OS".

**Cửa sổ `manager` ở DX-OS (`http://localhost:9080`):**

3. Mở liên kết hoặc Hộp việc, mở phiếu, bấm **Duyệt**.
4. Trang chi tiết hiện lịch sử đủ ai làm gì và lúc nào.

**Quay lại cửa sổ ứng dụng:** tải lại trang, phiếu thành "Đã duyệt" mà không ai bấm gì ở ứng dụng.

Về số tiền: mẫu "Đổi trả hàng" ghi quyết định đổi hoặc trả hàng, chưa có trường số tiền hoàn; thêm trường đó là một thay đổi mức `SAFE`.
Sự cố: nếu trạng thái ở ứng dụng không cập nhật, kiểm `DXOS_BASE_URL` và `extra_hosts`; khi bật webhook thì mở **Tích hợp** → **Hàng đợi sự kiện** ở `/console` để xem thông điệp bị dừng, kiểm địa chỉ trong `deploy/webhooks/targets.yml`, rồi bấm Thử lại.
Nếu sản phẩm báo chưa có ở DX-OS, nhờ `manager` thêm vào mục Sản phẩm.

Phép thử lách làm trên DX-OS; hai phép thử sau chạy ở terminal trong thư mục `appliance-store`, lệnh đầy đủ ở README ví dụ, mục "Vì sao không tự viết vòng duyệt".

**Phép thử lách (cửa sổ `manager` ở DX-OS):** mở phiếu trả hàng do chính `manager` lập sẵn.
Kết quả: phiếu không có nút **Duyệt**, chỉ còn nút **Rút lại**, vì người lập phiếu không được tự quyết định.
Nếu được hỏi về việc gọi thẳng API: máy chủ cũng từ chối; để minh họa bằng tài khoản máy của ứng dụng, chạy lệnh ở README ví dụ với số của phiếu ứng dụng gửi (phiếu số 2, vì phiếu lập sẵn là số 1), nhận `HTTP 403` kèm "Only STORE_STAFF can do this".

**Phép thử sửa:** sửa một dòng lịch sử trong cơ sở dữ liệu rồi chạy `dxos history verify` (trong `~/.dxos/deploy`).
Kết quả: lần đầu `"intact": true`; sau khi sửa `"intact": false`, `firstBreak` nêu dòng và "its content was changed"; sau khi trả giá trị gốc thì `true`.
Giới hạn: người sửa được cả cơ sở dữ liệu lẫn kho tệp vẫn có thể tính lại cả chuỗi; cách chặn bằng bên nhận giữ hash nằm ở [`examples/history-witness`](../../examples/history-witness/README.md).

**Phép thử đổi:** ở Console, trang soạn "Soạn và áp dụng" (hoặc `dxos plan`, `dxos apply`) với mô hình `warranty`:
- Thêm một trường (ví dụ `branch: {type: text, label: Chi nhánh}`): kế hoạch báo `SAFE`, áp dụng, không build lại.
- Bỏ trường đó: kế hoạch báo `LOSS`; `dxos apply` từ chối, chỉ làm khi gõ rõ `--accept LOSS`.
- Đổi hạn xử lý (`deadline: 2m` thành `8h`) khi còn phiếu bảo hành chưa đóng: bị từ chối với "Cannot change CHANGE_DEADLINE for ticket while 1 records are still open".


Lưu ý: lệnh sửa lịch sử bằng SQL làm đổi dữ liệu thật; nhớ chạy lệnh trả giá trị gốc ở cuối.
Sự cố: nếu kế hoạch báo lỗi ở một dòng, đọc lỗi cho hội đồng (lỗi chỉ đúng dòng và cột là một phần của điểm nhấn), sửa rồi bấm lại; không áp dụng khi chưa rõ kế hoạch.

## Xử lý sự cố chung

| Sự cố | Cách xử lý |
|---|---|
| Không đăng nhập được một tài khoản | Tài khoản `manager`, `technician` tạo ở Console: đặt lại mật khẩu ở trang Người dùng; bản công khai: `dxos demo` đặt lại mật khẩu bốn tài khoản `judge_*` |
| Ứng dụng bán hàng không nối được DX-OS | Kiểm `.env` có đủ năm biến, `docker compose up -d` lại; `DXOS_BASE_URL` phải là `http://host.docker.internal:9080` |
| Một thành phần ngừng | `dxos status`, `dxos reconcile`; hệ thống tự chạy lại container bị xóa |
| Mất mạng | Mọi bước chạy ở `localhost`; chỉ `dxos archive` lần đầu cần Internet |
| Làm hỏng dữ liệu khi tập | `./reset.sh` ở thư mục `appliance-store` (hoặc `--keep-dxos` để giữ DX-OS), rồi làm lại mục Chuẩn bị trước ngày trình diễn |
| Sau buổi trình diễn | `./reset.sh`; bản công khai: `dxos demo remove` gỡ bốn tài khoản thử, hồ sơ mẫu ở lại |
