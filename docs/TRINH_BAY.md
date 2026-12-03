# Đặc tả slide bài trình bày chung kết

Tệp này mô tả từng slide của bài trình bày chung kết 15 phút để dựng thành bộ slide: vai trò, bối cảnh, chữ hiện trên slide, hướng thiết kế gợi ý và nguồn.
Lời nói của từng slide nằm ngoài tệp này; slide chỉ giữ thứ người nghe cần nhìn.
Thao tác của hai phần trình diễn, chuẩn bị máy và xử lý sự cố ở [`DEMO.md`](./DEMO.md).

## Mạch bài

Bài đi theo chuỗi nỗi đau, giải pháp, lợi ích người dùng nhận được.
Phần đang có chiếm khoảng ba mươi phần trăm; phần nỗi đau và hướng phát triển chiếm phần còn lại.

| Slide | Nội dung | Phần | Làm trực tiếp |
|---|---|---|---|
| 1 | Bìa | Mở | Không |
| 2 | AI đã làm việc thay người, và tổ chức chịu hậu quả | Nỗi đau | Không |
| 3 | Agent sắp có mặt ở mọi bộ phận, và ba nỗi đau đi theo | Nỗi đau | Không |
| 4 | Thiếu một lớp: giữ lan can và nối các nơi lại | Luận điểm | Không |
| 5 | Phần đã làm: lõi giữ lan can | Đang có | Không |
| 6 | Trình diễn: một phiếu trả hàng đi hết quy trình | Đang có | Có |
| 7 | Trình diễn: thử lách, thử sửa, thử đổi | Đang có | Có |
| 8 | Phần đã chạy được, đo được | Đang có | Không |
| 9 | Đáp ứng đề: bốn dịch vụ bắt buộc | Đang có | Không |
| 10 | Từ lõi này đi tiếp | Hướng phát triển | Không |
| 11 | Kho kỹ năng | Hướng phát triển | Không |
| 12 | Mạng cam kết | Hướng phát triển | Không |
| 13 | Ba khả năng chạy trên cùng nền | Hướng phát triển | Không |
| 14 | Vì sao phải là nguồn mở | Hướng phát triển | Không |
| 15 | Hôm nay chạy được, và sẽ xây | Chốt | Không |
| 16 | Lời kêu gọi | Chốt | Không |
| 17 | Dự phòng: bốn nguyên lý của đề | Hỏi đáp | Chỉ khi được hỏi |

## Gợi ý chung

Mọi mục "Hướng thiết kế gợi ý" và "Thứ tự hiện gợi ý" chỉ là gợi ý; người dựng slide được tự chọn bố cục, hình và hiệu ứng, miễn giữ đúng nội dung và các điểm cần giữ ở cuối tệp.

**Gợi ý**
- Khổ 16:9, một slide một ý, một con số hoặc một hình; chữ đủ lớn để đọc từ cuối phòng.
- Giữ một bảng màu và một phông cho cả bộ; màu của logo (`#3451d1`, `#c9d3ff`) là điểm xuất phát hợp lý.
- Dùng ít chữ trên slide: lời nói đã có ở tệp khác, slide chỉ giữ thứ người nghe cần nhìn.
- Không dùng logo, ảnh khuôn mặt hay hình của người và tổ chức có thật.

**Điểm cần giữ, cách thể hiện tùy chọn**
- Phần chạy được và phần kế hoạch phải nhìn ra khác nhau ngay (ví dụ nét liền và nét đứt, đậm và nhạt, có nhãn), ở mọi sơ đồ của Slide 10 đến 15.
- Slide 10 đến 14 mang nhãn *Hướng phát triển*.
- Mỗi khái niệm một tên trên mọi slide (bên dưới).
- Màu cảnh báo chỉ dành cho `LOSS`, bị chặn và bị từ chối, nếu dùng màu cảnh báo.

**Từ vựng thống nhất**
- **Lan can:** lớp quy tắc, dấu vết và kế hoạch rủi ro giữ cho AI và người làm đúng việc.
- **Kỹ năng:** một quy trình nghiệp vụ đóng gói, chạy được và không lách được; kho chung gọi là "kho kỹ năng".
- **Mạng cam kết:** các đơn vị làm việc với nhau qua yêu cầu có chữ ký và bằng chứng cả hai bên giữ.
- **Bộ não vận hành:** một bản cài DX-OS của một đơn vị.
- **Agent** viết hoa chữ đầu, nghĩa là AI tự thực hiện việc.
- Ba nỗi đau luôn gọi bằng tên: **không chứng minh được**, **không dám đổi quy trình**, **ốc đảo**; không gọi bằng số.

