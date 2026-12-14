# Dành cho giám khảo

Trang này là cửa vào ngắn nhất để kiểm DX-OS: ba cách tự kiểm, nơi đối chiếu từng yêu cầu của đề, và các kiểm tra tự động đang chạy.
Chi tiết của từng việc nằm ở các tài liệu được link; trang này không chép lại.

## Ba cách tự kiểm

1. **Bản chạy sẵn.**
   Mở <https://khuongdev.io.vn/> với mô hình Một cửa sinh viên và hồ sơ mẫu ở nhiều trạng thái, rồi làm theo [kịch bản trình diễn 15 phút](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/06_contest/DEMO.md).
   Mật khẩu chung ở [`docs/06_contest/DEMO.md`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/06_contest/DEMO.md#phương-án-dự-phòng-bản-công-khai).

   | Muốn xem | Đăng nhập |
   |---|---|
   | Sinh viên nộp hồ sơ | `judge_student` |
   | Cán bộ xử lý hồ sơ của một phòng | `judge_officer` hoặc `judge_officer2` |
   | Người giám sát đọc mọi hồ sơ, thống kê | `judge_supervisor` |

2. **Tự cài.**
   Hai lệnh `curl ... | bash` và `dxos start` ở [Bắt đầu nhanh](https://github.com/HaUI-ImplSolution/DX-OS#bắt-đầu-nhanh); `dxos demo` tạo cùng bốn tài khoản và 40 hồ sơ mẫu.
3. **Chạy lại bài kiểm.**
   Cách chạy từng loại kiểm và bước CI tương ứng ở [`docs/06_contest/TESTING.md`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/06_contest/TESTING.md); tám tiêu chí của buổi trình diễn chạy bằng `python3 e2e/api/check_demo.py` trên một stack đã dựng.

## Đối chiếu với đề thi

| Đề nêu | Bằng chứng | Xem ở |
|---|---|---|
| Bốn dịch vụ bắt buộc của Tầng 1 | Bài kiểm, lệnh chạy lại và giới hạn của từng dịch vụ | [Ma trận bằng chứng, mục 1](./evidence-matrix.md#1-bốn-dịch-vụ-bắt-buộc-của-đề) |
| Năng lực của lõi | Mức hoàn thiện của từng tính năng | [Ma trận bằng chứng, mục 2](./evidence-matrix.md#2-năng-lực-của-lõi) |
| Bốn nguyên lý kỹ thuật, bảy cụm Tầng 1 | Đối chiếu từng mục, kèm mức đạt | [`DANH_GIA.md`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/dynamic-core/DANH_GIA.md) |
| Ứng dụng Tầng 2 trong H-P-D-I | Bảng bốn không gian bên dưới | [Bốn không gian H-P-D-I](#bốn-không-gian-h-p-d-i) |
| Thang chấm kho mã nguồn | Từng tiêu chí, điều kiện kiểm và điểm | [Rà soát PoF](./pof-audit.md) |
| Giấy phép, phụ thuộc, nguồn gốc | Danh mục thành phần và SBOM | [Phụ thuộc](./dependencies.md), [`DEPENDENCIES.txt`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/DEPENDENCIES.txt), [`sbom/`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/sbom/README.md) |
| Câu hỏi của hội đồng | Bộ trả lời theo ba hướng | [Bộ trả lời câu hỏi hội đồng](./council-qa.md) |
| Phần chưa làm và giới hạn | Việc tồn đọng và lý do | [Ma trận bằng chứng, mục 4](./evidence-matrix.md#4-chưa-làm), [`BACKLOG.md`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/dynamic-core/BACKLOG.md) |

Mức của từng dòng trong ma trận do đội tự xếp theo [điều kiện ghi ở đầu ma trận](./evidence-matrix.md#các-mức); kết quả từng lượt CI xem ở tab Actions của repository.

## Bốn không gian H-P-D-I

Đề OLP 2026 nêu bốn không gian cần chạm tới; Một cửa sinh viên và các nghiệp vụ khác là tệp mô hình, tức ứng dụng của Tầng 3.

| Không gian | DX-OS làm gì |
|---|---|
| H, môi trường số chung | Một lần đăng nhập; vai và đơn vị khai trong mô hình; mỗi người chỉ thấy phần việc của mình |
| P, rào chắn và luồng tự động | Trạng thái chỉ đổi qua quy trình; hạn xử lý, quá hạn và leo thang; việc sau khi duyệt chạy qua hàng đợi và được thử lại |
| D, một nguồn sự thật | Dữ liệu, lịch sử và hàng đợi cùng một cơ sở dữ liệu; lịch sử chống sửa; thay đổi báo ra ngoài bằng webhook có chữ ký |
| I, trí tuệ nhân tạo | Trợ lý nghiệp vụ dùng bộ phân loại hồ sơ tiếng Việt tự huấn luyện, chạy trên CPU; AI soạn mô hình chỉ lưu được bản nháp; người dùng xác nhận trước khi lưu hay áp dụng |

Phạm vi AI hiện có ở mục [Giới hạn đã biết](https://github.com/HaUI-ImplSolution/DX-OS#giới-hạn-đã-biết) của README.
Cách chạy từng nguyên lý của đề ở [`docs/06_contest/DEMO.md`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/06_contest/DEMO.md#slide-11-dự-phòng-bốn-nguyên-lý-của-đề-phép-thử-lan-can).

## Kiểm tra tự động trên mỗi pull request

| Workflow | Kiểm gì |
|---|---|
| [Backend](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-backend.yml) | Định dạng, biên dịch và test của lõi, kèm độ phủ |
| [Frontend](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-frontend.yml) | Kiểu, phân tích tĩnh và test của ứng dụng web |
| [Assistant](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-assistant.yml), [Authoring](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-authoring.yml) | Trợ lý nghiệp vụ và dịch vụ soạn mô hình, kèm dựng image |
| [Platform](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-platform.yml) | API trên stack thật, trình duyệt, cài từ gói phát hành, sao lưu và khôi phục, route của cổng |
| [Compliance](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-compliance.yml) | Giấy phép, `reuse lint`, SBOM khớp tệp khóa, tệp bắt buộc, từ vựng của lõi |
| [Dependencies](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-dependencies.yml) | Quét phụ thuộc và SBOM của backend |
| [Docs](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-docs.yml) | Dựng trang tài liệu, kiểm trích dẫn giữa các tài liệu |
| [Scorecard](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/scorecard.yml) | OpenSSF Scorecard, kết quả gửi vào tab Security và lên API của OpenSSF cho badge |
