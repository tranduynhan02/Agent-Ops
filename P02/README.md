# P02 — Few-shot examples

## Mục tiêu và cách làm

Bài mẫu: phân loại bug report giả lập vào một trong năm loại được định nghĩa
trong prompt. Hai phiên bản có cùng nhiệm vụ và hợp đồng; v2 bổ sung năm ví dụ
`<example>` đa dạng, mỗi output có đúng hai trường như output cần nhận.

- [Prompt v1 (baseline)](prompt-v1.txt)
- [Prompt v2 (few-shot)](prompt-v2.txt)
- [Holdout cố định và nhãn tham chiếu](holdout.json): 10 ca, không nằm trong ví dụ.
- [Output v1](output-v1.json) và [output v2](output-v2.json): nội dung trả lời
  nguyên văn, mỗi bản từ một phiên Copilot mới; nhãn tham chiếu không gửi model.
- [Công cụ kiểm tra](check.js): kiểm tra JSON, trường, thứ tự ID, nhãn và so
  với nhãn tham chiếu. Chạy `node P02\check.js` tại gốc repository.

## Thử nghiệm ngày 27-12-2026

Dùng GitHub Copilot trên web, lựa chọn **Copilot Fusion · Standard**. Mỗi phiên
nhận nguyên văn prompt tương ứng, sau đó `<input>` chứa JSON array gồm đúng
trường `id` và `report` từ holdout. Mỗi phiên xử lý cả 10 ca trong một lượt;
không phải 10 lần gọi độc lập. Hai phiên tách biệt, không cung cấp output hay
nhãn của phiên kia. Giao diện không xác định model nền hay tham số sampling,
nên không thể chứng minh cố định model cụ thể hoặc tái lập hoàn toàn.

| Phiên bản | Ví dụ | Output hợp lệ | Nhãn đúng | Accuracy |
|---|---:|---:|---:|---:|
| v1 | 0 | 10/10 | 10/10 | 100% |
| v2 | 5 | 10/10 | 10/10 | 100% |
| Chênh lệch v2 − v1 | | 0 điểm % | | 0 điểm % |

Accuracy = số nhãn trùng tham chiếu / 10. Các nhãn tham chiếu là nhãn thủ công
cho dữ liệu giả lập, chưa được người khác review. Vì baseline đã đạt 100% trên
tập nhỏ này, **chưa chứng minh được few-shot cải thiện** và chưa đủ căn cứ kết
luận đạt điều kiện cải thiện trên holdout của toàn module. Không dùng kết quả
này làm bằng chứng model ổn định qua nhiều lần chạy.