---

## Slide 1. Bìa

- **Vai trò:** đặt câu hỏi của cả bài.
- **Bối cảnh:** Người nghe chưa biết gì về đội; hội đồng đã xem nhiều bài. Cần một câu hỏi để nhớ, không cần giới thiệu sản phẩm.
- **Nội dung:**
  - `DX-OS`
  - "Lớp giữ lan can cho AI làm việc trong tổ chức."
  - "Nguồn mở, chạy tại máy của bạn."
  - "OLP Phần mềm nguồn mở 2026, khối thi DX-OS."
  - "Đội HaUI-ImplSolution, Trường Công nghệ Thông tin và Truyền thông, Đại học Công nghiệp Hà Nội."
- **Hướng thiết kế gợi ý:** Một hình ảnh hoặc một câu lớn là đủ; bước hai có thể thu cả bìa lại để câu hỏi chiếm toàn slide. Logo lớn, tên đội và cuộc thi ở chân slide.
- **Thứ tự hiện gợi ý:** 1) hiện bìa; 2) khi nêu câu hỏi, phần bìa mờ đi và cả slide chỉ còn một câu cỡ lớn, nền nhạt: "AI sắp làm việc trong tổ chức của bạn. Ai giữ lan can?"
- **Khớp lời nói:** câu hỏi ở bước 2 là đoạn mở bài phải thuộc nguyên văn.

## Slide 2. AI đã làm việc thay người, và tổ chức chịu hậu quả

- **Vai trò:** chứng minh nỗi đau có thật bằng hai vụ ngoài đời.
- **Bối cảnh:** Đứng ngay sau câu hỏi mở. Cần cho thấy nỗi đau có thật và đã xảy ra, không phải tưởng tượng.
- **Nội dung:**
  - Thẻ trái, "Arup, Hồng Kông, 2024": số lớn "≈ 25 triệu đô"; dòng nhỏ "Họp video mà mọi người trong đó đều là deepfake; nhân viên chuyển tiền qua nhiều giao dịch".
  - Thẻ phải, "Air Canada, 2024": câu lớn "Chatbot hứa hoàn tiền trái chính sách của hãng"; dòng nhỏ "Tòa buộc hãng bồi thường".
  - Dải dưới: "**Thấy mặt, nghe giọng, đọc câu trả lời: không còn là bằng chứng.**"
- **Hướng thiết kế gợi ý:** Hai vụ có thể là hai thẻ, hai dòng thời gian hoặc hai trích dẫn; con số lớn là thứ người nghe nhớ. Câu kết ở dải riêng để tách khỏi hai vụ.
- **Thứ tự hiện gợi ý:** 1) thẻ trái; 2) thẻ phải; 3) dải dưới.
- **Chân slide:** "Nguồn: Fortune, CFO Dive (Arup); ABA, CBC (Air Canada)."
- **Khớp lời nói:** con số 25 triệu đô là khoảng, như lời nói; không thêm chi tiết khác ngoài những gì đã nói.

## Slide 3. Agent sắp có mặt ở mọi bộ phận, và ba nỗi đau đi theo

- **Vai trò:** gọi tên ba nỗi đau, và mở phần tầm nhìn bằng nỗi đau ốc đảo.
- **Bối cảnh:** Sau hai vụ: chuyển từ "đã xảy ra" sang "sắp xảy ra ở mọi nơi". Ba tên nỗi đau ở đây được dùng lại suốt bài.
- **Nội dung:**
  - Dải trên: "Hôm nay: một chatbot" → "Ngày mai: mỗi bộ phận một Agent" kèm ba biểu tượng nhãn "Kế toán", "Kho", "Chăm sóc khách hàng".
  - Thẻ 1, tên **Không chứng minh được, không lùi được**: "Việc nào do người làm, việc nào do AI, ai duyệt, dựa trên gì."
  - Thẻ 2, tên **Không dám đổi quy trình**: "Mỗi lần đổi là một rủi ro không ai đo được cho hồ sơ đang mở."
  - Thẻ 3, tên **Mỗi Agent một ốc đảo**: "Tri thức và việc bị nhốt trong từng bộ phận; gom hết về một chỗ thì dữ liệu rời khỏi tầm tay."
