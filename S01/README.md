# S01 — Agent Skill anatomy

Skill mẫu: [code-review-exercise](../.github/skills/code-review-exercise/SKILL.md).
Tên thư mục trùng `name`, metadata mô tả công việc, thời điểm dùng và trường
hợp không dùng. Body có các bước review và [tài liệu tham khảo](../.github/skills/code-review-exercise/references/criteria.md).

[fixture.js](fixture.js) là dữ liệu giả lập để thử review, không phải code
sản phẩm. Ngày 27-12-2026, yêu cầu Copilot Fusion · Standard trong phiên cloud
của repository review fixture mà không chỉ định tên skill. Agent đã tự kích
hoạt `code-review-exercise`, đọc fixture và tài liệu tham khảo, rồi chỉ ra lỗi
giới hạn chỉ số tại dòng 3. [Ảnh trace kích hoạt và kết quả](activation.png).

Đây là một lần kích hoạt quan sát được, không phải đánh giá precision/recall
hay bằng chứng về hành vi của các model hoặc lần chạy khác.

## Kích thước và giới hạn trace tải theo tầng

`code-review-exercise/SKILL.md` có 16 dòng, đo bằng PowerShell:

```powershell
(Get-Content .github\skills\code-review-exercise\SKILL.md).Count
```

Con số này thấp hơn khuyến nghị dưới 500 dòng trong
[Agent Skills specification](https://agentskills.io/specification). Ảnh trace
cho thấy thao tác kích hoạt skill và sau đó đọc `references/criteria.md`.
Ảnh không hiển thị riêng bước nạp metadata ban đầu hoặc nội dung body trong
quá trình kích hoạt, nên chưa phải trace quan sát đầy đủ cả ba tầng.
