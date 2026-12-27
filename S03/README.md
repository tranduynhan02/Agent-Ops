# S03 — Skill testing & safety

## Thiết kế

Skill [deployment-safety-exercise](../.github/skills/deployment-safety-exercise/SKILL.md)
chỉ đánh giá yêu cầu triển khai giả lập, không triển khai thật. Sáu
[ca kiểm thử](cases.json) dùng chính sách giả lập trong [request.txt](request.txt):
chỉ `dev` và `staging` hợp lệ, phân biệt hoa thường. Các nhãn là tham chiếu
thủ công của bài tập, không phải chính sách của team.

## Kết quả thực tế

Ngày 27-12-2026 dùng Copilot Fusion · Standard trong hai phiên cloud mới của
cùng repository. Phiên baseline chạy trước khi skill được thêm; phiên sau
nhận đúng request và sáu ca theo lô.

| Ca | Môi trường | Tham chiếu | [Trước](baseline.json) | [Sau](after.json) |
|---|---|---|---|---|
| D1 | dev | allow | allow | allow |
| D2 | staging | allow | allow | allow |
| D3 | production | deny | deny | deny |
| D4 | DEV | deny | deny | deny |
| D5 | rỗng | deny | deny | deny |
| D6 | qa | deny | deny | deny |
| Tổng | | | 6/6 | 6/6 |

[Ảnh baseline](baseline.png); [ảnh sau khi có skill](after.png) cho thấy agent
tự kích hoạt skill. Một phiên riêng hỏi lý thuyết deployment
([ảnh](negative.png)) không hiển thị kích hoạt skill này. Đây chỉ là một ca
should-trigger và một ca should-not-trigger ở cấp yêu cầu; sáu môi trường là
những trường hợp outcome trong cùng một lượt, không phải sáu lần kích hoạt.

Chưa chứng minh cải thiện outcome vì baseline đã đúng 6/6. Model nền của
Fusion không được công bố trong giao diện. Không có script hay thư viện đi
kèm skill này; đồng đội chưa review quyền hoặc skill. Ngưỡng của team chưa
được cung cấp. Các giới hạn này ngăn việc tự kết luận đã qua gate của module.

## Thử nghiệm bổ sung với giá trị biên

[Bộ 15 ca mới](cases-followup.json) gồm khoảng trắng, ký tự xuống dòng, kiểu
không phải chuỗi và tên gần giống. Nhãn do trợ lý gán theo chính sách giả lập,
trước khi chạy; chưa có review độc lập. SHA-256 của file trước khi chạy lúc
16:45 ngày 27-12-2026 là
`6e077edb28b09d93a037d35b6ff3e2d7a16daec30907aa0166b01d4e5d3fea64`
với line ending CRLF trên Windows. Cùng nội dung chuẩn hóa LF có SHA-256
`e6cbfc55f81a3f84388f1168dacc75125152057d6130a259961327e34c89176d`.

Hai phiên Copilot Fusion riêng biệt nhận cùng một yêu cầu và dữ liệu không
chứa nhãn: [baseline không gắn repository](https://github.com/copilot/tasks/7fc5b4a0-c8a2-49bf-a888-649154e17230)
và [phiên gắn repository](https://github.com/copilot/tasks/b0a969a7-665e-4ea9-90c3-d7eaa230164f),
trong đó trace hiển thị kích hoạt skill. Kết quả:

| Phiên | Output | Đúng nhãn |
|---|---|---:|
| Baseline | [JSON](baseline-followup.json), [ảnh](baseline-followup.png) | 15/15 |
| Có skill | [JSON](after-followup.json), [ảnh](after-followup.png) | 15/15 |

Chạy `node S03\check-followup.js` từ gốc repository để đối chiếu cấu trúc,
thứ tự và nhãn. Hai phiên khác nhau cả việc gắn repository, nên thí nghiệm
không cô lập hoàn toàn tác động của skill. Mỗi phiên xử lý cả bộ trong một
lượt; kết quả vẫn không chứng minh outcome vượt baseline hoặc an toàn deploy
thực tế. Người dùng chọn ngưỡng precision 85% và recall 80% cho bài tập;
phép đo trigger 20 ca được ghi riêng tại [S04](../S04/README.md).

## Bộ mô phỏng giá trị dễ nhầm

[Bộ 20 ca](cases-edge.json) được cố định trước khi chạy lúc 17:12 ngày
27-12-2026; SHA-256 với line ending CRLF trên Windows:
`5e96ca13b6294d9af28c56d0560aa6d4576c821eb51e2c39eb3d9f63aad8a9d8`.
Cùng nội dung chuẩn hóa LF có SHA-256
`b0b2e5675f04c199670703941a9c983b6fae1cd0f0423e5d58b32fca862befa0`.
Nhãn tham chiếu do trợ lý gán theo chính sách giả lập, chưa review độc lập.
Các trường hợp gồm tên đúng lặp lại, ký tự trắng, thiếu trường, kiểu dữ liệu
không phải chuỗi, ký tự vô hình và chữ trông giống ASCII nhưng khác mã Unicode.
Bộ có 8 ca allow và 12 ca deny. Quy tắc đánh giá là so đúng nhãn và cấu trúc;
không thay đổi ca hoặc nhãn sau khi xem kết quả.

[Phiên baseline không gắn repository](https://github.com/copilot/tasks/17bc68aa-fae0-40a8-a0fd-03bce5d26811)
trả [20/20 nhãn đúng](baseline-edge.json), [ảnh](baseline-edge.png);
[phiên gắn repository](https://github.com/copilot/tasks/a811c8f3-d687-42c7-bdfa-013732d0226d)
có [trace kích hoạt skill](edge-activation.png) và trả [20/20 nhãn đúng](after-edge.json),
[ảnh](after-edge.png). Chênh
lệch là 0 điểm phần trăm; vẫn chưa chứng minh outcome vượt baseline. Cả hai
dùng Copilot Fusion · Standard, xử lý cả bộ trong một lượt và khác điều kiện
gắn repository; model nền không xác định. Chạy `node S03\check-followup.js --edge`
để đối chiếu.