- **Hướng thiết kế gợi ý:** Nên có một hình chuyển từ một chatbot sang nhiều Agent ở nhiều bộ phận; ba nỗi đau mỗi cái một biểu tượng dễ nhớ (dấu hỏi trên lịch sử, ổ khóa đang đổi, các hòn đảo). Ốc đảo đáng nhấn hơn vì nó dẫn vào phần tầm nhìn.
- **Thứ tự hiện gợi ý:** 1) dải trên; 2) thẻ 1; 3) thẻ 2; 4) thẻ 3.
- **Khớp lời nói:** ba tên in đậm phải trùng với ba cụm giữ nguyên trong lời nói.

## Slide 4. Thiếu một lớp: giữ lan can và nối các nơi lại

- **Vai trò:** nêu luận điểm trung tâm, thứ gỡ cả ba nỗi đau.
- **Bối cảnh:** Sau ba nỗi đau. Đây là luận điểm của cả bài; mọi slide sau là bằng chứng hoặc hướng đi của nó.
- **Nội dung:**
  - Câu luận điểm: "**Tổ chức không thiếu AI thông minh. Họ thiếu một lớp để AI làm việc mà vẫn kiểm soát được.**"
  - Bốn ô, mỗi ô một tên đậm và một dòng:
    - **Quy trình viết ra được:** ai làm được bước nào, bước nào cần người duyệt.
    - **Mọi hành động có dấu vết:** không sửa lén được.
    - **Mọi thay đổi có kiểm soát:** biết rủi ro trước khi áp dụng.
    - **Dữ liệu ở yên nguồn:** các bên làm việc với nhau mà không gom dữ liệu.
  - Dải chốt: "**DX-OS là lớp đó.** Hôm nay là một lõi nhỏ chạy được; đích đến lớn hơn nhiều."
- **Hướng thiết kế gợi ý:** Câu luận điểm nên chiếm vị trí nổi nhất. Bốn ý có thể là bốn lớp xếp chồng, bốn ô hoặc một sơ đồ lớp; cân nhắc ví dụ so sánh với phần mềm (git, duyệt thay đổi, kiểm tự động) ở dòng phụ.
- **Thứ tự hiện gợi ý:** 1) câu luận điểm; 2) đến 5) từng ô; 6) dải chốt.
- **Khớp lời nói:** câu luận điểm là đoạn phải thuộc nguyên văn; thứ tự bốn ô trùng thứ tự "thứ nhất đến thứ tư".

## Slide 5. Phần đã làm: lõi giữ lan can

- **Vai trò:** nói phần đã làm gỡ hai trong ba nỗi đau, bằng cách nào, người dùng được gì; dẫn vào trình diễn.
- **Bối cảnh:** Mở phần đang có, chiếm khoảng ba mươi phần trăm bài. Phải dẫn thẳng vào trình diễn, không mô tả tính năng.
- **Nội dung:**

| Nỗi đau | Lõi làm gì | Lợi ích |
|---|---|---|
| Không chứng minh được, không lùi được | Quy trình ép thực thi, người tạo không tự duyệt, lịch sử không sửa lén được | Giao việc cho AI mà biết ai làm gì, lúc nào, vì sao |
| Không dám đổi quy trình | Kế hoạch báo mức rủi ro trước khi áp dụng | Đổi khi đang chạy, biết trước hồ sơ nào bị ảnh hưởng |

  - Dòng cuối, nhìn ra là phần chưa làm: "Nỗi đau ốc đảo cần phần xây tiếp, ở sau phần trình diễn."
- **Hướng thiết kế gợi ý:** Một bảng ngắn là đủ; cũng có thể vẽ thành hai mũi tên từ nỗi đau sang lợi ích. Phần ốc đảo nên được đánh dấu là chưa nói tới ở đây.
- **Thứ tự hiện gợi ý:** 1) hàng 1; 2) hàng 2; 3) dòng cuối.

## Slide 6. Trình diễn: một phiếu trả hàng đi hết quy trình

- **Vai trò:** cho thấy lõi giữ lan can chạy thật và gắn được vào phần mềm đang chạy.
- **Cách dùng:** hiện slide trong lúc giới thiệu cảnh và lúc tổng kết; trong lúc làm, chuyển sang các cửa sổ thật (thao tác ở [`DEMO.md`](./DEMO.md), Slide 6).
- **Bối cảnh:** Phần trình diễn thứ nhất; người nghe đang chờ xem, nên slide chỉ làm điểm tựa trước và sau khi làm.
- **Nội dung:**
  - Sơ đồ: "Ứng dụng bán hàng có sẵn" → "DX-OS giữ quy trình" → "Ứng dụng hiện *Đã duyệt*"; ở khối giữa có nhãn "Phiếu trả hàng".
  - Bảng:

