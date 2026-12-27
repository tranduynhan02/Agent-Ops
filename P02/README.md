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

## Thử nghiệm bổ sung trên holdout mới

Bộ [15 ca giả lập](holdout-followup.json) được soạn và gán nhãn trước khi chạy,
không nằm trong các ví dụ few-shot. Tại 16:43 ngày 27-12-2026, trước khi gửi
prompt, SHA-256 của file là
`094612230c05df53c1b6dc45863b27da41f74e3114856e186bbc8abe0ee07cbe`
với line ending CRLF trên Windows. Cùng nội dung chuẩn hóa LF có SHA-256
`20d0c17fd73937405bb0e9fba8a187935acc3616ea22011334390e1435c4b8bf`.
Hai phiên cloud GitHub Copilot Fusion · Standard riêng biệt nhận lần lượt
prompt v1 và v2 cùng input chỉ gồm ID và report; không gửi nhãn tham chiếu.
Mỗi phiên xử lý 15 ca trong một lượt; model nền và tham số không hiển thị.

- [Phiên baseline](https://github.com/copilot/tasks/b60f6880-5a24-4599-8205-dcecf05d75f1);
  [output](output-followup-v1.json), [ảnh output](output-followup-v1.png).
- [Phiên few-shot](https://github.com/copilot/tasks/88d2f18b-496d-430c-80aa-46ed81b737bf);
  [output](output-followup-v2.json), [ảnh output](output-followup-v2.png).
- Chạy `node P02\check.js --followup` từ gốc repository để so output.

Các nhãn vẫn do trợ lý gán, chưa được review độc lập; bộ ca nhỏ và phần lớn
đơn giản. Hai phiên đều khớp 15/15 nhãn tham chiếu, chênh lệch 0 điểm phần
trăm. Do đó thử nghiệm bổ sung này **vẫn không chứng minh cải thiện** so với
baseline và không thay đổi kết luận của bộ holdout đầu tiên.

## Bài mô phỏng ưu tiên triệu chứng

Bộ [20 ca](priority-holdout.json) dùng báo cáo có nhiều triệu chứng hoặc thông
tin bình thường dễ gây nhiễu. Các nhãn tham chiếu do trợ lý gán theo thứ tự
ưu tiên trong prompt và tự kiểm tra trước thử nghiệm; chưa có review độc lập.
[Baseline](priority-prompt-v1.txt) và [few-shot](priority-prompt-v2.txt) có
cùng phần chỉ dẫn; bản sau thêm bảy ví dụ khác với bộ ca đánh giá.

Trước khi chạy lúc 17:10 ngày 27-12-2026, SHA-256 của bộ ca là
`0963e78dba1f0b48a9763816eaef88a688451b8fd399033b860089e0e3c362fe`
với line ending CRLF trên Windows. Cùng nội dung chuẩn hóa LF có SHA-256
`114b48d103f36111a0018d4a30aee6c2b9977ea2432ab73149b1d8fe2cd3b91e`.
Đánh giá theo tỷ lệ nhãn trùng tham chiếu trên cùng 20 ca; không sửa bộ ca
hay nhãn theo kết quả. Dữ liệu gửi model chỉ gồm `id` và `report`.

Hai phiên Copilot Fusion · Standard độc lập nhận nguyên phần prompt tương ứng
và cùng bộ input. [Phiên baseline](https://github.com/copilot/tasks/9da9b43d-5768-4875-a85c-d7cdd1f52d6e)
trả [20/20 nhãn đúng](output-priority-v1.json), [ảnh](output-priority-v1.png);
[phiên few-shot](https://github.com/copilot/tasks/4f8b840c-4ff5-44ce-903d-7a1da40c7a88)
cũng trả [20/20 nhãn đúng](output-priority-v2.json), [ảnh](output-priority-v2.png).
Chênh lệch là 0 điểm
phần trăm; kết quả không chứng minh few-shot cải thiện. Mỗi phiên xử lý cả
bộ trong một lượt và model nền không xác định. Chạy `node P02\check.js --priority`
để đối chiếu; kết quả không chứng minh tính ổn định qua nhiều lần chạy.
