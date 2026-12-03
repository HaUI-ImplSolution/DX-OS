# Kịch bản trình diễn 15 phút

Kịch bản trình diễn chung kết của bản `2.1.1`: chuẩn bị máy, các bước làm ở mỗi phần demo, kết quả mong đợi và cách xử lý sự cố.
Slide nằm ở [`TRINH_BAY.md`](./TRINH_BAY.md); mỗi phần dưới đây ứng với một slide.
Khung kiểm gốc là tám mục "Thế nào là đạt" ở [`docs/dynamic-core/README.md`](./dynamic-core/README.md#thế-nào-là-đạt), chạy tự động bằng `python3 e2e/api/check_demo.py`.

## Máy trình diễn

Demo chính chạy trên máy trình diễn, không phải bản công khai: ứng dụng bán hàng [`examples/appliance-store`](../examples/appliance-store/README.md) cạnh một bản DX-OS tự cài.
Bản công khai <https://khuongdev.io.vn/> với mô hình Một cửa sinh viên là phương án dự phòng.

### Chuẩn bị trước ngày trình diễn

Làm theo README của ví dụ, bước 1 đến 7, trên đúng máy sẽ trình diễn:

1. Chạy ứng dụng bán hàng ở `http://localhost:3000`.
2. Cài DX-OS bản `2.1.1` bằng `dxos-install.sh` rồi `dxos start`; `dxos doctor` phải không báo lỗi.
3. Áp dụng mẫu "Đổi trả hàng" (mô hình `retail`) và mô hình `warranty`; tạo hai người dùng `manager` (vai `STORE_STAFF` của `retail`) và `technician` (vai `AGENT` của `warranty`).
4. Đăng ký hai tài khoản máy của ứng dụng bằng `dxos connect retail --role CUSTOMER` và `dxos connect warranty --role REQUESTER`, thêm hai dòng `env_file`, `extra_hosts` vào Compose, chạy lại ứng dụng.
5. Nhập hai sản phẩm đầu `TV-55` và `FR-250` ở DX-OS bằng tài khoản `manager`.
6. Tập trọn kịch bản một lần, rồi chạy `./reset.sh` trong thư mục ví dụ để về trạng thái sạch trước giờ trình diễn.
   Các bước ở Slide 7 làm thay đổi mô hình `warranty` đang chạy, nên tập xong phải reset.
7. Trên bản sạch đã dựng lại, dùng `manager` lập sẵn một phiếu trả hàng của `TV-55` ở DX-OS, cho phép thử lách ở Slide 7.
8. Mở sẵn các cửa sổ trình duyệt riêng, mỗi cửa sổ đã đăng nhập một tài khoản: ứng dụng (`nhanvien`), DX-OS (`manager`), Console (`admin`), và một terminal mở sẵn ở thư mục `appliance-store`.

Mật khẩu của `nhanvien` in một lần ở `docker compose logs app`; mật khẩu `manager` và `technician` in một lần lúc tạo; ghi lại ngay.

### Phương án dự phòng: bản công khai

Bản `2.1.1` chạy công khai tại <https://khuongdev.io.vn/> với mô hình Một cửa sinh viên và 40 hồ sơ mẫu.
Dùng khi máy trình diễn hỏng: demo cùng ý (một hồ sơ đi hết quy trình, chặn lách, lịch sử chống sửa) trên một hồ sơ của mô hình đó thay cho phiếu trả hàng.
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
2. Chạy `dxos archive` một lần để extension DuckDB được tải về (chỉ cần nếu mở Slide 17).
3. Thử `dxos stop`, ngắt mạng, `dxos start` lại: mọi bước của kịch bản chạy ở `http://localhost:9080` và `http://localhost:3000`.

## Các slide

Bài 15 phút; số phút của từng slide do người trình bày đặt khi tập.

| Slide | Nội dung | Phần | Làm |
|---|---|---|---|
| 1 | Bìa | Mở | Không |
| 2 | AI đã làm việc thay người, tổ chức chịu hậu quả | Nỗi đau | Không |
| 3 | Agent có mặt ở mọi bộ phận, ba nỗi đau | Nỗi đau | Không |
| 4 | Thiếu một lớp giữ lan can và nối các nơi | Luận điểm | Không |
| 5 | Phần đã làm: lõi giữ lan can | Đang có | Không |
| 6 | Demo: một phiếu trả hàng đi hết quy trình | Đang có | Có |
| 7 | Demo: thử lách, thử sửa, thử đổi | Đang có | Có |
| 8 | Phần đã chạy được, đo được | Đang có | Không |
| 9 | Đáp ứng đề: bốn dịch vụ bắt buộc | Đang có | Không |
| 10 | Từ lõi này đi tiếp | Hướng phát triển | Không |
| 11 | Kho kỹ năng | Hướng phát triển | Không |
| 12 | Mạng cam kết | Hướng phát triển | Không |
| 13 | Ba khả năng chạy trên cùng nền | Hướng phát triển | Không |
| 14 | Vì sao phải là nguồn mở | Hướng phát triển | Không |
| 15 | Hôm nay chạy được, và sẽ xây | Chốt | Không |
| 16 | Lời kêu gọi | Chốt | Không |
| 17 | Dự phòng: bốn nguyên lý | Hỏi đáp | Chỉ khi được hỏi |

## Slide 1. Bìa

Đặt câu hỏi của cả bài: AI sắp làm việc trong tổ chức, ai giữ lan can?

## Slide 2. AI đã làm việc thay người, và tổ chức chịu hậu quả

Hai vụ có thật năm 2024, đọc qua báo chí:
- Arup (Hong Kong): một nhân viên tài chính chuyển khoảng 25 triệu đô Mỹ sau cuộc họp video mà mọi người trong đó đều là deepfake.
  Nguồn: [Fortune](https://fortune.com/europe/2024/05/17/arup-deepfake-fraud-scam-victim-hong-kong-25-million-cfo/), [CFO Dive](https://www.cfodive.com/news/scammers-siphon-25m-engineering-firm-arup-deepfake-cfo/716501/).
- Air Canada: chatbot hứa hoàn tiền trái chính sách của hãng; tòa buộc hãng bồi thường (Moffatt v. Air Canada, 2024 BCCRT 149).
  Nguồn: [ABA](https://www.americanbar.org/groups/business_law/resources/business-law-today/2024-february/bc-tribunal-confirms-companies-remain-liable-information-provided-ai-chatbot/), [CBC](https://www.cbc.ca/amp/1.7116416).

## Slide 3. Agent có mặt ở mọi bộ phận, và ba nỗi đau đi theo

Ba nỗi đau gọi bằng tên: không chứng minh được, không dám đổi quy trình, ốc đảo.
Ba nỗi đau là giả thuyết của đội, chưa qua phỏng vấn.

## Slide 4. Thiếu một lớp: giữ lan can và nối các nơi lại

Luận điểm: tổ chức không thiếu AI thông minh, họ thiếu một lớp để AI làm việc mà vẫn kiểm soát được: quy trình viết ra được, mọi hành động có dấu vết, mọi thay đổi có kiểm soát, dữ liệu ở yên nguồn.

## Slide 5. Phần đã làm: lõi giữ lan can

Lõi gỡ được hai trong ba nỗi đau: không chứng minh được và không dám đổi quy trình; nỗi đau ốc đảo cần phần xây tiếp.

## Slide 6. Demo: một phiếu trả hàng đi hết quy trình

Cho thấy: ứng dụng bán hàng có sẵn, không có mã vòng duyệt hay lịch sử, đưa quyết định trả hàng qua DX-OS; từng bước có tên người làm và thời điểm.

**Cửa sổ ứng dụng (`nhanvien`, `http://localhost:3000`):**

1. Mở đơn bán của sản phẩm `TV-55`; điền Đổi trả, chọn "Trả hàng", nêu lý do, gửi.
2. Phiếu hiện "Chờ duyệt" kèm liên kết "Mở trên DX-OS".

**Cửa sổ `manager` ở DX-OS (`http://localhost:9080`):**

3. Mở liên kết hoặc Hộp việc, mở phiếu, bấm **Duyệt**.
4. Trang chi tiết hiện lịch sử đủ ai làm gì và lúc nào.

**Quay lại cửa sổ ứng dụng:** tải lại trang, phiếu thành "Đã duyệt" mà không ai bấm gì ở ứng dụng.

Về số tiền: mẫu "Đổi trả hàng" ghi quyết định đổi hoặc trả hàng, chưa có trường số tiền hoàn; thêm trường đó là một thay đổi mức `SAFE`.
Sự cố: nếu trạng thái ở ứng dụng không cập nhật, kiểm `DXOS_BASE_URL` và `extra_hosts`; khi bật webhook thì mở tab Hàng đợi sự kiện ở `/console` để xem thông điệp bị dừng, kiểm địa chỉ trong `deploy/webhooks/targets.yml`, rồi bấm Thử lại.
Nếu sản phẩm báo chưa có ở DX-OS, nhờ `manager` thêm vào mục Sản phẩm.

## Slide 7. Demo: thử lách, thử sửa, thử đổi

Cho thấy: lan can giữ được khi bị thử phá, và đổi quy trình có báo trước hậu quả.
Bỏ phép thử cuối nếu thiếu thời gian.

Làm sau khi đã duyệt phiếu ở Slide 6.
Phép thử lách làm trên DX-OS; hai phép thử sau chạy ở terminal trong thư mục `appliance-store`, lệnh đầy đủ ở README ví dụ, mục "Vì sao không tự viết vòng duyệt".

**Phép thử lách (cửa sổ `manager` ở DX-OS):** mở phiếu trả hàng do chính `manager` lập sẵn.
Kết quả: phiếu không có nút **Duyệt**, chỉ còn nút **Rút lại**, vì người lập phiếu không được tự quyết định.
Nếu được hỏi về việc gọi thẳng API: máy chủ cũng từ chối; để minh họa bằng tài khoản máy của ứng dụng, chạy lệnh ở README ví dụ với số của phiếu ứng dụng gửi (phiếu số 2, vì phiếu lập sẵn là số 1), nhận `HTTP 403` kèm "Only STORE_STAFF can do this".

**Phép thử sửa:** sửa một dòng lịch sử trong cơ sở dữ liệu rồi chạy `dxos history verify` (trong `~/.dxos/deploy`).
Kết quả: lần đầu `"intact": true`; sau khi sửa `"intact": false`, `firstBreak` nêu dòng và "its content was changed"; sau khi trả giá trị gốc thì `true`.
Giới hạn: người sửa được cả cơ sở dữ liệu lẫn kho tệp vẫn có thể tính lại cả chuỗi; cách chặn bằng bên nhận giữ hash nằm ở [`examples/history-witness`](../examples/history-witness/README.md).

**Phép thử đổi:** ở Console, tab "Soạn và áp dụng" (hoặc `dxos plan`, `dxos apply`) với mô hình `warranty`:
- Thêm một trường (ví dụ `branch: {type: text, label: Chi nhánh}`): kế hoạch báo `SAFE`, áp dụng, không build lại.
- Bỏ trường đó: kế hoạch báo `LOSS`; `dxos apply` từ chối, chỉ làm khi gõ rõ `--accept LOSS`.
- Đổi hạn xử lý (`deadline: 2m` thành `8h`) khi còn phiếu bảo hành chưa đóng: bị từ chối với "Cannot change CHANGE_DEADLINE for ticket while 1 records are still open".


Lưu ý: lệnh sửa lịch sử bằng SQL làm đổi dữ liệu thật; nhớ chạy lệnh trả giá trị gốc ở cuối.
Sự cố: nếu kế hoạch báo lỗi ở một dòng, đọc lỗi cho hội đồng (lỗi chỉ đúng dòng và cột là một phần của điểm nhấn), sửa rồi bấm lại; không áp dụng khi chưa rõ kế hoạch.

## Slide 8. Phần đã chạy được, đo được

Số liệu lấy từ [`TARGETS.md`](./TARGETS.md) (thời gian dựng và đổi, mã tự viết) và [`examples/effort-benchmark`](../examples/effort-benchmark/README.md) (một luồng ticket, đếm theo số dòng, không phải giờ công).

## Slide 9. Đáp ứng đề: bốn dịch vụ bắt buộc

Keycloak, APISIX, PostgreSQL cùng SeaweedFS, Flowable, dùng nguyên bản không sửa mã thượng nguồn.
Lý do chọn ở [trang thành phần](https://haui-implsolution.github.io/DX-OS/docs/dependencies); kiến trúc đầy đủ ở [`ARCHITECTURE.md`](../ARCHITECTURE.md).

## Slide 10. Từ lõi này đi tiếp

Hướng phát triển: kho kỹ năng và mạng cam kết, gỡ hai nỗi đau còn lại.

## Slide 11. Kho kỹ năng

Hướng phát triển, chưa chạy.
Đã có: tệp mô hình chạy được, mười mẫu, kế hoạch nêu hồ sơ đang xử lý, GitOps cho nghiệp vụ, đóng góp mẫu bằng pull request, trình soạn có chế độ biểu mẫu.
Chưa có: định dạng gói chuẩn, kho công khai có đánh dấu "đã kiểm", phiên bản kỹ năng và cập nhật, hướng dẫn cho Agent.

## Slide 12. Mạng cam kết

Hướng phát triển, phần lớn chưa có; ý tưởng kho tri thức liên kết giữa các Agent được mượn từ OKDB.
Đã có phần nhỏ nhất: ứng dụng ngoài DX-OS gửi yêu cầu, người duyệt xử lý ở DX-OS, trạng thái quay về bằng sự kiện ký (demo ở Slide 6); nền gồm sự kiện ký HMAC với `eventId` chống trùng, chuỗi nối băm, `Idempotency-Key`, client máy với vai hẹp, đọc bù bằng `GET /api/v1/events`.
Chưa có: liên kết danh tính giữa các bản cài, danh bạ năng lực, quyền theo từng yêu cầu, thương lượng phiên bản kỹ năng.

## Slide 13. Ba khả năng chạy trên cùng nền

Hướng phát triển: cầu nối nội bộ, Agent là một vai, vòng tự cải tiến có kiểm soát.
Agent là một vai và vòng tự cải tiến chưa chạy; thống kê thời gian xử lý và tỷ lệ đúng hạn đã chạy được.

## Slide 14. Vì sao phải là nguồn mở

Hướng phát triển.
Luật Bảo vệ dữ liệu cá nhân: nội dung và nghĩa vụ xem [Vận hành](./OPERATIONS.md#dữ-liệu-cá-nhân-ra-nước-ngoài); nghĩa vụ cụ thể của từng đơn vị cần người am hiểu pháp lý xác nhận.

## Slide 15. Hôm nay chạy được, và sẽ xây

Ranh giới giữa phần chạy được và kế hoạch; việc chưa làm ở [Việc tồn đọng](./dynamic-core/BACKLOG.md).
Chưa có người dùng thật; bước đầu của lộ trình là thử với một đơn vị thật.

## Slide 16. Lời kêu gọi

Bốn nhóm: đơn vị có quy trình cần giữ lan can, công ty phần mềm, người trong nghề, người đóng góp mã và mẫu.

## Slide 17. Dự phòng: bốn nguyên lý của đề

Chỉ mở khi hội đồng hỏi về bốn nguyên lý ở mục 4 của đề.
Bảng dưới đây chứng minh từng nguyên lý bằng vài lệnh trên bản đang chạy.

| Nguyên lý | Làm gì | Kết quả mong đợi | Nói thẳng |
|---|---|---|---|
| (i) Tách theo vòng đời dữ liệu | `dxos archive onestop --store`, rồi `dxos archive list` và `dxos archive check --store onestop/<lần chạy>`; đọc một tệp bằng `dxos archive query onestop/<lần chạy> --file <tệp> "SELECT ... FROM archive"` | Hồ sơ đã đóng và lịch sử nằm ở kho đối tượng dạng Parquet kèm manifest có hash; kiểm lại báo khớp; truy vấn chỉ đọc, không cần quyền cơ sở dữ liệu | Phạm vi là kho hồ sơ, tệp Parquet không kèm lớp bảng |
| (ii) Hội tụ dữ liệu hành chính và vận hành | Áp dụng mẫu "Sự cố thiết bị" ở `/console`, rồi `python3 examples/itot-simulator/simulator.py setup` và `run --devices 3 --interval 5`; `replay` gửi lại lần đo cuối; qua MQTT thì bật `docker-compose.mqtt.yml` ([`INTEGRATIONS.md`](./INTEGRATIONS.md#cầu-nối-mqtt-tùy-chọn)) rồi `run --transport mqtt` | Chỉ số vượt ngưỡng tạo hồ sơ sự cố ở hộp việc của vai kỹ thuật viên, đi cùng quy trình và quyền như hồ sơ hành chính; gửi lại cùng lần đo in `duplicate`, hoặc không tạo hồ sơ mới khi đi qua MQTT | Cầu nối MQTT là tùy chọn, mặc định bộ mô phỏng gọi HTTP; lõi không giữ trạng thái thiết bị |
| (iii) Quản trị dữ liệu, phả hệ, chất lượng | `/console`, tab Danh mục dữ liệu; mục Chất lượng dữ liệu; `dxos history verify` | Mỗi mô hình có nơi lưu, người được xem, quan hệ giữa các loại hồ sơ, đường đi của từng trường, độ đầy đủ và độ mới; lịch sử hồ sơ báo nguyên vẹn | Không |
| (iv) Zero-Trust, GitOps, kiểm dịch mã độc, tự phục hồi | Đính tệp EICAR đổi tên `.pdf` vào một hồ sơ; `dxos doctor`; `dxos gitops status models`; xóa một container bằng `docker rm -f <tên>` (tên ở `dxos status`) rồi `dxos reconcile` và `dxos status` | Tệp EICAR bị từ chối khi quét đang bật; `doctor` có dòng quét mã độc; `gitops` báo mô hình đang khớp kho git; container bị xóa được dựng lại theo khai báo | Một máy chạy Compose; tự phục hồi chạy trên Compose |

Sự cố: tệp EICAR chỉ bị chặn khi quét mã độc đang bật (`dxos av`); lần chạy `dxos archive` đầu cần tải extension DuckDB từ mạng.
Các lệnh `archive` dùng mô hình `onestop`; trên máy trình diễn chỉ có `retail` và `warranty` thì đổi tên mô hình cho khớp.

## Xử lý sự cố chung

| Sự cố | Cách xử lý |
|---|---|
| Không đăng nhập được một tài khoản | Tài khoản `manager`, `technician` tạo ở Console: đặt lại mật khẩu ở tab Người dùng; bản công khai: `dxos demo` đặt lại mật khẩu bốn tài khoản `judge_*` |
| Ứng dụng bán hàng không nối được DX-OS | Kiểm `.env` có đủ năm biến, `docker compose up -d` lại; `DXOS_BASE_URL` phải là `http://host.docker.internal:9080` |
| Một thành phần ngừng | `dxos status`, `dxos reconcile`; hệ thống tự chạy lại container bị xóa |
| Mất mạng | Mọi bước chạy ở `localhost`; chỉ `dxos archive` lần đầu cần Internet |
| Làm hỏng dữ liệu khi tập | `./reset.sh` ở thư mục `appliance-store`, rồi làm lại README bước 2 đến 7 (hoặc `--keep-dxos` để giữ DX-OS) |
| Sau buổi trình diễn | `./reset.sh`; bản công khai: `dxos demo remove` gỡ bốn tài khoản thử, hồ sơ mẫu ở lại |