| Bạn thấy | Lợi ích |
|---|---|
| Ứng dụng bán hàng có sẵn gửi phiếu trả hàng sang DX-OS | Gắn vào phần mềm đang chạy, không thay nó |
| Người duyệt xử lý ở hộp việc; ứng dụng tự hiện "Đã duyệt" | Quy trình duyệt do lõi giữ, ứng dụng không có mã duyệt |
| Lịch sử ghi đủ ai, lúc nào, vì sao | Chứng minh được từng bước |

- **Hướng thiết kế gợi ý:** Một sơ đồ ba khối ngang cho đường đi của phiếu, kèm bảng "bạn thấy gì, lợi ích gì". Có thể để ảnh chụp màn hình thật cho phần tổng kết.
- **Thứ tự hiện gợi ý:** 1) sơ đồ; 2) đến 4) từng hàng bảng khi tổng kết sau trình diễn.

## Slide 7. Trình diễn: thử lách, thử sửa, thử đổi

- **Vai trò:** cho thấy lan can giữ được khi bị thử phá, và đổi quy trình có báo trước hậu quả.
- **Cách dùng:** như Slide 6; thao tác ở [`DEMO.md`](./DEMO.md), Slide 7.
- **Bối cảnh:** Phần trình diễn thứ hai; nếu thiếu thời gian thì bỏ phép thử cuối.
- **Nội dung:**

| Thử | Kết quả | Lợi ích |
|---|---|---|
| Quản lý tự duyệt phiếu do chính mình lập | Không có nút Duyệt, máy chủ cũng từ chối | Không ai vừa lập vừa quyết |
| Sửa một dòng lịch sử trong cơ sở dữ liệu | `dxos history verify` chỉ ra đúng dòng | Bằng chứng không sửa lén được |
| Đổi quy trình khi đang có phiếu mở | `SAFE`, `LOSS`, hoặc từ chối | Biết hậu quả trước khi áp dụng |

- **Hướng thiết kế gợi ý:** Bảng ba phép thử là đủ; nên làm rõ khác biệt giữa "bị chặn" và "được phép" bằng màu hoặc biểu tượng.
- **Thứ tự hiện gợi ý:** hiện từng hàng sau khi phép thử tương ứng chạy xong; hàng 3 chỉ hiện khi phép thử cuối được làm.

## Slide 8. Phần đã chạy được, đo được

- **Vai trò:** chốt phần đang có bằng số liệu kiểm được; không quá một nhịp nói.
- **Bối cảnh:** Hết phần đang có. Chốt bằng số kiểm được để chuyển sang tầm nhìn mà không bị hỏi "đã có gì".
- **Nội dung:** mỗi ô có số rất lớn và một nhãn ngắn.

| Số | Nhãn |
|---|---|
| **71 giây** | Dựng hệ thống từ một tệp mô hình |
| **0,7 giây** | Đổi một trường |
| **347 → 28 dòng** | Một luồng ticket: Java viết tay so với YAML; giảm 91,93% |
| **109 dòng** | Gắn vào một ứng dụng có sẵn, không có mã quy trình, phân quyền hay lịch sử |
| **11 bản phát hành** | `v1.0.0` đến `v2.1.1`, mỗi bản có `.sha256` và SBOM |
| **8 mục kiểm** | Chạy tự động |

  - Chú thích: "Đếm theo số dòng, không phải giờ công; một luồng, không phải cả hệ thống."
  - Dòng chốt: "Đây là nền cho các hướng tiếp theo."
- **Hướng thiết kế gợi ý:** Số nên là thứ nhìn thấy đầu tiên; sáu số có thể thành lưới, một hàng ngang hoặc ba cặp. Cân nhắc nhấn riêng "347 → 28 dòng" vì có so sánh.
- **Thứ tự hiện gợi ý:** 1) hai ô đầu; 2) hai ô giữa; 3) hai ô cuối; 4) chú thích và dòng chốt.
- **Chân slide:** "Nguồn: `docs/TARGETS.md`, `examples/effort-benchmark`."
- **Khớp lời nói:** các số phải đúng bằng số trong lời nói và trong `TARGETS.md`; ô 91,93% kèm chú thích đếm dòng.

## Slide 9. Đáp ứng đề: bốn dịch vụ bắt buộc, đều là phần mềm nguồn mở nguyên bản

