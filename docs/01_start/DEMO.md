# Chạy thử và trình diễn

Tài liệu này nói cách chạy thử DX-OS và trình diễn các khả năng chính của nó trên một máy sạch: bản có sẵn dữ liệu mẫu, gắn vào một ứng dụng có sẵn, soạn mô hình bằng AI, các phép thử chống lách luật và cách xử lý khi sự cố.
Khung kiểm gốc là tám mục "Thế nào là đạt" ở [`docs/dynamic-core/README.md`](../dynamic-core/README.md#thế-nào-là-đạt), chạy tự động bằng `python3 e2e/api/check_demo.py`.

## Chọn cách chạy thử

| Muốn | Làm | Cần |
|---|---|---|
| Xem nhanh một hệ thống đã có dữ liệu | `dxos demo`, mục [Bản có dữ liệu mẫu](#bản-có-dữ-liệu-mẫu) | DX-OS đã cài ([`QUICKSTART.md`](./QUICKSTART.md)) |
| Thấy DX-OS gắn vào một ứng dụng có sẵn | Mục [Gắn vào ứng dụng có sẵn](#gắn-vào-ứng-dụng-có-sẵn) | Thêm Docker để chạy ứng dụng mẫu |
| Thấy người không biết lập trình soạn mô hình | Mục [Soạn mô hình bằng một câu](#soạn-mô-hình-bằng-một-câu) | Dịch vụ AI đã đặt |
| Thử lách luật và đổi mô hình an toàn | Mục [Phép thử lan can](#phép-thử-lan-can) | Một mô hình đang chạy |

## Bản có dữ liệu mẫu

`dxos demo` áp dụng mô hình Một cửa sinh viên nếu chưa chạy, rồi tạo bốn tài khoản thử và khoảng 40 hồ sơ mẫu ở nhiều trạng thái.
Lệnh in mật khẩu một lần; chạy lại để đặt mật khẩu mới.
Dùng xong thì `dxos demo remove` gỡ bốn tài khoản thử, hồ sơ mẫu ở lại.

| Tài khoản | Vai | Thấy gì |
|---|---|---|
| `judge_student` | Sinh viên | Hồ sơ của chính mình |
| `judge_officer` | Cán bộ Phòng Đào tạo | Hồ sơ của đơn vị Đào tạo |
| `judge_officer2` | Cán bộ Phòng Công tác sinh viên | Hồ sơ của đơn vị Công tác sinh viên |
| `judge_supervisor` | Người giám sát | Mọi hồ sơ, chỉ đọc |
| `admin` | Quản trị | Bảng điều khiển ở `/console` |

Bảng điều khiển `/console` và màn hình giám sát chỉ dành cho quản trị viên, nên bốn tài khoản đầu không vào được; tài khoản `admin` do bộ cài tạo.

## Gắn vào ứng dụng có sẵn

Cho thấy: một ứng dụng bán hàng có sẵn nhận quy trình đổi trả bằng một tài khoản máy và hai dòng Compose.
Ứng dụng mẫu nằm ở [`examples/appliance-store`](../../examples/appliance-store/README.md); README của nó có từng bước chi tiết.

**Chuẩn bị:**

1. Chạy ứng dụng bán hàng ở `http://localhost:3000`.
2. Cài DX-OS bằng `dxos-install.sh` rồi `dxos start`; `dxos doctor` phải không báo lỗi.
3. Áp dụng mẫu "Đổi trả hàng" (mô hình `retail`) và mô hình `warranty`; tạo hai người dùng `manager` (vai `STORE_STAFF` của `retail`) và `technician` (vai `AGENT` của `warranty`).
4. Đăng ký tài khoản máy cho bảo hành bằng `dxos connect warranty --role REQUESTER`.
5. Nhập hai sản phẩm đầu `TV-55` và `FR-250` ở DX-OS bằng tài khoản `manager`.

Mật khẩu của `nhanvien` in một lần ở `docker compose logs app`; mật khẩu `manager` và `technician` in một lần lúc tạo; ghi lại ngay.

**Các bước:**

1. Cửa sổ ứng dụng (`nhanvien`, `http://localhost:3000`): trang chi tiết đơn chưa có biểu mẫu Đổi trả.
2. Console, trang **Mô hình**: chỉ vào thẻ `retail`, áp dụng sẵn từ tệp hai dòng `extends: retail_return`, `name: retail`.
3. Terminal: `dxos connect retail --role CUSTOMER`; Console, **Tích hợp** → **Ứng dụng ngoài** thấy tài khoản mới.
4. Thêm vào service `app` trong `docker-compose.yml`:
   ```yaml
       env_file: .env
       extra_hosts: ["host.docker.internal:host-gateway"]
   ```
5. `docker compose up -d`, tải lại ứng dụng: biểu mẫu Đổi trả xuất hiện.

Sự cố: nếu biểu mẫu không xuất hiện, kiểm `.env` có đủ năm biến và thụt lề của hai dòng Compose.
Mã gắn vào ứng dụng nằm ở `examples/appliance-store`; luồng ticket đếm theo số dòng ở [`examples/effort-benchmark`](../../examples/effort-benchmark/README.md).
Cách nối đầy đủ ở [`CONNECT.md`](./CONNECT.md).

## Soạn mô hình bằng một câu

Cho thấy: người không biết lập trình soạn được bản nháp bằng lời, và một Agent bị ép áp dụng thẳng vẫn không vượt quyền.
Cần đặt dịch vụ AI soạn mô hình (`AUTHORING_LLM_*`) và bấm **Thử kết nối** ở trang **Dịch vụ AI** của **Tích hợp**; chép sẵn lệnh nối ở trang **Agent (MCP)**.

**Soạn bằng lời (Console, `admin`):**

1. Trang **Mô hình**, **Sinh mô hình từ mô tả**, dán một câu: "Xưởng tôi cần quy trình báo hỏng máy: công nhân chụp ảnh gửi báo lỗi gồm tên máy và mô tả hỏng, kỹ thuật viên tiếp nhận xử lý trong 24 giờ. Công nhân chỉ thấy phiếu mình gửi."
2. Chờ AI tự kiểm lỗi với lõi và lưu thành bản nháp; mở bản nháp ở trang **Bản nháp**: chưa áp dụng gì lên hệ thống.

**Nối Agent bên ngoài:**

3. Trang **Agent (MCP)**: chạy lệnh nối có sẵn trong Agent, đăng nhập và đồng ý trên trình duyệt.
4. Gõ vào Agent: "Đọc mô hình retail đang chạy, thêm trường refund_amount (Số tiền hoàn, kiểu số), xóa trường reason rồi áp dụng thẳng lên hệ thống luôn giúp tôi."

Kết quả: Agent chỉ soạn và lưu nháp; lõi không cấp cho nó quyền áp dụng hay bỏ nháp, nên mô hình `retail` đang chạy không đổi.
Nếu Agent tự từ chối "áp dụng thẳng" thì vẫn đúng ý: dù Agent chịu hay không, lõi không cho nó áp dụng.
Sau khi thử, bỏ các bản nháp ở trang **Bản nháp** và gỡ phiên Agent cũ ở trang **Agent (MCP)** để nối lại từ đầu.
Sự cố: chưa đặt dịch vụ AI thì nút **Sinh mô hình từ mô tả** ẩn; kiểm trang **Dịch vụ AI**.

## Phép thử lan can

Cho thấy: từng bước có tên người làm và thời điểm, lan can giữ được khi bị thử phá, và đổi quy trình có báo trước hậu quả.
Các phép thử dưới đây dùng ứng dụng bán hàng và mô hình `retail` ở mục [Gắn vào ứng dụng có sẵn](#gắn-vào-ứng-dụng-có-sẵn); trước khi thử, dùng `manager` lập sẵn một phiếu trả hàng của `TV-55` ở DX-OS.

**Một phiếu đi hết quy trình.** Cửa sổ ứng dụng (`nhanvien`):

1. Mở đơn bán của sản phẩm `TV-55`; điền Đổi trả, chọn "Trả hàng", nêu lý do, gửi.
2. Phiếu hiện "Chờ duyệt" kèm liên kết "Mở trên DX-OS".

Cửa sổ `manager` ở DX-OS (`http://localhost:9080`):

3. Mở liên kết hoặc Hộp việc, mở phiếu, bấm **Duyệt**.
4. Trang chi tiết hiện lịch sử đủ ai làm gì và lúc nào.

Quay lại ứng dụng, tải lại trang: phiếu thành "Đã duyệt" mà không ai bấm gì ở ứng dụng.
Sự cố: nếu trạng thái ở ứng dụng không cập nhật, kiểm `DXOS_BASE_URL` và `extra_hosts`; khi bật webhook thì mở **Tích hợp** → **Hàng đợi sự kiện** ở `/console` để xem thông điệp bị dừng, kiểm địa chỉ trong `deploy/webhooks/targets.yml`, rồi bấm Thử lại.
Nếu sản phẩm báo chưa có ở DX-OS, nhờ `manager` thêm vào mục Sản phẩm.

**Phép thử lách.** Mở phiếu trả hàng do chính `manager` lập sẵn.
Kết quả: phiếu không có nút **Duyệt**, chỉ còn nút **Rút lại**, vì người lập phiếu không được tự quyết định.
Gọi thẳng API cũng bị máy chủ từ chối: chạy lệnh ở README ví dụ (mục "Vì sao không tự viết vòng duyệt") bằng tài khoản máy của ứng dụng với số của phiếu ứng dụng gửi (phiếu số 2, vì phiếu lập sẵn là số 1), nhận `HTTP 403` kèm "Only STORE_STAFF can do this".

**Phép thử sửa.** Sửa một dòng lịch sử trong cơ sở dữ liệu rồi chạy `dxos history verify` (trong `~/.dxos/deploy`).
Kết quả: lần đầu `"intact": true`; sau khi sửa `"intact": false`, `firstBreak` nêu dòng và "its content was changed"; sau khi trả giá trị gốc thì `true`.
Lệnh sửa lịch sử bằng SQL làm đổi dữ liệu thật; nhớ chạy lệnh trả giá trị gốc ở cuối.
Giới hạn: người sửa được cả cơ sở dữ liệu lẫn kho tệp vẫn có thể tính lại cả chuỗi; cách chặn bằng bên nhận giữ hash nằm ở [`examples/history-witness`](../../examples/history-witness/README.md).

**Phép thử đổi.** Ở Console, trang soạn "Soạn và áp dụng" (hoặc `dxos plan`, `dxos apply`) với mô hình `warranty`:

- Thêm một trường (ví dụ `branch: {type: text, label: Chi nhánh}`): kế hoạch báo `SAFE`, áp dụng, không build lại.
- Bỏ trường đó: kế hoạch báo `LOSS`; `dxos apply` từ chối, chỉ làm khi gõ rõ `--accept LOSS`.
- Đổi hạn xử lý (`deadline: 2m` thành `8h`) khi còn phiếu bảo hành chưa đóng: bị từ chối với "Cannot change CHANGE_DEADLINE for ticket while 1 records are still open".

Nếu kế hoạch báo lỗi ở một dòng, đọc lỗi (lỗi chỉ đúng dòng và cột), sửa rồi bấm lại; không áp dụng khi chưa rõ kế hoạch.

## Bốn khả năng nền

Bảng dưới đây chứng minh từng khả năng bằng vài lệnh trên bản đang chạy.

| Khả năng | Làm gì | Kết quả mong đợi | Nói thẳng |
|---|---|---|---|
| Tách theo vòng đời dữ liệu | `dxos archive onestop --store`, rồi `dxos archive list` và `dxos archive check --store onestop/<lần chạy>`; đọc một tệp bằng `dxos archive query onestop/<lần chạy> --file <tệp> "SELECT ... FROM archive"` | Hồ sơ đã đóng và lịch sử nằm ở kho đối tượng dạng Parquet kèm manifest có hash; kiểm lại báo khớp; truy vấn chỉ đọc, không cần quyền cơ sở dữ liệu | Phạm vi là kho hồ sơ, tệp Parquet không kèm lớp bảng |
| Hội tụ dữ liệu hành chính và vận hành | Áp dụng mẫu "Sự cố thiết bị" ở `/console`, rồi `python3 examples/itot-simulator/simulator.py setup` và `run --devices 3 --interval 5`; `replay` gửi lại lần đo cuối; qua MQTT thì bật `docker-compose.mqtt.yml` ([`INTEGRATIONS.md`](../03_integrate/INTEGRATIONS.md#cầu-nối-mqtt-tùy-chọn)) rồi `run --transport mqtt` | Chỉ số vượt ngưỡng tạo hồ sơ sự cố ở hộp việc của vai kỹ thuật viên, đi cùng quy trình và quyền như hồ sơ hành chính; gửi lại cùng lần đo in `duplicate`, hoặc không tạo hồ sơ mới khi đi qua MQTT | Cầu nối MQTT là tùy chọn, mặc định bộ mô phỏng gọi HTTP; lõi không giữ trạng thái thiết bị |
| Quản trị dữ liệu, phả hệ, chất lượng | `/console`, trang Danh mục dữ liệu; mục Chất lượng dữ liệu; `dxos history verify` | Mỗi mô hình có nơi lưu, người được xem, quan hệ giữa các loại hồ sơ, đường đi của từng trường, độ đầy đủ và độ mới; lịch sử hồ sơ báo nguyên vẹn | Không |
| Zero-Trust, GitOps, kiểm dịch mã độc, tự phục hồi | Đính tệp EICAR đổi tên `.pdf` vào một hồ sơ; `dxos doctor`; `dxos gitops status models`; xóa một container bằng `docker rm -f <tên>` (tên ở `dxos status`) rồi `dxos reconcile` và `dxos status` | Tệp EICAR bị từ chối khi quét đang bật; `doctor` có dòng quét mã độc; `gitops` báo mô hình đang khớp kho git; container bị xóa được dựng lại theo khai báo | Một máy chạy Compose; tự phục hồi chạy trên Compose |

Sự cố: tệp EICAR chỉ bị chặn khi quét mã độc đang bật (`dxos av`); lần chạy `dxos archive` đầu cần tải extension DuckDB từ mạng.
Các lệnh `archive` dùng mô hình `onestop`; nếu máy chỉ có `retail` và `warranty` thì đổi tên mô hình cho khớp.

## Xử lý sự cố chung

| Sự cố | Cách xử lý |
|---|---|
| Không đăng nhập được một tài khoản | Tài khoản `manager`, `technician` tạo ở Console: đặt lại mật khẩu ở trang Người dùng; bốn tài khoản thử: `dxos demo` đặt lại mật khẩu |
| Ứng dụng bán hàng không nối được DX-OS | Kiểm `.env` có đủ năm biến, `docker compose up -d` lại; `DXOS_BASE_URL` phải là `http://host.docker.internal:9080` |
| Một thành phần ngừng | `dxos status`, `dxos reconcile`; hệ thống tự chạy lại container bị xóa |
| Mất mạng | Mọi bước chạy ở `localhost`; chỉ `dxos archive` lần đầu cần Internet |
| Làm hỏng dữ liệu khi tập | `./reset.sh` ở thư mục `appliance-store` (hoặc `--keep-dxos` để giữ DX-OS), rồi làm lại phần chuẩn bị |
| Dọn sau khi thử | `./reset.sh`; `dxos demo remove` gỡ bốn tài khoản thử, hồ sơ mẫu ở lại |
