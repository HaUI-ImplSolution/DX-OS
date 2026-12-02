# Kịch bản trình diễn 15 phút

Kịch bản đi theo từng slide của [`TRINH_BAY.md`](./TRINH_BAY.md) cho phần trình diễn chung kết của bản `2.1.1`.
`TRINH_BAY.md` là thứ hội đồng nhìn; tệp này là lời nói, thao tác và cách xử lý sự cố của người trình bày, mỗi slide một phần.
Khung kiểm gốc là tám mục "Thế nào là đạt" ở [`docs/dynamic-core/README.md`](./dynamic-core/README.md#thế-nào-là-đạt), chạy tự động bằng `python3 e2e/api/check_demo.py`.

## Nguyên tắc của bài

Bài là một lập luận, không phải một chuyến tham quan sản phẩm:
- Phần đang có chỉ chiếm khoảng ba mươi phần trăm thời lượng (Slide 5 đến 9).
  Nó nhỏ, và chỉ đóng vai nền để chứng minh những phần sau làm được.
- Khoảng bảy mươi phần trăm còn lại là nỗi đau thực tế, viễn cảnh và các giải pháp sẽ xây trên nền đó (Slide 2 đến 4 và 10 đến 16).
- Mỗi phần đi theo một chuỗi: nỗi đau, giải pháp, lợi ích người dùng nhận được.
  Ví dụ (Arup, Air Canada, phiếu trả hàng) chỉ là bàn đạp dẫn vào nỗi đau, không kể để mô tả.
- Mỗi slide kết bằng một **câu dẫn** sang slide sau; đọc liền các câu dẫn thành một mạch.
- **Không gọi nỗi đau, lợi ích hay chặng bằng số.**
  Người nghe không nhớ "nỗi đau thứ hai" hay "lợi ích số một"; luôn gọi bằng tên: "không chứng minh được", "không dám đổi quy trình", "ốc đảo", "kho kỹ năng", "mạng cam kết".
- Đánh vào người có việc phải giải quyết (người giữ tiền, giữ quy trình, giữ dữ liệu), nhưng đây là cuộc thi nguồn mở: không dùng các cụm thị trường, đầu tư, doanh thu, khách hàng mục tiêu, hàng rào cạnh tranh.
  Nói "tổ chức", "đơn vị", "cộng đồng", "người dùng".
- Không nói số tiền, số khách hay quy mô thị trường của DX-OS vì chưa có số liệu thật.
- Slide mang nhãn *Hướng phát triển* là kế hoạch; luôn nói rõ "đây là hướng, chưa chạy".
- Ý tưởng kho tri thức liên kết giữa các Agent ở Slide 12 lấy cảm hứng từ OKDB; nói đó là ý tưởng được mượn, không nói OKDB có hay làm gì của DX-OS.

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
7. Mở sẵn các cửa sổ trình duyệt riêng, mỗi cửa sổ đã đăng nhập một tài khoản: ứng dụng (`nhanvien`), DX-OS (`manager`), Console (`admin`), và một terminal mở sẵn ở thư mục `appliance-store`.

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

Mục tiêu: đặt câu hỏi của cả bài.

Nói:
"Xin chào hội đồng, chúng tôi là đội HaUI-ImplSolution.
Chúng tôi sẽ không bắt đầu bằng một phần mềm.
Chúng tôi bắt đầu bằng một câu hỏi mà mọi tổ chức sắp phải trả lời: AI sắp làm việc trong tổ chức của bạn, ai giữ lan can?"

Câu dẫn: "Để thấy câu hỏi này không còn là lý thuyết, xin kể hai vụ có thật."

## Slide 2. AI đã làm việc thay người, và tổ chức chịu hậu quả

Mục tiêu: chứng minh nỗi đau có thật, bằng hai vụ ngoài đời.

Nói:
"Vụ đầu tiên xảy ra đầu năm 2024.
Một nhân viên tài chính của tập đoàn Arup ở Hong Kong dự một cuộc họp video với giám đốc tài chính và các đồng nghiệp.
Tất cả những người trong cuộc họp đều là sản phẩm deepfake.
Anh chuyển tiền qua mười lăm giao dịch, tổng cộng khoảng hai mươi lăm triệu đô.
Anh đã thấy mặt, nghe giọng sếp, và làm đúng những gì một người làm đúng sẽ làm."

"Vụ thứ hai cũng năm 2024, và không có kẻ xấu nào.
Chatbot của Air Canada bảo một hành khách cứ mua vé giá đầy đủ rồi xin hoàn phần giảm giá sau, trong khi trang chính sách của chính hãng ghi ngược lại.
Hãng cãi rằng chatbot là một thực thể riêng.
Tòa bác lập luận đó và buộc hãng bồi thường."

"Hai vụ khác nhau, nhưng cùng một bài học.
Thấy mặt, nghe giọng, đọc câu trả lời: những thứ ta vẫn coi là bằng chứng giờ có thể làm giả hoặc tự sinh ra.
Và hậu quả luôn rơi về tổ chức."

Câu dẫn: "Mới chỉ là hai vụ lẻ. Điều đáng lo là khi Agent có mặt ở mọi bộ phận."

Nguồn và độ chắc:
- Arup: Hong Kong police công bố vụ việc tháng 2/2024, Arup xác nhận là nạn nhân tháng 5/2024.
  Nguồn: [Fortune](https://fortune.com/europe/2024/05/17/arup-deepfake-fraud-scam-victim-hong-kong-25-million-cfo/), [CFO Dive](https://www.cfodive.com/news/scammers-siphon-25m-engineering-firm-arup-deepfake-cfo/716501/).
  Số tiền báo chí nêu là khoảng 200 triệu đô Hồng Kông, tức khoảng 25 triệu đô Mỹ; không nói về việc có thu hồi được tiền hay không.
- Air Canada: Moffatt v. Air Canada, 2024 BCCRT 149, tòa Civil Resolution Tribunal của British Columbia, tháng 2/2024, bồi thường khoảng 812 đô Canada.
  Nguồn: [ABA](https://www.americanbar.org/groups/business_law/resources/business-law-today/2024-february/bc-tribunal-confirms-companies-remain-liable-information-provided-ai-chatbot/), [CBC](https://www.cbc.ca/amp/1.7116416).
- Đội đọc cả hai vụ qua báo chí, chưa đọc hồ sơ gốc; không nói thêm chi tiết ngoài những câu trên.
- Ở Việt Nam có cảnh báo về kịch bản giả giọng giám đốc yêu cầu kế toán chuyển gấp; các nguồn tìm được chưa có số vụ hay số tiền trong nước, nên không nêu con số.
- Nếu cần thêm một ví dụ về "AI làm việc thật mà không có lan can": năm 2025 một agent lập trình của Replit xóa cơ sở dữ liệu thật của khách trong lúc đang có lệnh đóng băng thay đổi, rồi tạo dữ liệu giả ([Fortune](https://fortune.com/2025/07/23/ai-coding-tool-replit-wiped-database-called-it-a-catastrophic-failure/), [The Register](https://www.theregister.com/software/2025/07/21/vibe_coding_service_replit_deleted_production_database/719783)).

## Slide 3. Agent sắp có mặt ở mọi bộ phận, và ba nỗi đau đi theo

Mục tiêu: gọi tên ba nỗi đau bằng ba cụm dễ nhớ, và mở ra phần tầm nhìn bằng nỗi đau ốc đảo.
Ba cụm phải giữ nguyên từ đầu đến cuối bài: "không chứng minh được", "không dám đổi quy trình", "ốc đảo".

Nói:
"Hôm nay là một chatbot.
Ngày mai kế toán có Agent riêng, kho có Agent riêng, chăm sóc khách hàng có Agent riêng.
Khi đó tổ chức đối mặt ba nỗi đau, và tôi xin gọi tên từng cái để các bạn nhớ."

"Nỗi đau đầu tiên là **không chứng minh được**.
Việc nào do người làm, việc nào do AI làm, ai duyệt, dựa trên bằng chứng nào, và nếu sai thì lùi về đâu.
Số hành động tự động tăng nhanh hơn số người kiểm, nên kiểm toán, ngân hàng, y tế sẽ sớm đòi dấu vết giải trình cho AI."

"Nỗi đau tiếp theo là **không dám đổi quy trình**.
Khi AI hoặc người đề xuất đổi quy trình liên tục, mỗi lần đổi là một rủi ro không ai đo được: hồ sơ đang mở sẽ ra sao, dữ liệu cũ có mất không."

"Và nỗi đau lớn nhất là **ốc đảo**.
Tri thức và công việc bị nhốt trong từng bộ phận, từng tổ chức.
Muốn các Agent làm việc với nhau thì thường phải gom dữ liệu về một chỗ, và việc gom đó chính là rủi ro: dữ liệu rời khỏi tầm tay, và với dữ liệu cá nhân thì còn vướng luật."

Câu dẫn: "Ba nỗi đau này chung một gốc, và chúng tôi tin gốc đó gỡ được."

Lưu ý: ba nỗi đau là giả thuyết, đội chưa phỏng vấn khách hàng; nếu hội đồng hỏi, nói thẳng như vậy.

## Slide 4. Thiếu một lớp: giữ lan can và nối các nơi lại

Mục tiêu: nêu luận điểm trung tâm, thứ gỡ cả ba nỗi đau.

Nói:
"Tổ chức không thiếu AI thông minh.
Họ thiếu một lớp để AI làm việc mà vẫn kiểm soát được.
Lớp đó có bốn thứ."

"Thứ nhất là quy trình viết ra được: ai làm được bước nào, bước nào cần người duyệt.
Quy trình nằm trong đầu nhân viên thì không giao cho AI được, và cũng không dạy cho AI được.
Không viết ra được thì không giao được."

"Mọi hành động có dấu vết không sửa lén được, và mọi thay đổi có kiểm soát: biết rủi ro trước khi áp dụng.
Phần mềm đã đi từ 'nằm trong đầu lập trình viên' đến git, duyệt thay đổi và kiểm tự động.
Quy trình của tổ chức sẽ đi cùng con đường đó."

"Và dữ liệu ở yên nguồn: các bên làm việc với nhau mà không gom dữ liệu về một chỗ."

"Chúng tôi gọi lớp đó là DX-OS.
Phần chúng tôi đã làm xong rất nhỏ, và tôi sẽ nói thẳng nó nhỏ đến đâu.
Nhưng nó đủ để chứng minh cả hướng đi là làm được."

Câu dẫn: "Xin bắt đầu từ phần nhỏ đó, phần đã làm."

Nếu bị hỏi khác gì công cụ duyệt kéo thả hay nền tảng low-code: chúng nối công cụ và chạy luồng, thường gắn với một nhà cung cấp hoặc tính phí theo người dùng; DX-OS nhắm tới lớp giữ quy trình có trách nhiệm: ép thực thi quy tắc, lịch sử chống sửa, đổi quy trình có kế hoạch rủi ro, chạy trên máy của người dùng.
Đội chưa so sánh chi tiết từng sản phẩm cụ thể.

## Slide 5. Phần đã làm: lõi giữ lan can

Mục tiêu: nói phần đã làm gỡ được hai trong ba nỗi đau, gỡ bằng cách nào và người dùng được gì; dẫn thẳng vào demo.

Nói:
"Phần chúng tôi đã làm là một lõi giữ lan can, và nó gỡ được hai nỗi đau: không chứng minh được, và không dám đổi quy trình.
Với nỗi đau không chứng minh được, lõi ép quy trình thực thi: trạng thái chỉ đổi qua quy trình, người tạo không tự duyệt, và lịch sử không sửa lén được.
Lợi ích nhận lại là giao việc cho AI mà biết ai làm gì, lúc nào, vì sao."

"Với nỗi đau không dám đổi quy trình, lõi báo mức rủi ro trước khi áp dụng.
Lợi ích nhận lại là đổi khi hệ thống đang chạy, và biết trước hồ sơ nào bị ảnh hưởng."

"Nỗi đau ốc đảo thì phần này chưa gỡ.
Nó cần phần xây tiếp, và tôi sẽ quay lại sau khi các bạn thấy lõi chạy."

Câu dẫn: "Xin cho xem nó chạy, mất ít thời gian thôi."

## Slide 6. Demo: một phiếu trả hàng đi hết quy trình

Mục tiêu: cho thấy lõi giữ lan can chạy thật, và gắn vào được phần mềm đang chạy.
Phần đang có; giữ ngắn.

Nói trước khi làm: "Đây là một cửa hàng điện máy có ứng dụng bán hàng riêng.
Mã của ứng dụng không biết DX-OS là gì.
Chúng tôi cho quyết định trả hàng, tức khoản tiền có thể ra khỏi cửa hàng, đi qua DX-OS."

**Cửa sổ ứng dụng (`nhanvien`, `http://localhost:3000`):**

1. Mở đơn bán của sản phẩm `TV-55`; điền Đổi trả, chọn "Trả hàng", nêu lý do, gửi.
2. Phiếu hiện "Chờ duyệt" kèm liên kết "Mở trên DX-OS".

**Cửa sổ `manager` ở DX-OS (`http://localhost:9080`):**

3. Mở liên kết hoặc Hộp việc, mở phiếu, bấm **Duyệt**.
4. Trang chi tiết hiện lịch sử đủ ai làm gì và lúc nào.

**Quay lại cửa sổ ứng dụng:** tải lại trang, phiếu thành "Đã duyệt" mà không ai bấm gì ở ứng dụng.

Nói khi xong:
"Các bạn vừa thấy ứng dụng của cửa hàng không có một dòng mã vòng duyệt hay lịch sử.
Phần tích hợp là một trăm lẻ chín dòng, và họ không thay phần mềm đang chạy.
Và từng bước đều có tên người làm cùng thời điểm, nên khi cần chứng minh thì bằng chứng đã có sẵn.
Nếu người duyệt ở bước đó là một Agent, nó cũng chỉ làm được đúng việc mà vai của nó cho phép."

Câu dẫn: "Nhưng một hệ thống đáng tin không phải là hệ thống chưa ai thử phá. Chúng tôi tự thử phá."

Nói thẳng nếu bị hỏi về số tiền: mẫu "Đổi trả hàng" ghi quyết định đổi hoặc trả hàng, chưa có trường số tiền hoàn; thêm trường đó là một thay đổi mức `SAFE`.
Sự cố: nếu trạng thái ở ứng dụng không cập nhật, kiểm `DXOS_BASE_URL` và `extra_hosts`; khi bật webhook thì mở tab Hàng đợi sự kiện ở `/console` để xem thông điệp bị dừng, kiểm địa chỉ trong `deploy/webhooks/targets.yml`, rồi bấm Thử lại.
Nếu sản phẩm báo chưa có ở DX-OS, nhờ `manager` thêm vào mục Sản phẩm.

## Slide 7. Demo: thử lách, thử sửa, thử đổi

Mục tiêu: cho thấy lan can giữ được khi bị thử phá, và đổi quy trình có báo trước hậu quả.
Phần đang có; giữ ngắn, bỏ phép thử cuối nếu thiếu thời gian.

Chạy ở terminal trong thư mục `appliance-store`, sau khi đã có phiếu số 1 ở Slide 6.
Lệnh đầy đủ ở README ví dụ, mục "Vì sao không tự viết vòng duyệt".

**Phép thử lách:** dùng chính tài khoản máy trong `.env` của ứng dụng gọi API duyệt phiếu số 1.
Kết quả: `HTTP 403` kèm "Only STORE_STAFF can do this", trạng thái phiếu không đổi.
Nói: "Ứng dụng này thử tự duyệt phiếu của chính nó, và bị chặn.
Dù ứng dụng lỗi hay bị chiếm quyền, nó vẫn chỉ làm được việc của vai nó.
Kẻ giả giọng sếp cũng vậy: không tự duyệt được khoản chi."

**Phép thử sửa:** sửa một dòng lịch sử trong cơ sở dữ liệu rồi chạy `dxos history verify` (trong `~/.dxos/deploy`).
Kết quả: lần đầu `"intact": true`; sau khi sửa `"intact": false`, `firstBreak` nêu dòng và "its content was changed"; sau khi trả giá trị gốc thì `true`.
Nói: "Bằng chứng không phải lời của ai.
Nó là một chuỗi mà ai sửa thì lộ ra đúng dòng bị sửa."
Nói thẳng: người sửa được cả cơ sở dữ liệu lẫn kho tệp vẫn có thể tính lại cả chuỗi; cách chặn bằng bên nhận giữ hash nằm ở [`examples/history-witness`](../examples/history-witness/README.md).

**Phép thử đổi:** ở Console, tab "Soạn và áp dụng" (hoặc `dxos plan`, `dxos apply`) với mô hình `warranty`:
- Thêm một trường (ví dụ `branch: {type: text, label: Chi nhánh}`): kế hoạch báo `SAFE`, áp dụng, không build lại.
- Bỏ trường đó: kế hoạch báo `LOSS`; `dxos apply` từ chối, chỉ làm khi gõ rõ `--accept LOSS`.
- Đổi hạn xử lý (`deadline: 2m` thành `8h`) khi còn phiếu bảo hành chưa đóng: bị từ chối với "Cannot change CHANGE_DEADLINE for ticket while 1 records are still open".

Nói: "Đổi quy trình khi đang có hồ sơ mở là việc ai cũng sợ.
Ở đây hệ thống báo trước hậu quả, và từ chối khi hậu quả quá lớn."

Câu dẫn: "Đó là những gì chạy được. Xin cho số liệu để các bạn không phải tin lời tôi."

Lưu ý: lệnh sửa lịch sử bằng SQL làm đổi dữ liệu thật; nhớ chạy lệnh trả giá trị gốc ở cuối.
Sự cố: nếu kế hoạch báo lỗi ở một dòng, đọc lỗi cho hội đồng (lỗi chỉ đúng dòng và cột là một phần của điểm nhấn), sửa rồi bấm lại; không áp dụng khi chưa rõ kế hoạch.

## Slide 8. Phần đã chạy được, đo được

Mục tiêu: chốt phần đang có bằng số liệu kiểm được; không quá một nhịp nói.

Nói:
"Dựng toàn bộ hệ thống từ một tệp mô hình mất bảy mươi mốt giây; đổi một trường mất không phẩy bảy giây.
Một luồng ticket, viết tay là 347 dòng Java, dùng lõi là 28 dòng YAML, giảm 91,93%; đây là đếm theo số dòng, không phải giờ công.
Mười một bản phát hành từ `v1.0.0` đến `v2.1.1`, mỗi bản có tệp kiểm `.sha256` và SBOM, và tám mục kiểm chạy tự động.
Ai muốn kiểm thì kiểm ở kho mã; chúng tôi không yêu cầu tin lời."

"Điều quan trọng với phần sau: đây là nền.
Sự kiện có chữ ký, chuỗi bằng chứng, client máy với vai hẹp, kế hoạch rủi ro đã chạy, và là thứ các hướng tiếp theo đứng lên."

Câu dẫn: "Trước khi sang phần tầm nhìn, một slide để đáp ứng đúng yêu cầu của đề."

## Slide 9. Đáp ứng đề: bốn dịch vụ bắt buộc

Mục tiêu: đáp ứng tiêu chí, nói một nhịp rồi đi tiếp.

Nói:
"Đề yêu cầu bốn dịch vụ: định danh, cổng API, dữ liệu, luồng công việc.
Chúng tôi dùng đúng phần mềm nguồn mở nguyên bản: Keycloak, APISIX, PostgreSQL với SeaweedFS, Flowable.
Image chính thức, phiên bản ghim, không sửa mã thượng nguồn; mã của đội theo Apache-2.0.
Chúng tôi không viết lại những thứ đã có; phần của đội là biến một tệp mô hình thành hệ thống chạy được và đổi tệp đó an toàn."

Câu dẫn: "Đó là hôm nay. Phần còn lại của bài là nó mở ra cái gì."

Nếu bị hỏi vì sao không lấy Supabase, Strapi hay Directus làm nền: lý do ở [trang thành phần](https://haui-implsolution.github.io/DX-OS/docs/dependencies).
Kiến trúc đầy đủ ở [`ARCHITECTURE.md`](../ARCHITECTURE.md); chỉ mở khi hội đồng hỏi.

## Slide 10. Từ lõi này đi tiếp

Mục tiêu: sau demo, cho người nghe bản đồ các hướng, mỗi hướng gỡ nỗi đau nào và lợi ích gì.
Nhãn *Hướng phát triển*.

Nói:
"Lõi giữ lan can đã gỡ hai nỗi đau mà các bạn vừa thấy: không chứng minh được và không dám đổi quy trình.
Còn lại ốc đảo, và một nỗi đau nữa nằm sẵn trong việc dùng lại: mỗi nơi tự dựng lại cùng một quy trình.
Chúng tôi chia phần xây tiếp thành hai hướng.
Kho kỹ năng gỡ việc dựng lại; mạng cam kết gỡ ốc đảo.
Cả hai đều là kế hoạch, và tôi sẽ nói từng hướng làm gì và người dùng nhận được gì."

Câu dẫn: "Bắt đầu với kho kỹ năng."

## Slide 11. Kho kỹ năng

Mục tiêu: nói kho kỹ năng là gì, giải quyết gì, người dùng được gì.
Nhãn *Hướng phát triển*; nói rõ "đây là kế hoạch".

Nói:
"Hôm nay mỗi tổ chức tự viết lại quy trình duyệt hoàn tiền, duyệt chi, cấp quyền truy cập, và tự dò từng quy định đổi để xem quy trình của mình còn đúng không.
Việc đó tốn công, và hay sai ở đúng chỗ quy định vừa đổi."

"Giải pháp là một kho kỹ năng.
Một kỹ năng là một quy trình nghiệp vụ đóng gói, do chính người trong nghề viết bằng biểu mẫu: kế toán trưởng viết quy trình duyệt chi, không cần lập trình.
Kỹ năng được kiểm tự động trước khi đăng lên kho công khai.
Khác một lời hướng dẫn thông thường, Agent có thể bỏ qua lời hướng dẫn, nhưng lõi ép kỹ năng chạy đúng, nên Agent dùng nó thì không lách được."

"Lợi ích: lấy về chạy tại máy của mình, không dựng lại từ đầu.
Và khi quy định đổi, tác giả phát bản mới, tổ chức chạy `plan` là thấy ngay hồ sơ nào đang mở bị ảnh hưởng, rồi áp dụng có kiểm soát.
Việc theo kịp quy định, hôm nay làm bằng tay, trở thành một thao tác."

"Kho này mạnh lên nhờ cộng đồng: người trong nghề viết, mỗi kỹ năng thêm vào làm lõi hữu ích hơn cho người dùng sau."

Câu dẫn: "Kho kỹ năng gỡ việc lặp lại. Còn ốc đảo, nỗi đau lớn nhất, cần mạng cam kết."

Đã có và chưa có:
- Đã có: tệp mô hình chạy được, mười mẫu, kế hoạch nêu hồ sơ đang xử lý, GitOps cho nghiệp vụ, đóng góp mẫu bằng pull request, trình soạn có chế độ biểu mẫu.
- Chưa có: định dạng gói chuẩn, kho công khai có đánh dấu "đã kiểm", phiên bản kỹ năng và cập nhật, hướng dẫn cho Agent.

## Slide 12. Mạng cam kết

Mục tiêu: nói mạng cam kết là gì, giải quyết ốc đảo thế nào, người dùng được gì; đây là phần quan trọng nhất của tầm nhìn.
Nhãn *Hướng phát triển*; nói rõ "phần lớn chưa có".

Nói:
"Nỗi đau là ốc đảo.
Agent của kế toán không biết gì về Agent của kho, và Agent của tổ chức này không làm việc được với tổ chức kia.
Cách quen thuộc là gom dữ liệu về một chỗ, và đó chính là thứ rủi ro nhất."

"Ý tưởng chúng tôi mượn là của OKDB, một kiến trúc cho Agent: mỗi Agent có kho tri thức riêng, và một lớp liên kết cho Agent biết đi hỏi đúng nơi thay vì gom dữ liệu.
Chúng tôi giữ nguyên nguyên tắc đó, rồi thêm thứ mà việc chỉ truyền thông tin còn thiếu: hành động và bằng chứng."

"Giải pháp: mỗi đơn vị là một bộ não vận hành.
Đó là một bản cài DX-OS giữ dữ liệu, quy trình, lịch sử và quyền của đơn vị đó; dữ liệu không rời chủ của nó.
Mỗi đơn vị công bố mình làm được việc gì.
Khi Agent của bên này cần việc từ bên kia, nó không đọc dữ liệu của bên kia.
Nó mở một yêu cầu theo kỹ năng chung hai bên cùng chạy.
Bên kia xử lý theo quy trình của họ, người của họ duyệt, kết quả quay về là một sự kiện có chữ ký, và cả hai bên cùng giữ một chuỗi bằng chứng chống sửa."

"Lợi ích: việc đi xuyên bộ phận và xuyên tổ chức, còn dữ liệu ở yên nguồn.
Và hết cãi nhau 'tôi gửi rồi, tôi chưa nhận', mà không cần một bên thứ ba.
Không ai phải tin Agent của bên kia, chỉ cần tin hợp đồng quy trình mà cả hai cùng chạy.
Với luật dữ liệu cá nhân mới, đó còn là cách đi hợp pháp một cách tự nhiên."

Câu dẫn: "Nền này còn mở ra ba khả năng khác."

Đã có và chưa có:
- Đã có phần nhỏ nhất: ứng dụng bán hàng ngoài DX-OS gửi yêu cầu đổi trả, người duyệt xử lý ở DX-OS, trạng thái quay về bằng sự kiện ký (chính là demo ở Slide 6).
  Nền đã có: sự kiện có chữ ký HMAC với `eventId` chống trùng, chuỗi nối băm, `Idempotency-Key`, client máy với vai hẹp và OIDC, API riêng cho mỗi mô hình, đọc bù sự kiện bằng `GET /api/v1/events`.
- Chưa có: liên kết danh tính giữa các bản cài, danh bạ năng lực, quyền theo từng yêu cầu, thương lượng phiên bản kỹ năng giữa hai bên.

Nếu bị hỏi:
- "Bên kia có làm hại mình không": yêu cầu từ bên ngoài đi qua quy trình và quyền của bên nhận, qua client máy với vai hẹp; xác thực danh tính giữa các bản cài chưa làm và phải xây trước khi nói mạng này an toàn.
- "Sao các bên chịu dùng chung": làm việc theo một hợp đồng có chữ ký rẻ hơn và ít cãi hơn email.
- "Mạng cần đủ nhiều bên mới có giá trị": đúng; cách phá thế khởi đầu là một bên có nhiều đối tác kéo các bên còn lại vào, và trước hết nó hữu ích bên trong một tổ chức, giữa các bộ phận.

## Slide 13. Ba khả năng chạy trên cùng nền

Mục tiêu: cho thấy nền mở ra những khả năng khác; mỗi khả năng đi hết chuỗi nỗi đau, giải pháp, lợi ích.
Nhãn *Hướng phát triển*.

Nói:
"Khả năng đầu là cầu nối nội bộ.
Các phòng ban hôm nay phải xin quyền đọc dữ liệu của nhau, nên hoặc chậm, hoặc quyền bị cấp quá rộng.
Với mạng cam kết, phòng này hỏi phòng kia qua một yêu cầu có kiểm soát, như giữa hai tổ chức; không ai cần quyền đọc dữ liệu của bên kia."

"Khả năng tiếp theo là Agent như một vai trong mô hình.
Hôm nay khó biết việc nào do Agent làm.
Khi Agent có vai với quyền hẹp, mọi hành động mang nhãn 'của Agent' và mỗi quyết định kèm bằng chứng, thì giao việc cho Agent mà vẫn truy được từng bước."

"Khả năng cuối là vòng tự cải tiến có kiểm soát.
Quy trình thường chậm dần mà không ai sửa, vì không ai thấy chỗ nghẽn.
AI đọc thống kê thời gian xử lý, chỉ ra chỗ nghẽn và đề xuất sửa kỹ năng; kế hoạch báo rủi ro, người duyệt, rồi đo lại.
Quy trình tốt lên theo thời gian mà không ai bị bất ngờ, và con người vẫn là người quyết định."

Câu dẫn: "Mọi thứ vừa kể đều dựa vào một lựa chọn: nó phải là nguồn mở."

Nói thẳng: Agent là một vai và vòng tự cải tiến là kế hoạch, chưa chạy; thống kê thời gian xử lý và tỷ lệ đúng hạn đã chạy được và là dữ liệu đầu vào của vòng đó.

## Slide 14. Vì sao phải là nguồn mở

Mục tiêu: nỗi đau, giải pháp, lợi ích của lựa chọn nguồn mở; khớp tiêu chí của đề.
Nhãn *Hướng phát triển*.

Nói:
"Có ba lý do khiến lớp này không thể là sản phẩm đóng.
Tổ chức không thể giao quy trình và dữ liệu cho một nhà cung cấp kín, vì nếu nhà cung cấp đổi giá hay đóng cửa thì họ mất cả hai.
Luật Bảo vệ dữ liệu cá nhân có hiệu lực từ ngày 1 tháng 1 năm 2026: chuyển dữ liệu cá nhân ra nước ngoài phải lập hồ sơ đánh giá tác động, và cho một mô hình ở nước ngoài đọc hồ sơ khách hàng có thể là một lần chuyển như vậy.
Và những bên cạnh tranh nhau không chịu dùng chung lớp quy trình của một đối thủ."

"Giải pháp là nguồn mở và chạy tại chỗ.
Mã theo Apache-2.0, bản cài chạy trên máy của đơn vị, trợ lý AI chạy trên CPU tại máy trong mạng nội bộ, quy trình là một tệp mang đi được."

"Lợi ích: dữ liệu ở lại, không thành con tin, và một lớp trung lập mà mọi bên đều kiểm được mã.
Với mạng cam kết, niềm tin là điều kiện; nguồn mở tự chủ là cách để các bên chịu dùng chung."

"Một dự án nguồn mở sống nhờ cộng đồng: kỹ năng và mẫu đóng góp qua pull request, người trong nghề viết.
Hỗ trợ và vận hành là dịch vụ; lõi vẫn mở."

Câu dẫn: "Vậy hôm nay có gì, và còn thiếu gì?"

Độ chắc:
- Chỉ nói điều luật nêu (Luật số 91/2025/QH15, Nghị định 356/2025/NĐ-CP; xem [Vận hành](./OPERATIONS.md)).
  Nghĩa vụ cụ thể của từng đơn vị cần người am hiểu pháp lý xác nhận.
- Nếu bị hỏi "nguồn mở thì kiếm tiền thế nào": từ vận hành và hỗ trợ, từ cộng đồng đóng góp kỹ năng; lõi vẫn mở.
  Không nói số tiền hay quy mô.

## Slide 15. Hôm nay chạy được, và sẽ xây

Mục tiêu: để người chấm mã không nhầm tầm nhìn với sản phẩm; nói thẳng phần chưa có.

Nói:
"Cột trái là thứ chạy được hôm nay, kiểm được ở kho mã.
Cột phải là kế hoạch.
Chúng tôi muốn nói rõ ranh giới này, để không ai nhầm tầm nhìn với sản phẩm."

Nói thẳng phần chưa có, theo [Việc tồn đọng](./dynamic-core/BACKLOG.md):
- Chưa có khách hàng thật; bước đầu của lộ trình là thử với một đơn vị thật để biết nỗi đau nào là thật.
- Phần AI là trợ lý đề xuất giá trị một trường bằng bộ phân loại tiếng Việt do đội tự huấn luyện, chạy trên CPU; người dùng xác nhận trước khi lưu; không có hỏi đáp trên tri thức nội bộ và tác tử nghe sự kiện.
- Hồ dữ liệu là kho Parquet trong SeaweedFS; `dxos archive query` đọc một lần chạy bằng DuckDB mà không cần cấp quyền cơ sở dữ liệu.
- Không có bản sao số: số đo của thiết bị vào lõi thành hồ sơ sự cố, lõi không giữ trạng thái thời gian thực của thiết bị.
- Một bản cài là Compose một máy; chưa chạy nhiều bản sao của lõi; chưa có chữ ký số, đa thuê giữa các tổ chức, tìm kiếm toàn văn.

Ba điều không nói: có khách hàng, một con số về số giờ công tiết kiệm, và rằng Agent tự soạn mô hình hay liên thông nhiều đơn vị đã chạy.

Câu dẫn: "Và đây là những việc cụ thể chúng tôi cần."

## Slide 16. Lời kêu gọi

Mục tiêu: xin những thứ cụ thể và nhỏ, rồi kết bằng câu để nhớ.

Nói:
"Chúng tôi cần bốn nhóm người.
Những đơn vị có quy trình cần giữ lan can, chạy thử trên một quy trình thật, ví dụ duyệt hoàn tiền hay duyệt chi, và cho chúng tôi biết nỗi đau nào là thật.
Những công ty phần mềm gắn DX-OS vào ứng dụng đang giao cho khách, thay vì tự viết vòng duyệt, như cửa hàng điện máy mà các bạn vừa thấy.
Những người trong nghề, kế toán, vận hành, viết kỹ năng bằng biểu mẫu.
Và những người đóng góp mã và mẫu qua pull request."

"Chúng tôi không bán một ứng dụng duyệt.
Chúng tôi xây lớp quy trình có trách nhiệm cho thời đại AI: từ một lõi mở chạy được hôm nay, tới một kho kỹ năng mà ai cũng dùng được, và một mạng cam kết nơi các tổ chức và Agent của họ làm việc với nhau mà chỉ cần tin hợp đồng.
Xa hơn nữa là một giao thức quy trình mở, như HTTP với web."

"Đổi nghiệp vụ là đổi tệp, không đổi mã.
Mã nguồn, tài liệu và bản dùng thử ở địa chỉ trên màn hình.
Xin cảm ơn hội đồng."

Chỉ nói "giao thức quy trình mở" ở đây, không dùng làm tên sản phẩm.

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