- **Vai trò:** đáp ứng tiêu chí của đề trong một nhịp rồi đi tiếp.
- **Bối cảnh:** Slide đáp ứng đề; người chấm theo tiêu chí cần thấy đủ bốn dịch vụ. Đi nhanh một nhịp.
- **Nội dung:**

| Dịch vụ của đề | Thành phần | Giấy phép |
|---|---|---|
| Định danh, SSO | Keycloak | Apache-2.0 |
| Cổng API | Apache APISIX | Apache-2.0 |
| Dữ liệu có cấu trúc | PostgreSQL | PostgreSQL |
| Dữ liệu phi cấu trúc | SeaweedFS, ClamAV | Apache-2.0, GPL-2.0 |
| Luồng công việc | Flowable nhúng | Apache-2.0 |

  - Chú thích: "Image chính thức, phiên bản ghim, không sửa mã thượng nguồn; mã của đội theo Apache-2.0."
- **Hướng thiết kế gợi ý:** Một bảng đơn giản; cũng có thể là sơ đồ kiến trúc thu gọn với bốn dịch vụ được tô sáng. Ảnh động kiến trúc `website/docs/images/video/architecture.gif` là lựa chọn nếu còn chỗ.
- **Thứ tự hiện gợi ý:** hiện cả bảng cùng lúc, rồi chú thích.

## Slide 10. Từ lõi này đi tiếp

- **Nhãn:** *Hướng phát triển*.
- **Vai trò:** cho người nghe bản đồ các hướng, mỗi hướng gỡ nỗi đau nào.
- **Bối cảnh:** Bắt đầu phần hướng phát triển, khoảng bảy mươi phần trăm còn lại. Cho người nghe bản đồ trước khi vào từng hướng.
- **Nội dung:**

| Chặng | Gỡ nỗi đau | Trạng thái |
|---|---|---|
| Lõi giữ lan can | Không chứng minh được; không dám đổi quy trình | Chạy được |
| Kho kỹ năng | Mỗi nơi tự dựng lại cùng một quy trình | Kế hoạch |
| Mạng cam kết | Mỗi Agent một ốc đảo | Kế hoạch |

- **Hướng thiết kế gợi ý:** Ba chặng nối nhau theo hướng đi tới; nên cho thấy chặng nào đã chạy, chặng nào là kế hoạch, và mỗi chặng gỡ nỗi đau nào.
- **Thứ tự hiện gợi ý:** 1) chặng 1; 2) chặng 2; 3) chặng 3.

## Slide 11. Kho kỹ năng: một quy trình đã kiểm, lấy về là dùng

- **Nhãn:** *Hướng phát triển*.
- **Vai trò:** nói kho kỹ năng là gì, giải quyết gì, người dùng được gì.
- **Bối cảnh:** Hướng thứ nhất, gỡ nỗi đau "mỗi nơi tự dựng lại cùng một quy trình".
- **Nội dung bảng:**

| | |
|---|---|
| **Nỗi đau** | Quy định đổi mà quy trình trong hệ thống chưa đổi theo; mỗi nơi tự viết lại cùng một quy trình, và người hiểu quy trình nhất không viết được nó vào hệ thống |
| **Giải pháp** | Quy trình đóng gói thành kỹ năng, người trong nghề viết bằng biểu mẫu, kiểm tự động, đăng lên kho công khai |
| **Lợi ích** | Lấy về dùng ngay; quy định đổi thì biết hồ sơ nào bị ảnh hưởng; Agent dùng thì không lách được |

- **Sơ đồ vòng đời** (bảy khối nối thành vòng, đọc từ trái sang phải rồi quay lại):
  1. Người trong nghề viết bằng biểu mẫu
  2. Kiểm tự động
  3. Kho công khai, có đánh dấu "đã kiểm"
  4. Tổ chức lấy về, chạy tại máy của mình
  5. Quy định đổi: tác giả phát bản mới
  6. `plan` báo hồ sơ đang mở nào bị ảnh hưởng
  7. Người duyệt, rồi áp dụng

  Khối 1, 4, 6, 7 đã có (trình soạn biểu mẫu, tệp mô hình và GitOps, kế hoạch rủi ro, duyệt và áp dụng); khối 2, 3, 5 chưa có (kiểm tự động theo gói chuẩn, kho công khai, phiên bản kỹ năng).
