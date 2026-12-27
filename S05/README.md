# S05 — Skill runtime: tools, scripts & permissions

Skill riêng: [json-syntax-check](../.github/skills/json-syntax-check/SKILL.md).
Script Node [check.js](../.github/skills/json-syntax-check/scripts/check.js)
kiểm tra cú pháp JSON, không kiểm tra schema; input là đường dẫn người dùng chỉ
định. Nó chỉ in trạng thái, không in nội dung file.

| Quyền / công cụ | Cần? | Lý do / giới hạn |
|---|---|---|
| Đọc SKILL.md, script | Có | Agent đọc hướng dẫn; Node nạp script. |
| Thực thi Node | Có | Chạy script kiểm tra cố định. |
| Đọc file được chỉ định | Có | Phân tích JSON từ file. |
| Ghi, sửa, xoá file | Không | Script không thực hiện các thao tác này. |
| Mạng / secret / môi trường production | Không | Bài kiểm tra cú pháp không cần các quyền này. |

Bảng mô tả quyền **cần thiết**, không phải cơ chế hạn chế quyền của host.
Agent và Node vẫn có quyền do môi trường thực cấp; script không phải sandbox.
Không có thao tác phá huỷ hay thay đổi file trong workflow này, nên tiêu chí
script cố định cho thao tác phá huỷ không áp dụng, không giả vờ đã thử.

Từ gốc repository, chạy `node --test S05\check.test.js`; các fixture là dữ liệu
giả lập. Trợ lý Copilot SDK đã tự rà soát mã và bảng quyền ngày 27-12-2026;
đây không phải peer review và script, quyền chưa được đồng đội review.

## Phạm vi quyền và mức tự do của các script đi kèm skill

Trong repository hiện có hai script thuộc thư mục `.github/skills/*/scripts`:

| Skill / script | Đầu vào agent được chọn | Hành vi script | Quyền cần thiết | Mức tự do và giới hạn |
|---|---|---|---|---|
| `json-syntax-check/scripts/check.js` | Một đường dẫn file JSON cục bộ do người dùng cung cấp. | Đọc file, parse JSON, in trạng thái và trả exit code. | Đọc script và file đích, thực thi Node; không cần ghi file hay mạng. | Trung bình: script cố định có tham số đường dẫn; có thể đọc bất kỳ file nào mà host cho phép, không bị giới hạn vào repository bởi script. |
| `test-case-design/scripts/validate.js` | Một đường dẫn file JSON cục bộ chứa bản nháp test case. | Đọc và parse file, kiểm tra các trường bắt buộc và ID trùng, in lỗi hoặc kết quả. | Đọc script và file đích, thực thi Node; không cần ghi file hay mạng. | Trung bình: script cố định có tham số đường dẫn; có thể đọc bất kỳ file nào mà host cho phép. Skill giới hạn tối đa hai vòng sửa và kiểm tra lại. |

Đây là mô tả về mã và quyền cần cho hai script, không phải chính sách sandbox:
quyền thực tế do host quyết định. Lệnh cố định và số lần sửa là chỉ dẫn cho
agent, không phải cơ chế hạn chế quyền ở cấp hệ điều hành. Các script kiểm thử
trong thư mục bài tập không phải script được đóng gói cùng skill. Cần review
riêng mọi script mới nếu chúng được bổ sung vào skill về sau.
