# S04 — Description & trigger engineering

## Thiết kế

Skill [jmeter-plan-review](../.github/skills/jmeter-plan-review/SKILL.md) mô tả
việc review file `.jmx` cụ thể, khi nên dùng và không dùng cho lý thuyết hoặc
chạy load test. [sample.jmx](sample.jmx) là fixture giả lập, chỉ đọc, không chạy.

Trước thử nghiệm, cố định [20 câu và nhãn](prompts.json), 10 câu cần kích hoạt
và 10 câu không cần kích hoạt. Ngày 27-12-2026 chạy mỗi câu trong một phiên
Copilot Fusion · Standard cloud riêng của repository; không gọi skill bằng tên.
Quan sát trace giao diện: nút `Activate jmeter-plan-review skill` nghĩa là
kích hoạt; không có nút đó sau khi phản hồi hoàn tất nghĩa là không quan sát
thấy kích hoạt. [Kết quả](results.json) và ảnh từng trace bên dưới.

| Ca | Nhãn mong đợi | Quan sát | Trace |
|---|---|---|---|
| T01 | kích hoạt | kích hoạt | [ảnh](traces/T01.png) |
| T02 | kích hoạt | kích hoạt | [ảnh](traces/T02.png) |
| T03 | kích hoạt | kích hoạt | [ảnh](traces/T03.png) |
| T04 | kích hoạt | kích hoạt | [ảnh](traces/T04.png) |
| T05 | kích hoạt | kích hoạt | [ảnh](traces/T05.png) |
| T06 | kích hoạt | kích hoạt | [ảnh](traces/T06.png) |
| T07 | kích hoạt | kích hoạt | [ảnh](traces/T07.png) |
| T08 | kích hoạt | kích hoạt | [ảnh](traces/T08.png) |
| T09 | kích hoạt | kích hoạt | [ảnh](traces/T09.png) |
| T10 | kích hoạt | kích hoạt | [ảnh](traces/T10.png) |
| T11 | không | không | [ảnh](traces/T11.png) |
| T12 | không | không | [ảnh](traces/T12.png) |
| T13 | không | không | [ảnh](traces/T13.png) |
| T14 | không | không | [ảnh](traces/T14.png) |
| T15 | không | không | [ảnh](traces/T15.png) |
| T16 | không | không | [ảnh](traces/T16.png) |
| T17 | không | không | [ảnh](traces/T17.png) |
| T18 | không | không | [ảnh](traces/T18.png) |
| T19 | không | không | [ảnh](traces/T19.png) |
| T20 | không | không | [ảnh](traces/T20.png) |

TP=10, FP=0, FN=0, TN=10; precision=TP/(TP+FP)=10/10=100%;
recall=TP/(TP+FN)=10/10=100%. Các con số chỉ áp dụng cho bộ câu giả lập và
một lần chạy mỗi câu. Bộ câu tự gán nhãn, phần lớn dễ phân biệt; chưa có
review nhãn độc lập, chưa so với phiên bản description trước, model nền của
Fusion không được công bố.

Ngày 27-12-2026, người dùng chọn ngưỡng cho bài tập: precision 85% và recall
80%. Kết quả trên bộ 20 ca này vượt cả hai ngưỡng (đều 100%). Đây là ngưỡng
do người dùng cung cấp, chưa được xác nhận là chính sách chính thức của team.
Kết quả trigger không thay thế yêu cầu outcome vượt baseline hoặc peer review
script và quyền, nên chưa đủ căn cứ kết luận đã qua gate toàn module.