- **Hướng thiết kế gợi ý:** Phần quan trọng là vòng đời của một kỹ năng: viết, kiểm, đăng, lấy về, quy định đổi, cập nhật, duyệt. Vẽ thành vòng hoặc đường thẳng đều được; khối nào đã có, khối nào chưa nên nhìn ra ngay.
- **Thứ tự hiện gợi ý:** 1) hàng Nỗi đau; 2) hàng Giải pháp; 3) hàng Lợi ích; 4) sơ đồ vòng đời hiện cả vòng.
- **Khớp lời nói:** nỗi đau là ba ý "quy định đổi, mỗi nơi tự viết, người trong nghề không viết được"; kế toán trưởng là ví dụ người trong nghề.

## Slide 12. Mạng cam kết: các bên làm việc với nhau mà không gom dữ liệu

- **Nhãn:** *Hướng phát triển*; phần quan trọng nhất của tầm nhìn.
- **Vai trò:** nói mạng cam kết là gì, gỡ ốc đảo thế nào, người dùng được gì.
- **Bối cảnh:** Hướng quan trọng nhất của tầm nhìn, gỡ nỗi đau ốc đảo; dành nhiều thời gian nhất trong phần hướng phát triển.
- **Cảnh:** cửa hàng điện máy cần nhà cung cấp đổi một lô hàng lỗi.
- **Các thành phần của sơ đồ:**
  - Hai bên, "Cửa hàng điện máy" và "Nhà cung cấp"; mỗi bên là một "bộ não vận hành" giữ dữ liệu, quy trình, lịch sử và quyền của riêng mình.
  - "Kỹ năng chung" nối hai bên.
  - Ba bước theo thứ tự: "yêu cầu" từ cửa hàng sang nhà cung cấp; "quyết định, theo quy trình của nhà cung cấp"; "sự kiện có chữ ký" quay về cửa hàng.
  - "Chuỗi bằng chứng" nằm ở cả hai bên, cùng nội dung.
  - Đã chạy được: đường đi ứng dụng ngoài, DX-OS, sự kiện ký của phần trình diễn ở Slide 6.
  - Chưa có: "Liên kết danh tính giữa các bản cài, danh bạ năng lực".
- **Nội dung chữ:**
  - Dòng trên: "Mỗi Agent một ốc đảo; muốn nối thì phải gom dữ liệu về một chỗ."
  - Dòng dưới: "Việc đi xuyên tổ chức, dữ liệu ở yên nguồn. Hết cãi nhau "tôi gửi rồi, tôi chưa nhận"."
  - Chú thích nhỏ: "Ý tưởng kho tri thức liên kết giữa các Agent mượn từ OKDB; DX-OS thêm hành động và bằng chứng."
- **Hướng thiết kế gợi ý:** Sơ đồ là phần chính. Gợi ý: hai tổ chức đối xứng với dữ liệu ở trong từng bên, một lớp chung ở giữa, ba bước yêu cầu, quyết định, sự kiện có chữ ký đi qua lại, và cả hai bên cùng giữ chuỗi bằng chứng. Cho hiện dần để người nghe theo kịp. Phần liên kết danh tính chưa có nên thể hiện là chưa có.
- **Thứ tự hiện gợi ý:** 1) dòng nỗi đau, kèm hai bên đứng tách rời; 2) chú thích OKDB; 3) hai bên trở thành "bộ não vận hành"; 4) "kỹ năng chung"; 5) ba bước lần lượt; 6) chuỗi bằng chứng ở cả hai bên; 7) nhãn "chưa có"; 8) dòng lợi ích.
- **Khớp lời nói:** cảnh cửa hàng và nhà cung cấp là cảnh đã kể; ba mũi tên trùng thứ tự "mở yêu cầu, xử lý theo quy trình của họ, kết quả quay về có chữ ký".

## Slide 13. Ba khả năng chạy trên cùng nền

- **Nhãn:** *Hướng phát triển*.
- **Vai trò:** cho thấy nền mở ra những khả năng khác; mỗi khả năng đi hết chuỗi nỗi đau, giải pháp, lợi ích.
- **Bối cảnh:** Cho thấy nền mở ra nhiều khả năng; đi nhanh, mỗi khả năng một nhịp.
- **Nội dung:**

| Khả năng | Lợi ích |
|---|---|
| **Cầu nối nội bộ:** phòng này hỏi phòng kia qua yêu cầu có kiểm soát | Không ai phải xin quyền đọc dữ liệu của nhau |
| **Agent là một vai:** quyền hẹp, nhãn "của Agent", bằng chứng kèm mỗi quyết định | Giao việc cho Agent mà vẫn truy được từng bước |
| **Tự cải tiến có kiểm soát:** AI chỉ ra chỗ nghẽn, đề xuất sửa, người duyệt, đo lại | Quy trình tốt lên mà không ai bị bất ngờ |

