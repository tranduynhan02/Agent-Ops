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
giả lập. Script và quyền chưa được đồng đội review.
