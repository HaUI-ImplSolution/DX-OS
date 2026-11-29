# Tệp mô hình

Một tệp YAML khai báo loại hồ sơ, trường, vai, quyền và quy trình của một nghiệp vụ.
Mỗi loại hồ sơ, còn gọi là thực thể, nằm dưới khóa `entities`.
Lõi dựng bảng dữ liệu, vai Keycloak, API và giao diện từ tệp này, nên đổi nghiệp vụ là đổi tệp, không đổi mã.
Quản trị viên cũng có thể để AI soạn tệp thành bản nháp rồi xem lại và áp dụng, xem [`authoring/README.md`](../../authoring/README.md) và mục "Kết nối Agent soạn mô hình" của [`OPERATIONS.md`](../04_operate/OPERATIONS.md#kết-nối-agent-soạn-mô-hình).
Đặc tả hiện hành cho trình soạn thảo ở [`model-v1.schema.json`](../../backend/dx-model/src/main/resources/schema/model-v1.schema.json), và tệp sai mẫu dùng cho kiểm tự động ở [`e2e/fixtures/invalid-models/`](../../e2e/fixtures/invalid-models).

## Ví dụ

Rút gọn từ [`equipment.yaml`](../../backend/dx-engine/src/main/resources/templates/equipment.yaml):

```yaml
format: 1
name: equipment
roles:
  - {name: BORROWER}
  - {name: KEEPER, staff: true}
entities:
  device:
    fields:
      code: {type: text, required: true, unique: true}
      name: {type: text, required: true}
    access: {BORROWER: read, KEEPER: all}
  loan:
    fields:
      device: {type: reference, to: device, required: true}
      reason: {type: text, required: true}
      from_at: {type: datetime, required: true}
    access: {BORROWER: own, KEEPER: all}
    process: {family: approval, handler: KEEPER}
```

Các mẫu dùng được nằm ở [`templates/`](../../backend/dx-engine/src/main/resources/templates) và hiện ở trang Mẫu có sẵn của bảng điều khiển.

## Nâng định dạng

Format hiện hành là `1`.
Lõi vẫn đọc format `0` bằng cách chạy migration `0 → 1` trong bộ nhớ trước khi kiểm tệp; format mới hơn bản lõi bị từ chối.

`dxos model upgrade <tệp>` gọi cùng pipeline migration và in unified diff mà không ghi tệp.
Sau khi đọc diff, chạy `dxos model upgrade --write <tệp>` để thay tệp bằng kết quả hoàn chỉnh qua một lần rename nguyên tử.
Chạy lại trên format hiện hành không đổi nội dung.
Hệ thống nhận ra tệp đổi theo nội dung chữ, nên lần áp dụng đầu của tệp đã nâng tạo thêm một phiên bản không đổi bảng hay quyền nào, và `dxos plan --check` trả 2 cho đến lúc đó.

Tệp tạm nằm cùng thư mục với tệp gốc và giữ quyền, chủ sở hữu, nhóm của tệp.
Lỗi ở bước migration hay ghi tệp tạm thì tệp gốc giữ nguyên; tiến trình dừng trước rename thì xóa tệp `.dxos-model-upgrade.*` còn sót rồi chạy lại.
Muốn quay lại sau rename, dùng lịch sử Git hoặc bản sao lưu.

## Mở rộng từ mẫu

Một tệp bắt đầu từ mẫu của thư viện bằng khóa `extends` ở mức đầu và chỉ ghi phần khác mẫu:

```yaml
extends: asset_register
name: school_assets
roles:
  - name: AUDITOR
    description: Kiểm kê
entities:
  asset:
    fields:
      price: null
      serial: {type: text, label: Số seri, unique: true}
    access: {CUSTODIAN: all, AUDITOR: read}
```

Quy tắc ghép:

- `name` luôn ghi trong tệp; `format` bỏ trống được, nếu ghi thì phải bằng format của mẫu.
- Mapping ghép từng khóa, khóa đặt `null` xóa khóa của mẫu.
- `roles` và `units` ghép theo `name`: mục cùng tên ghép từng khóa, mục mới nối sau mục của mẫu; vai hay đơn vị của mẫu không xóa được.
- Mọi danh sách khác (`options`, `columns`, `groups`, trạng thái, hành động) được thay nguyên bằng danh sách của tệp.
- Kết quả ghép được kiểm như một tệp đầy đủ; xóa một trường mà chỗ khác còn nhắc tới thì báo lỗi với số dòng của tệp đã ghép.

`dxos plan` và `dxos apply` ghép lúc chạy, và `dxos model merge <tệp>` in tệp đầy đủ để đối chiếu.
Tên mẫu không có trong thư viện thì bị từ chối, và tệp đã ghép lưu kèm tên và hash của mẫu.
`dxos lint` chỉ kiểm phần của tệp ngắn (YAML, `extends` là chữ, có `name`) và báo `ok (extends <mẫu>)`; phần ghép với mẫu do `dxos plan` kiểm.

## Kiểm tệp trước khi áp dụng

`dxos lint <tệp>...` đọc tệp bằng đúng bộ đọc của backend và không cần hệ thống đang chạy.
Mỗi lỗi in một dòng `tệp:dòng:cột: nội dung`, hoặc `tệp: nội dung` khi lỗi không có một vị trí.
Mã thoát là 0 khi mọi tệp hợp lệ, 1 khi có lỗi và 2 khi không đọc được tệp.
Trên bản cài, lệnh chạy trong image backend đã cài, không mở mạng và không đổi tệp nào.
Trên máy không có DX-OS, tải `dxos-lint.jar` ở trang Release và chạy `java -jar dxos-lint.jar <tệp>...` với Java 21; đặt `DXOS_LINT_JAR` thì `dxos lint` dùng tệp này thay cho image.
Ví dụ workflow CI cho kho mô hình ở [`examples/model-repo`](../../examples/model-repo).

Một khóa viết hai lần trong cùng một khối bị từ chối, kèm dòng và cột của lần viết thứ hai (`key BORROWER is written twice`), để một dòng quyền hay một trường không biến mất lặng lẽ.
Mô hình đã lưu từ trước có khóa trùng vẫn chạy, khóa sau được dùng, và hiện cảnh báo trên trang Mô hình; sửa tệp rồi áp dụng lại để hết cảnh báo.

Lint chỉ kiểm tệp, nên `dxos plan` còn so tệp với mô hình đang chạy, đích webhook và dữ liệu hiện có.
Kết quả lint hợp lệ không có nghĩa là `apply` thành công; kết quả lint có lỗi thì `plan` cũng từ chối đúng những lỗi đó.

`dxos conformance <mô hình>` chạy trên hệ thống đang chạy và kiểm các rào chắn của lõi cho mô hình đã áp dụng; cách chạy và điều kiện ở [`docs/04_operate/OPERATIONS.md`](../04_operate/OPERATIONS.md#kiểm-tệp-mô-hình-và-rào-chắn-của-lõi).

## Trường và đơn vị

- Kiểu trường: `text`, `number`, `datetime`, `date`, `boolean`, `choice`, `reference`, `user`, `unit`, `code` (mục [Mã hồ sơ đọc được](#mã-hồ-sơ-đọc-được)).
- Trường `date` giữ một ngày dạng `YYYY-MM-DD`, còn `datetime` giữ một thời điểm kèm múi giờ.
- Trường `boolean` là đúng hoặc sai (`true`, `false`); không đặt `required` hay `unique`, muốn có giá trị ban đầu thì đặt `default`.
- Trường `choice` kèm `multiple: true` giữ nhiều lựa chọn trong `options`.
  API nhận và trả một mảng, mỗi lựa chọn một lần và theo thứ tự của `options`, và lọc bằng `filter.<tên>.contains=<lựa chọn>`.
  `default` là một danh sách các lựa chọn của `options`, không trùng nhau và không rỗng, ví dụ `default: [Mới, Đã sửa]`; bản ghi tạo mà không gửi trường này nhận danh sách đó.
  Trường này không đi cùng `unique`.
- Trường `reference` trỏ tới một loại hồ sơ cùng mô hình.
  Ô chọn bản ghi ở giao diện tìm theo một phần của trường `text` đặt tên cho bản ghi đích (`name`, `title` hoặc `code`, nếu không có thì trường `text` đầu tiên) bằng `filter.<trường>.like`, không phân biệt hoa thường nhưng phải đúng dấu.
  Loại hồ sơ đích không có trường `text` thì ô tìm theo số `id`.
- Trường `user` giữ id của một tài khoản; giao diện cho chọn theo tên, và API từ chối id không có thật.
- Đơn vị khai báo ở `units`, mỗi đơn vị là một nhóm Keycloak; trường kiểu `unit` cho biết hồ sơ thuộc đơn vị nào.
  Đơn vị dùng chung cho cả hệ thống: hai mô hình khai cùng tên đơn vị thì dùng chung một nhóm và giữ nhãn của mô hình khai trước; kế hoạch ghi "Dùng chung đơn vị" và "Giữ nhãn đơn vị đã có" thay cho "Thêm đơn vị".
  Đơn vị chỉ giới hạn dòng mà một vai thấy, không cấp quyền vào mô hình: người dùng vẫn cần vai của chính mô hình đó.
  Ví dụ đầy đủ ở [`onestop.yaml`](../../backend/dx-engine/src/main/resources/templates/onestop.yaml).

## Mã hồ sơ đọc được

Trường `type: code` cho mỗi hồ sơ một mã ngắn để đọc, in và tra, ví dụ `HS-2026-00007`.

```yaml
fields:
  ma_ho_so: {type: code, format: "HS-{year}-{seq:5}"}
```

- `format` gồm chữ cố định (chữ, số và `.` `_` `/` `-`), `{year}` là năm hồ sơ được tạo (4 chữ số, giờ Việt Nam) và đúng một `{seq:N}` là số thứ tự viết đủ `N` chữ số, từ 1 đến 9, thêm số 0 ở đầu.
- Mỗi loại hồ sơ có tối đa một trường `code`; trường này luôn duy nhất và không đi cùng `required`, `unique`, `default`, `renamed_from` hay các ràng buộc giá trị.
- Hệ thống gán mã một lần khi tạo hồ sơ; ghi hay sửa mã qua API bị từ chối (400), và sửa hồ sơ không đổi mã.
- Số thứ tự đếm riêng cho từng mô hình, loại hồ sơ và trường; khuôn có `{year}` thì mỗi năm đếm lại từ 1, khuôn không có thì đếm tiếp mãi.
  Hai hồ sơ tạo cùng lúc không bao giờ trùng mã, và hồ sơ tạo không thành không làm mất số.
- Hết số (ví dụ `{seq:3}` đã đến 999) thì hồ sơ mới bị từ chối với 422 `ERR_CODE_EXHAUSTED`; tăng `N` trong khuôn.
- Tra theo mã bằng `filter.<trường>=<mã>` hoặc `filter.<trường>.like=<một phần của mã>`; metadata ghi `type: code` kèm `format`, và OpenAPI của mô hình đánh dấu trường chỉ đọc.
- Thêm trường `code` vào loại hồ sơ đã có hồ sơ là thay đổi `MIGRATION`: khi áp dụng, hồ sơ cũ nhận mã theo thứ tự `id`, đếm theo năm hồ sơ được tạo, và hồ sơ mới nối tiếp.
- Đổi `format` là thay đổi `SAFE`: chỉ hồ sơ mới theo khuôn mới, số vẫn nối tiếp và mã cũ giữ nguyên.
- Bỏ trường `code` rồi thêm lại (hoặc thêm trường khác cùng tên) thì số vẫn nối tiếp từ số cuối đã dùng, vì bộ đếm gắn với mô hình, loại hồ sơ và tên trường.

## Ràng buộc giá trị

- `min` và `max` giới hạn một trường `number` hoặc `date`, cả hai đầu đều nhận giá trị: `qty: {type: number, min: 1, max: 100}`.
- `pattern` là biểu thức chính quy của một trường `text`, và phải khớp toàn bộ giá trị: `code: {type: text, pattern: "[A-Z]{3}-[0-9]+"}`.
  Biểu thức chỉ gồm ký tự, dấu chấm, lớp ký tự `[...]`, nhóm `(...)`, `|` và các lượng từ `*`, `+`, `?`, `{n}`, `{n,m}` với số lặp tối đa 255.
  Không có `^`, `$`, `\d`, `(?` hay lượng từ lười.
  Một nhóm có lượng từ bên trong không được lặp bằng `*`, `+` hay `{n,m}`, như `([a-z]+)*`, vì kiểu viết đó có thể làm phép khớp chạy rất lâu.
  Giá trị được kiểm bằng `pattern` dài tối đa 1000 ký tự, và phép khớp chỉ được đọc một số ký tự nhất định; quá số đó thì giá trị bị từ chối với `is too complex to check against the pattern`.
- Một trường `text` nhận tối đa 10.000 ký tự, kể cả khi không có `pattern`; dài hơn thì bị từ chối với `must be at most 10000 characters`, và form nhập ngăn trước khi gửi.
- Giá trị vi phạm bị API từ chối kèm tên trường, và bảng có ràng buộc `CHECK` nên ghi thẳng vào cơ sở dữ liệu cũng bị chặn.
- Siết hoặc thêm ràng buộc trên bảng đã có dòng vi phạm thì kế hoạch bị từ chối và nêu số dòng vi phạm; nới hoặc bỏ ràng buộc thì kế hoạch ở mức `SAFE`.

## Bắt buộc có điều kiện

`required_when` làm một trường chỉ bắt buộc khi một trường khác của loại hồ sơ có giá trị nhất định:

```yaml
note: {type: text, required_when: "kind == Phần mềm"}
```

- Điều kiện viết như `when` của hành động: một phép so sánh, hoặc nhiều phép nối bằng `and`, `or`, `not` và ngoặc; `==` và `!=` cho mọi kiểu, `<`, `<=`, `>`, `>=` chỉ cho số và ngày.
- Trường được so sánh là `number`, `date`, `text`, `choice` một lựa chọn hoặc `boolean` (`foreign == true`) của cùng loại hồ sơ.
- Giá trị của trường `date` viết như `YYYY-MM-DD`, ví dụ `due >= 2026-01-31`; ngày không có thật bị từ chối khi đọc mô hình.
- API kiểm khi tạo và khi sửa, trên hồ sơ sau khi gộp giá trị mới; trường còn trống thì báo `is required when kind == Phần mềm`.
- Không đi cùng `required`, không đặt trên trường `boolean` hay `file`, và không so sánh trường với chính nó, kể cả trong một điều kiện nối nhiều phép.
- Chỉ kiểm ở API, cơ sở dữ liệu không có ràng buộc này.

## Giao diện `ui`

Khối `ui` của một loại hồ sơ chọn cách nó hiện trên màn hình; không có thì giao diện dựng theo thứ tự các trường:

```yaml
ui:
  icon: inventory
  menu: {group: Kho, order: 1}
  list: {columns: [code, kind, price], sort: -created_at}
  form:
    groups:
      - {label: Nhận dạng, fields: [code, kind]}
      - {label: Chi tiết, fields: [price, bought_on]}
  hints: {code: "Ba chữ in hoa, dấu gạch ngang, bốn chữ số"}
```

- `icon` là một trong `description`, `folder`, `inbox`, `person`, `group`, `school`, `assignment`, `event`, `room`, `computer`, `build`, `inventory`, `payments`, `support`, `shield`, `settings`, `list`, `calendar`, `chat`, `local_shipping`.
- `menu.group` gom các loại hồ sơ thành một nhóm trong menu và `menu.order` là thứ tự.
- `list.columns` là các cột của danh sách: trường của loại hồ sơ, hoặc `created_at`, `updated_at`, và `status`, `assignee` khi loại hồ sơ có quy trình.
  `list.sort` là tên cột, thêm dấu `-` ở đầu để sắp giảm dần.
  Không khai thì danh sách mở theo `-id`; loại hồ sơ có quy trình mở theo `-updated_at` và hiện cột `updated_at`.
- `form.groups` chia form thành nhóm có nhãn; trường không nằm trong nhóm nào xếp vào nhóm cuối.
- `hints` đặt dòng gợi ý dưới ô nhập của một trường.
- `ui` chỉ chọn trong những gì giao diện đã có và không đổi quyền; sai tên trường, cột hay biểu tượng thì tệp bị từ chối kèm dòng và cột.
- Cột mà người dùng chọn bằng nút Cột được giữ trong trình duyệt và đè lên cột mặc định của `ui`.
- Đổi `ui` là thay đổi `SAFE`, không đụng dữ liệu, và áp dụng được cả khi loại hồ sơ còn hồ sơ đang xử lý.

Ví dụ đầy đủ ở [`asset_register.yaml`](../../backend/dx-engine/src/main/resources/templates/asset_register.yaml).

## Quyền theo vai

`access` gán cho mỗi vai một mức:

| Mức | Ý nghĩa |
|---|---|
| `all` | Mọi dòng, đọc và ghi |
| `own` | Dòng của mình |
| `read` | Mọi dòng, chỉ đọc |
| `unit` | Dòng của đơn vị mình |
| `assigned` | Dòng được giao cho mình |

Đổi `access` không chạm dữ liệu, và kế hoạch ghi mỗi vai có mức đổi thành một dòng `vai: cũ → mới`.
Cấp thêm (`GRANT_ACCESS`) và mở rộng (`WIDEN_ACCESS`) ở mức `MIGRATION`, kèm một câu hỏi nêu vai và loại hồ sơ, vì người đang giữ vai có quyền mới ngay khi áp dụng; cần `--accept MIGRATION` hoặc xác nhận ở khung Kế hoạch.
Ba loại còn lại ở mức `SAFE`.
Dòng đó thuộc một trong năm loại: cấp thêm cho một vai chưa có (`GRANT_ACCESS`), thu hồi (`REVOKE_ACCESS`), mở rộng (`WIDEN_ACCESS`), thu hẹp (`NARROW_ACCESS`) và đổi (`CHANGE_ACCESS`).
Mở rộng hay thu hẹp so theo hai điều: số dòng vai chạm tới (`own` và `assigned`, rồi `unit`, rồi `all` và `read`) và quyền ghi (`read` không ghi).
Một lần đổi vừa tăng vừa giảm, như `own` sang `read`, hoặc không tăng không giảm, như `own` sang `assigned`, được ghi là đổi.

`owner_via` cho loại hồ sơ con theo chủ sở hữu của loại hồ sơ cha, qua nhiều cấp.

## Quy trình

- `handler` là vai xử lý, hoặc một danh sách vai như `[MANAGER, SELLER]`; ai giữ một trong các vai đó thì xử lý được.
- `family` chọn một họ mẫu để bắt đầu: `approval`, `work_item` hoặc `reservation`; bỏ trống thì tự khai báo đủ `states` và `actions`.
- `deadline` là hạn xử lý tùy chọn, một số kèm `m` (phút), `h` (giờ) hoặc `d` (ngày), ví dụ `72h`; thêm `calendar` để đếm theo lịch làm việc ([Lịch làm việc](#lịch-làm-việc)).
- `escalate` là danh sách tối đa 5 mức leo thang tính từ lúc hồ sơ quá `deadline`, nên quy trình phải khai `deadline`.
  Mỗi mức khai `after` (thời gian sau hạn) và `to` (một vai hoặc danh sách vai, mỗi vai phải đọc được hồ sơ), cùng `repeat: {every: 12h, times: 3}` nếu muốn nhắc lại; bỏ `repeat` thì mỗi mức gửi một lần.
  Ví dụ: `escalate: [{after: 24h, to: MANAGER}, {after: 72h, to: [DIRECTOR], repeat: {every: 12h, times: 3}}]`.
  Leo thang chỉ ghi dòng lịch sử `escalated` và gửi thông báo qua webhook của mô hình, không đổi trạng thái, người giữ hồ sơ hay quyền của ai.
  Dịch vụ tắt rồi chạy lại thì chỉ gửi thông báo mới nhất đã đến hạn, và hồ sơ vào hạn mới thì tính lại từ đầu.
- Họ mẫu bắt buộc có lý do khi từ chối và trả lại; quy trình tự khai báo đặt `needs_note: true` cho từng hành động cần lý do.
- Người nộp chỉ rút lại được hồ sơ ở các trạng thái khai trong `withdraw`; quy trình không khai `withdraw` thì không cho rút lại.
- Hồ sơ có quy trình không xóa được, hồ sơ đã được quyết định thì không sửa được, và hồ sơ đã giao thì chỉ người được giao xử lý được.
- Người tạo hồ sơ không tự quyết định được, trừ khi khai báo `allow_self_decision: true`.

### Tự khai báo hoặc mở rộng quy trình

- `states` là bản đồ từ tên trạng thái sang `{label, terminal}`; `initial` là trạng thái hồ sơ mới vào, mặc định là trạng thái khai báo đầu tiên.
- `actions` là bản đồ từ tên hành động sang `{label, from, to, by, role, needs_note, require, when, check}`.
  `from` là một trạng thái hoặc một danh sách, `by` là `handler` (mặc định) hoặc `owner`.
  `role` giới hạn một hành động của người xử lý cho vai riêng thay vì cả `handler`.
  Vai ghi ở `role` không cần có trong `handler`; người giữ vai đó vẫn thực hiện được hành động.
  Nút `label` để trống thì giao diện hiện mã hành động.
  `needs_note: true` bắt buộc có lý do.
  `require` liệt kê trường phải có giá trị trước khi hành động được thực hiện.
  `when` là một điều kiện trên các trường của hồ sơ: một phép so sánh một trường với một giá trị, viết thành chuỗi `trường toán_tử giá trị`, ví dụ `when: "amount > 5000000"`, hoặc nhiều phép nối bằng `and`, `or`, `not` và ngoặc.
  Hành động chỉ thực hiện được khi điều kiện đúng với hồ sơ ở lúc thực hiện.
  Toán tử là `==`, `!=`, `<`, `<=`, `>` hoặc `>=`.
  Trường là trường `number`, `date`, `choice`, `text` hoặc `boolean` của loại hồ sơ; `<`, `<=`, `>` và `>=` chỉ dùng cho trường `number` và `date`.
  Giá trị của trường `number` là số, của trường `date` là ngày `YYYY-MM-DD`, của trường `choice` là một trong `options` của nó.
  Trường chưa có giá trị thì không đạt phép so sánh nào, nên `not` của phép đó là đúng.
  Nối nhiều phép: `when: "amount > 5000000 and (kind == book or kind == pen)"`.
  `not` được tính trước `and`, `and` trước `or`, và ngoặc đổi thứ tự.
  Khi nối nhiều phép, giá trị có khoảng trắng, ngoặc hoặc là `and`, `or`, `not` đặt trong nháy, ví dụ `kind == "Phần mềm"`; một phép đơn không cần nháy.
  Một điều kiện có tối đa 8 phép so sánh và ngoặc lồng tối đa 3 cấp; cú pháp sai bị từ chối kèm dòng, cột và chỗ sai.
  `when` chỉ dùng cho hành động của người xử lý, nên không dùng được với `withdraw` và hành động của `auto_close`.
  Viết `when: null` để bỏ điều kiện của một hành động trong họ mẫu.
  Hành động không đạt điều kiện trả 409 `ERR_INVALID_STATE` với `data.reason` là `CONDITION_NOT_MET`.
  `check: <tên đích>` cho một dịch vụ riêng quyết định hành động trước khi hồ sơ chuyển trạng thái.
  Tên đích khai trong `deploy/webhooks/targets.yml` như đích của `webhook`; tên chưa có trong tệp thì mô hình bị từ chối.
  Dịch vụ được hỏi sau khi mọi quy tắc của quy trình đã đạt và trước khi trạng thái đổi.
  Hành động bị từ chối trả 403 `ERR_ACTION_NOT_ALLOWED` với `data.reason` là `CHECK_DENIED` và `data.code` là mã dịch vụ trả về.
  Dịch vụ không trả lời hoặc trả lời sai thì cách xử lý do `on_error` của đích quyết định, cách khai và giao thức ở [`docs/03_integrate/INTEGRATIONS.md`](../03_integrate/INTEGRATIONS.md#kiểm-tra-trước-khi-chuyển-trạng-thái).
  Hành động tự đóng của `auto_close` không hỏi dịch vụ.
- Khi có `family`, mục khai báo ghi đè từng khóa của mẫu quy trình; viết `null` để bỏ một trạng thái hoặc hành động của mẫu.
- `withdraw` và trạng thái `withdrawn` là tên dành riêng: khai `withdraw: {from: [...]}` thì nền tảng tự thêm trạng thái `withdrawn`, và hành động này luôn do người nộp thực hiện.
- Tên hành động `created`, `updated`, `deleted`, `assigned`, `file_added`, `file_removed`, `completion_skipped`, `auto_closed`, `overdue`, `due_soon`, `escalated`, `check_denied`, `check_unavailable` và `check_skipped` là tên dành riêng, vì lịch sử hồ sơ dùng chúng cho các dòng do nền tảng ghi.
- Mỗi trạng thái không phải cuối phải có hành động đi ra, và ít nhất một hành động đi ra không có `when`, để hồ sơ luôn có lối đi; mọi trạng thái phải tới được từ `initial`, trạng thái cuối không có hành động đi ra, và phải có ít nhất một trạng thái cuối.
- `auto_close` là thời gian chờ người nộp trước khi hệ thống thay họ làm một hành động.
  Họ `work_item` nhận dạng ngắn `auto_close: 7d` (hành động `confirm`); các trường hợp khác viết `auto_close: {after: 7d, action: <hành động của người nộp>}`.
  Hành động của `auto_close` không được đặt `needs_note: true`, vì hệ thống không viết ghi chú; tệp vi phạm bị từ chối khi kiểm, còn phiên bản đã lưu vi phạm chạy với `auto_close` bị bỏ và có cảnh báo (xem [`OPERATIONS.md`](../04_operate/OPERATIONS.md#mô-hình-đã-lưu-không-còn-qua-bộ-kiểm)).
- Quy trình khác mẫu gốc chạy trên BPMN riêng, sinh từ các trạng thái và hành động khai báo khi áp dụng mô hình.
- Đổi trạng thái đầu, thêm hoặc bỏ trạng thái, hay đổi `from`, `to`, `by`, `when` của một hành động khi còn hồ sơ chưa ở trạng thái cuối thì kế hoạch bị từ chối.
- Đổi nhãn, `role`, `require`, các trạng thái của `withdraw` hay danh sách `handler` thì an toàn và có hiệu lực ngay, kể cả với hồ sơ đang mở.
- Thêm `require` cho một hành động vẫn là thay đổi an toàn, nhưng hồ sơ đang chờ ở trạng thái nguồn của hành động mà còn thiếu trường đó (trống hoặc chỉ có khoảng trắng cũng là thiếu) bị hành động từ chối cho đến khi bổ sung; kế hoạch nêu hành động, trường và số hồ sơ như vậy ở `impacts`.
- Bỏ một trạng thái còn hồ sơ nằm ở đó, hoặc bỏ `terminal` của trạng thái còn hồ sơ đã đóng, cũng bị từ chối, vì hồ sơ đã đóng không chạy tiếp được.

```yaml
process:
  handler: [MANAGER, SELLER]
  states:
    todo: {label: Mới}
    review: {label: Đang xem}
    done: {label: Xong, terminal: true}
  actions:
    take: {from: todo, to: review, role: SELLER}
    finish: {from: review, to: done, role: MANAGER, require: [amount]}
    withdraw: {from: todo}
```

Hai hành động có `when` loại trừ nhau chia hồ sơ theo giá trị một trường; hành động không có `when` luôn là lối thoát:

```yaml
states:
  lead_approved: {label: Chờ giám đốc}
actions:
  lead_approve: {from: submitted, to: approved, role: LEAD, when: "amount <= 5000000"}
  lead_forward: {from: submitted, to: lead_approved, role: LEAD, when: "amount > 5000000"}
  lead_reject: {from: submitted, to: rejected, role: LEAD, needs_note: true}
  approve: {from: lead_approved, to: approved, role: DIRECTOR}
```

### Lịch làm việc

`calendars` ở đầu tệp khai các lịch làm việc, và một quy trình có `deadline` chọn một lịch bằng `calendar: <tên>`.
Quy trình không khai `calendar` thì đếm hạn liên tục cả ngày lẫn đêm.

```yaml
calendars:
  office:
    days: [mon, tue, wed, thu, fri]
    hours: ['08:00-12:00', '13:30-17:30']
    holidays: [2026-12-25]
entities:
  leave_request:
    process: {family: approval, handler: MANAGER, deadline: 2d, calendar: office}
```

- `days` là các ngày làm trong tuần (`mon` đến `sun`) và bắt buộc có ít nhất một ngày.
- `hours` là danh sách khoảng giờ `HH:MM-HH:MM` theo thứ tự thời gian, không chạm hay chồng nhau, và `24:00` chỉ dùng làm giờ kết thúc; bỏ `hours` thì cả ngày là giờ làm.
- `holidays` là danh sách ngày nghỉ (`2026-12-25`), tối đa 1000 ngày.
- Giờ tính theo múi giờ `Asia/Ho_Chi_Minh`.
- `deadline` tính bằng `m` hoặc `h` chỉ đếm qua giờ làm; tính bằng `d` là chừng đó ngày làm, rơi đúng giờ trong ngày của lúc bắt đầu.
- Hồ sơ bắt đầu chờ ngoài giờ làm thì tính từ lần mở cửa kế tiếp; chiều thứ Sáu 16:00 với hạn `1d` kết thúc 16:00 thứ Hai.
- Hạn của hồ sơ (`handle_by`) tính một lần lúc hồ sơ vào trạng thái chờ xử lý, nên đổi lịch không dời hạn của hồ sơ đã có.
- `due_soon` và `escalate` vẫn tính theo giờ thường từ hạn đó, nên một thông báo có thể rơi vào ngày nghỉ.
- Đổi lịch của quy trình, hoặc đổi giờ, ngày làm, ngày nghỉ của một lịch, là thay đổi `SAFE` (`CHANGE_CALENDAR`) và bị từ chối khi còn hồ sơ mở, như đổi `deadline`.
- Một lịch không quy trình nào dùng vẫn được lưu, và `extends` ghép `calendars` theo tên lịch.

### Đặt chỗ

`family: reservation` (có thể mở rộng như trên) kèm `booking: {resource, starts, ends, capacity}`.
Lượt đặt làm số lượt chạy cùng lúc vượt sức chứa thì bị từ chối, và ứng dụng có chế độ xem lịch.
Lịch tải mọi lượt người xem được trong khoảng đang xem, từng trang 200 lượt và tối đa 5000 lượt; khoảng nhiều hơn thì lịch báo số lượt đang hiện trên tổng số và dặn chuyển sang khoảng ngắn hơn.
Ví dụ ở [`room_booking.yaml`](../../backend/dx-engine/src/main/resources/templates/room_booking.yaml).

### Hành động hoàn tất

`after` gán danh sách thao tác cho một trạng thái cuối, ví dụ `after: {approved: [{do: add_to_group, user: created_by, group_from: nhom}]}`.
Thao tác chạy sau khi giao dịch xong và được thử lại nếu lỗi.
Thao tác có sẵn là `add_to_group` và `remove_from_group`.
Nhóm Keycloak phải có sẵn; thiếu thì thông điệp xem được ở trang Hàng đợi sự kiện.
Trường người dùng hoặc nhóm để trống thì thao tác bị bỏ qua và hồ sơ có thêm dòng lịch sử `completion_skipped` kèm lý do.
Ví dụ ở [`itaccess.yaml`](../../backend/dx-engine/src/main/resources/templates/itaccess.yaml).

## Tài liệu in

Khóa `documents` của một loại hồ sơ khai báo các mẫu in; mỗi mẫu biến một hồ sơ thành một tệp PDF.
Một mẫu có tên (`[a-z][a-z0-9_]*`), và các khóa `label`, `file`, `when`, `title` và `body`.

```yaml
documents:
  confirmation:
    label: Giấy xác nhận
    file: giay-xac-nhan-{{id}}
    when: approved
    title: GIẤY XÁC NHẬN
    body:
      - heading: Thông tin chung
      - text: "Xác nhận {{full_name}} đã nộp hồ sơ số {{id}}."
      - fields: [full_name, created_at]
      - signatures: [Người nộp, Cán bộ phụ trách]
```

- `label` là tên mẫu ở màn hình hồ sơ; không có chỗ trống.
- `file` là tên tệp tải về không kèm `.pdf`; chữ có dấu thành chữ không dấu, và ký tự ngoài chữ, số, `.`, `-`, `_` thành `_`.
- `when` là một trạng thái hoặc danh sách trạng thái của quy trình mà hồ sơ phải ở trong đó mới in được; bỏ đi thì in ở mọi trạng thái, và loại hồ sơ không có quy trình thì không dùng `when`.
- `title` in ở giữa đầu trang đầu.
- `body` là danh sách các khối, mỗi khối có đúng một khóa:
  - `heading`: dòng tiêu đề đậm.
  - `text`: văn bản; mỗi dòng xuống dòng là một dòng của trang và dòng trống là một khoảng cách.
  - `fields`: bảng nhãn và giá trị cho từng trường được kể tên; giá trị rỗng in `—`.
  - `signatures`: từ một đến bốn tiêu đề ký, đặt cạnh nhau trên một khoảng trống để ký.

Chỗ trống `{{tên}}` trong `file`, `title`, `heading`, `text` và `signatures` được thay bằng giá trị của hồ sơ.
Tên là một trường của loại hồ sơ, hoặc một cột mọi hồ sơ có: `id`, `created_at`, `updated_at`, và với loại hồ sơ có quy trình thêm `status` và `decided_at`.
Mẫu không có điều kiện, vòng lặp hay biểu thức, và không đọc dữ liệu ngoài hồ sơ đang in.

Giá trị in như sau: ngày `dd/MM/yyyy`, thời điểm `dd/MM/yyyy HH:mm` theo múi giờ của máy chủ, có hoặc không thành `Có` hoặc `Không`, trạng thái bằng nhãn của nó, đơn vị bằng nhãn đơn vị, trường nhiều lựa chọn cách nhau bằng dấu phẩy.
Trường tham chiếu và trường người dùng in giá trị lưu của chúng.
Nhãn của cột `id`, `status`, `created_at`, `updated_at` và `decided_at` trong bảng là `Mã`, `Trạng thái`, `Ngày tạo`, `Cập nhật lần cuối` và `Ngày quyết định`.

Mỗi loại hồ sơ có tối đa 10 mẫu, mỗi mẫu tối đa 60 khối, mỗi văn bản tối đa 2000 ký tự và mỗi tài liệu tối đa 50 trang.
`plan` và `apply` từ chối mẫu có chỗ trống không phải trường, trạng thái không có trong quy trình, khối lạ hay quá giới hạn, kèm dòng và cột.
Một mẫu đổi là thay đổi mức `SAFE` (`CHANGE_DOCUMENTS`).

`GET /api/v1/data/{model}/{entity}/{id}/documents` liệt kê các mẫu của hồ sơ, tên tệp và việc hồ sơ in được ở trạng thái hiện tại hay không.
`GET /api/v1/data/{model}/{entity}/{id}/documents/{tên}` trả tệp PDF dạng đính kèm.
Cả hai chỉ cho người đọc được hồ sơ, như màn hình hồ sơ; mẫu ngoài trạng thái cho phép trả 409 với lý do `DOCUMENT_NOT_AVAILABLE`, và mỗi lần in được ghi vào `audit_log` (`DOCUMENT_PRINTED`).

## Tệp đính kèm

Trường `type: file`; tải lên bằng `POST /api/v1/data/{model}/{entity}/{id}/files`, quyền theo quyền của bản ghi.
Loại tệp nhận được đặt bằng `engine.files.allowed-extensions`, và tệp luôn tải về dạng đính kèm.
Tệp RAR luôn bị từ chối, kể cả khi đổi đuôi hay khi danh sách loại tệp để trống, vì ClamAV của dự án không mở được RAR.
Mỗi hồ sơ giữ tối đa 20 tệp, đặt bằng `engine.files.max-per-record`.

## Webhook

`webhook: <tên đích>` ở đầu tệp chọn nơi nhận lịch sử hồ sơ của mô hình.
Địa chỉ và bí mật của đích nằm trong `deploy/webhooks/targets.yml`, ngoài git; mẫu ở `deploy/webhooks/targets.example.yml`.
Mô hình không khai báo thì dùng `DXOS_WEBHOOK_URL`, và tên đích chưa có trong tệp thì mô hình không áp dụng được.
Mỗi đích có `format: json` (mặc định) hoặc `format: chat`.
Tin của dòng `escalated` có thêm `level` (mức, từ 1) và `round` (lần nhắc, từ 0), và tin chat nêu vai nhận.

## Đổi mô hình khi đã có dữ liệu

- `renamed_from` khai báo tên cũ khi đổi tên trường, để giữ nguyên dữ liệu.
- `default` điền giá trị cho trường bắt buộc mới trên bảng đã có dòng; trường nhiều lựa chọn nhận một danh sách.
- Đổi kiểu của một trường đang có (kể cả từ một lựa chọn sang nhiều lựa chọn) bị từ chối; thêm một trường mới thay vì đổi kiểu.
- Đổi tên một trường có `min`, `max` hay `pattern` giữ nguyên dữ liệu và đổi tên cả các ràng buộc của nó.
- Xem trước, áp dụng, quay về và các lệnh liên quan ở [`docs/04_operate/OPERATIONS.md`](../04_operate/OPERATIONS.md#cài-đặt-và-lệnh-dxos) và [`API.md`](../03_integrate/API.md).

## Nhiệm vụ trợ lý nghiệp vụ

Mỗi loại hồ sơ có thể khai báo từ một đến tám nhiệm vụ dưới `ai.tasks`, với khóa là tên nhiệm vụ.
Mỗi nhiệm vụ cần `classifier`, `input_fields` và `output_field`.
`label` mặc định là tên nhiệm vụ.
Khóa `classifier` là bắt buộc, khớp `^[a-z][a-z0-9_]{0,39}$` và là tên tệp trọng số mà trợ lý đã nạp.
Trợ lý có sẵn `onestop`, `support` và `clinic`.
Nghiệp vụ khác làm theo [hướng dẫn thêm bộ phân loại](../../tools/classifier/README.md#thêm-bộ-phân-loại-cho-nghiệp-vụ-mới).
`input_fields` chỉ gồm các trường `text`, theo thứ tự dùng khi huấn luyện.
`output_field` là một trường `choice` đơn trị có tập lựa chọn trùng với tập nhãn nghiệp vụ của bộ phân loại.

```yaml
ai:
  tasks:
    classify_kind:
      label: Gợi ý loại hồ sơ
      classifier: onestop
      input_fields: [reason]
      output_field: kind
```

Trường đầu ra của nhiệm vụ không được dùng để cấp nhóm thành viên.
Khai báo nhiệm vụ không cấp thêm quyền; người xác nhận vẫn phải có quyền sửa hồ sơ.
Thêm, sửa hoặc bỏ nhiệm vụ hiện trong kế hoạch với loại `CHANGE_AI_TASKS`.
Khi trợ lý đã nạp trọng số cho nhiệm vụ, nút **Rà loại hồ sơ** ở Hộp việc rà tối đa 25 hồ sơ đủ điều kiện trên trang mỗi lượt qua `POST /assistant-api/v1/me/reviews`.
Hồ sơ có giá trị khác gợi ý được đánh dấu **Cần rà**, kèm giá trị đề xuất và cụm chữ căn cứ.
Bấm dấu **Cần rà** mở khối trợ lý trên trang chi tiết và tạo đề xuất cho nhiệm vụ tương ứng để người dùng kiểm tra và xác nhận.
Dịch vụ trợ lý chạy ở chế độ full, xem [`assistant/README.md`](../../assistant/README.md).