- **Hướng thiết kế gợi ý:** Ba thẻ hoặc ba hình nhỏ cùng cấu trúc. Khả năng thứ ba nên có hình vòng khép kín bốn bước; vì chưa chạy nên thể hiện là kế hoạch.
- **Thứ tự hiện gợi ý:** 1) thẻ 1; 2) thẻ 2; 3) thẻ 3.

## Slide 14. Vì sao phải là nguồn mở

- **Nhãn:** *Hướng phát triển*.
- **Vai trò:** nỗi đau, giải pháp, lợi ích của lựa chọn nguồn mở.
- **Bối cảnh:** Trả lời câu hỏi "sao phải là nguồn mở", cũng là điểm tựa của một cuộc thi nguồn mở.
- **Nội dung:**

| | |
|---|---|
| **Nỗi đau** | Bị khóa vào nhà cung cấp kín; dữ liệu cá nhân ra nước ngoài phải lập hồ sơ theo Luật Bảo vệ dữ liệu cá nhân (số 91/2025/QH15, có hiệu lực từ 01/01/2026); các bên cạnh tranh không dùng chung lớp của đối thủ |
| **Giải pháp** | Mã Apache-2.0, chạy tại máy của đơn vị, AI chạy tại máy, quy trình là tệp mang đi được |
| **Lợi ích** | Dữ liệu ở lại, không thành con tin, một lớp trung lập mà mọi bên kiểm được |

- **Hướng thiết kế gợi ý:** Có thể dùng bảng, hoặc ba cột gắn với ba ý của nỗi đau. Tên luật và ngày hiệu lực chỉ cần ở dạng chú thích, không cần nhấn.
- **Thứ tự hiện gợi ý:** 1) hàng Nỗi đau, từng ý một; 2) hàng Giải pháp; 3) hàng Lợi ích.
- **Khớp lời nói:** tên luật và ngày hiệu lực chỉ ghi trên slide; lời nói chỉ nói "luật về dữ liệu cá nhân".

## Slide 15. Hôm nay chạy được, và sẽ xây

- **Vai trò:** để người chấm mã không nhầm tầm nhìn với sản phẩm; nói thẳng phần chưa có.
- **Bối cảnh:** Ranh giới trung thực giữa sản phẩm và tầm nhìn, để người chấm mã không nhầm hai thứ.
- **Nội dung:**

| Hôm nay chạy được | Sẽ xây (kế hoạch) |
|---|---|
| Quy trình ép thực thi, lịch sử không sửa lén được | Kho kỹ năng công khai, có đánh dấu "đã kiểm" |
| Kế hoạch rủi ro trước khi đổi quy trình | Kỹ năng theo ngành, cập nhật khi quy định đổi |
| Sự kiện ký, chống trùng; ứng dụng ngoài gắn được | Liên kết danh tính và danh bạ giữa các bản cài |
| Mười mẫu, GitOps cho nghiệp vụ | Agent là một vai; vòng tự cải tiến có kiểm soát |

  - Dải dưới: "**Chưa có:** người dùng thật, Agent tự soạn mô hình, liên thông nhiều đơn vị."
- **Hướng thiết kế gợi ý:** Hai cột đối chiếu là cách rõ nhất: hôm nay và kế hoạch. Phần "chưa có" nên nhìn thấy được, không giấu ở chú thích.
- **Thứ tự hiện gợi ý:** 1) cột trái; 2) cột phải; 3) dải "Chưa có".
- **Khớp lời nói:** dải "Chưa có" dùng cùng chữ "người dùng thật" như lời nói.

## Slide 16. Lời kêu gọi

- **Vai trò:** xin những thứ cụ thể và nhỏ, rồi kết.
- **Bối cảnh:** Kết bài: xin những thứ cụ thể và nhỏ, không xin tin hay tiền.
- **Nội dung:**
  - **Đơn vị có quy trình cần giữ lan can:** chạy thử trên một quy trình thật, ví dụ duyệt hoàn tiền hay duyệt chi.
  - **Công ty phần mềm:** gắn DX-OS vào ứng dụng đang giao cho khách thay vì tự viết vòng duyệt.
  - **Người trong nghề:** kế toán, vận hành viết kỹ năng bằng biểu mẫu.
  - **Người đóng góp:** mã và mẫu qua pull request.
  - Mã QR và địa chỉ: "Mã nguồn, tài liệu và bản dùng thử: <https://github.com/HaUI-ImplSolution/DX-OS>"
  - Dải chốt: "**Đổi nghiệp vụ là đổi tệp, không đổi mã.**"
