# Tương thích giữa các bản

Tài liệu này nói bên dùng DX-OS được trông cậy vào điều gì khi lên bản mới.

- Phạm vi: ứng dụng gọi API, bên nhận webhook, tệp mô hình, cơ sở dữ liệu và số đo vận hành.
- Mỗi thay đổi người dùng thấy được ghi ở [Changelog](../../CHANGELOG.md), theo từng bản.

## Đánh số bản

Bản đánh số `X.Y.Z` và gắn tag `vX.Y.Z` trên nhánh `main`.

| Bản | Cho phép | Ghi chú |
|---|---|---|
| Bản vá (`Z`) | Sửa lỗi | Không đổi cách dùng |
| Bản nhỏ (`Y`) | Thêm tính năng, đường dẫn, trường | Cái đang chạy được vẫn chạy |
| Bản chính (`X`) | Bỏ hoặc đổi nghĩa một thứ đã có | Luôn có mục nói rõ cách chuyển ở `CHANGELOG.md` |

## API

Mọi đường dẫn nằm dưới `/api/v1`; phản hồi có dạng chung gồm `success`, `data`, `message` và `errorCode`.

| Ở bản nhỏ trong cùng `v1` (không làm hỏng bên gọi) | Chỉ ở bản chính tiếp theo |
|---|---|
| Thêm đường dẫn | Bỏ đường dẫn |
| Thêm trường vào phản hồi, thêm giá trị vào các trường chọn | Bỏ hoặc đổi tên một trường; đổi kiểu hay đổi nghĩa của một trường |
| Thêm tham số tùy chọn | |
| Thêm mã `errorCode` mới cho một lỗi mới | Đổi `errorCode` của một lỗi đã có |

> [!TIP]
> Bên gọi nên bỏ qua trường mà mình không biết.

Đặc tả đầy đủ ở OpenAPI (`/v3/api-docs`) của backend đang chạy, hoặc bản chụp ở [Tài liệu API](../03_integrate/API.md).

## Số đo vận hành

Tên, kiểu và nhãn của các số đo `dxos_*` ở `/actuator/prometheus` (bảng ở [Giám sát và log](./MONITORING.md)) được giữ trong cùng bản chính.

| Ở bản nhỏ | Chỉ ở bản chính tiếp theo |
|---|---|
| Thêm số đo | Bỏ hoặc đổi tên một số đo |
| Thêm giá trị cho một nhãn | Đổi kiểu hoặc đổi nghĩa của số đo; thêm nhãn mới cho một số đo đã có |

> [!NOTE]
> Các số đo chuẩn của JVM, cơ sở dữ liệu và HTTP do thư viện sinh ra và theo bản của thư viện, nên bảng của DX-OS không nói tới chúng.

## Tệp mô hình

Tệp mô hình ghi `format` là số của định dạng; hiện là `1`.

- Thêm một khóa tùy chọn vào định dạng không đổi `format`.
- Đổi định dạng theo cách làm tệp cũ không còn hợp lệ thì tăng `format`, và ghi cách chuyển ở `CHANGELOG.md`.
- Trong cùng bản chính, một tệp hợp lệ ở bản trước vẫn hợp lệ.
- Lõi tự nâng tệp format cũ trong bộ nhớ khi đọc; `dxos model upgrade` xem trước và ghi tệp đã nâng.
- `dxos lint` đọc tệp bằng cùng bộ đọc nên nhận cùng các format như lõi, và từ chối format mới hơn bản lõi.

### Khi một luật kiểm được siết thêm

- Tệp mới vi phạm bị từ chối ngay.
- Phải nói luật đó xử lý ra sao với phiên bản đã lưu, và không để mô hình đang chạy biến mất âm thầm.

| Phiên bản đã lưu vi phạm luật | Kết quả |
|---|---|
| Bỏ phần vi phạm mà vẫn an toàn | Mô hình vẫn chạy với phần đó bị bỏ và có cảnh báo (hiện chỉ có `auto_close` gọi hành động cần ghi chú) |
| Không bỏ được | Mô hình bị loại khỏi hoạt động, được liệt kê kèm lý do và đo ở `dxos_models_left_out` |

Đổi một mô hình đang chạy đi qua kế hoạch: lõi nói trước thay đổi nào chuyển được dữ liệu, thay đổi nào bị từ chối và vì sao.
Xem [Viết tệp mô hình](../02_build/MODEL.md).

## Webhook và sự kiện

Mỗi thông điệp có `schemaVersion`, hiện là `1`.

- Thêm trường vào thông điệp không đổi `schemaVersion`.
- Bỏ hoặc đổi nghĩa một trường thì tăng `schemaVersion` ở bản chính tiếp theo.
- Bên nhận nên bỏ qua trường lạ và đọc `schemaVersion` trước khi hiểu nội dung.

Chữ ký `X-Dxos-Signature` và quy ước khử trùng theo `eventId` giữ nguyên trong cùng bản chính; chi tiết ở [Nhận webhook](../03_integrate/WEBHOOK.md) và [DX-OS báo ra hệ thống ngoài](../03_integrate/INTEGRATIONS.md).

## Cơ sở dữ liệu

Các bước migration chỉ đi tới và đã phát hành thì không sửa nội dung, vì Flyway kiểm checksum của từng tệp.
Nâng bản là chạy thêm các migration mới; không có đường quay lại bản trước ngoài khôi phục từ bản sao lưu.

## Khi một phần sắp bị bỏ

Một phần dự định bỏ được ghi ở mục "Sắp bỏ" trong `CHANGELOG.md` của ít nhất một bản nhỏ trước khi bản chính bỏ nó, kèm cái thay thế.
Việc bỏ không xảy ra ở bản vá.