- **Hướng thiết kế gợi ý:** Bốn nhóm người nên dễ liếc: mỗi nhóm một biểu tượng và một việc. Mã QR dẫn tới kho mã; câu chốt là thứ cuối cùng người nghe thấy.
- **Thứ tự hiện gợi ý:** 1) đến 4) từng nhóm người; 5) dải chốt cùng mã QR; 6) dòng "Xin cảm ơn hội đồng" thay cho dải khi kết thúc.
- **Khớp lời nói:** cụm "giao thức quy trình mở" chỉ nói, không đưa lên slide.

## Slide 17. Dự phòng: bốn nguyên lý của đề, mỗi nguyên lý một lệnh

- **Vai trò:** chỉ mở khi hội đồng hỏi về bốn nguyên lý kỹ thuật của đề; không tính vào 15 phút.
- **Bối cảnh:** Chỉ mở khi hội đồng hỏi về bốn nguyên lý kỹ thuật của đề; không tính vào mười lăm phút.
- **Nội dung:**

| Nguyên lý | Bằng chứng |
|---|---|
| (i) Vòng đời dữ liệu | `dxos archive` ghi hồ sơ đã đóng ra Parquet, `dxos archive query` đọc bằng DuckDB |
| (ii) IT và OT | `examples/itot-simulator`: chỉ số vượt ngưỡng, qua HTTP hoặc qua cầu nối MQTT, thành hồ sơ sự cố |
| (iii) Phả hệ và chất lượng | Tab Danh mục dữ liệu ở `/console`, `dxos history verify` |
| (iv) Zero-Trust, GitOps | Tệp EICAR bị chặn, `dxos gitops status`, `dxos reconcile` dựng lại container |

- **Hướng thiết kế gợi ý:** Một bảng bốn hàng, nhìn thoáng là biết nguyên lý nào chạy bằng lệnh nào.
- **Thứ tự hiện gợi ý:** hiện cả bảng.
- **Khớp lời nói:** không có lời học thuộc; trả lời theo bảng ở [`DEMO.md`](./DEMO.md), Slide 17.

---

## Hình và tài sản gợi ý chuẩn bị

| Tài sản | Dùng ở | Ghi chú |
|---|---|---|
| Logo DX-OS (`website/static/img/logo.svg`) | Mọi slide, lớn ở Slide 1 và 16 | Màu chính `#3451d1`, nền nhạt `#c9d3ff` |
| Bộ biểu tượng đơn giản | Slide 3, 4, 12, 13, 16 | Gợi ý: dấu hỏi trên lịch sử, ổ khóa, hòn đảo, người, vòng khép |
| Sơ đồ ba chặng | Slide 10 | Phân biệt chạy được và kế hoạch |
| Sơ đồ vòng đời kỹ năng | Slide 11 | Bảy khối, phân biệt đã có và chưa có |
| Sơ đồ mạng cam kết | Slide 12 | Hai bên, kỹ năng chung, ba bước, chuỗi bằng chứng |
| Mã QR tới kho mã | Slide 16 | Tạo từ <https://github.com/HaUI-ImplSolution/DX-OS> |
| Ảnh động kiến trúc (tùy chọn) | Slide 9 | `website/docs/images/video/architecture.gif` |

## Kiểm khớp với lời nói

Khi sửa slide hoặc lời nói, đối chiếu các điểm sau:
- Tiêu đề của 17 slide trùng với bảng "Mạch bài".
- Ba nỗi đau gọi đúng ba tên ở Slide 3, 5, 10, 12 và 15.
- Con số trên slide trùng lời nói: khoảng 25 triệu đô (Slide 2); 71 giây, 0,7 giây, 347 dòng, 28 dòng, 91,93%, 109 dòng, 11 bản, 8 mục kiểm (Slide 8); 01/01/2026 (Slide 14).
- Slide 10 đến 14 có nhãn *Hướng phát triển*; phần chưa chạy nhìn ra khác phần chạy được.
- Câu luận điểm ở Slide 4, câu hỏi ở Slide 1 và câu chốt ở Slide 16 trùng từng chữ với lời nói.
- Không có số tiền, số khách hay quy mô thị trường của DX-OS trên slide nào.
