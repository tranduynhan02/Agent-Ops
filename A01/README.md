# A01 — Agent loop cho CI giả lập

## Mục tiêu và phạm vi

Agent dùng Copilot SDK để quan sát log và cấu hình CI giả lập, chọn tool đọc, nhận kết quả và đề xuất cách xử lý. Nó không kết nối CI/GitHub, không chạy shell và không sửa hệ thống thật. So với workflow cố định, agent có thể chọn đọc bằng chứng và diễn đạt chẩn đoán khi log khác nhau; ví dụ hiện tại chỉ có một fixture nên chưa chứng minh ưu thế định lượng.

Mức tự chủ thực hành: **L1 — assist**: agent đọc và đề xuất; con người quyết định hành động thật. Loop model/tool do Copilot SDK điều phối; `run.mjs` cấu hình tool, quyền, kiểm tra giới hạn và quan sát events, không giả vờ tự triển khai inference loop.

## Chạy và kiểm thử

Yêu cầu Node.js tương thích và Copilot SDK runtime đã được xác thực. Không đưa token vào mã, log hoặc repository.

```powershell
cd A01
npm.cmd ci
npm.cmd test
node run.mjs
node run.mjs --prove-limit
```

Chỉ hai tool tùy chỉnh được đưa vào allowlist: `read_ci_evidence` đọc fixture, `escalate_to_human` kết thúc bằng yêu cầu người xử lý. `enableConfigDiscovery` tắt, working directory là thư mục tạm, và tool khác bị loại khỏi allowlist. Mọi hành động thực ngoài fixture đều không được triển khai.

## Kết quả thật

- [Normal run](./normal-run.json): Copilot `gpt-6.1-terra` gọi tool đọc và đưa chẩn đoán Node 18 không thỏa `>=20`; dừng `natural_finish`, 657 token đã báo cáo.
- [Step-limit run](./step-limit-run.json): cố ý đặt 1 model turn, SDK gọi tool rồi dừng `max_tool_turns`; đây là thử ngưỡng thấp hơn giới hạn tối đa 15 đã thỏa thuận. Một model turn không đồng nhất với một tool call.
- [Unit tests](./test/limits.test.mjs): xác minh cấu hình không vượt giới hạn đã thỏa thuận, cộng usage và phát hiện ba tool call giống nhau liên tiếp. Đây là test logic, không phải bằng chứng mọi stop reason đã xảy ra với model thật.

Giới hạn tối đa theo thỏa thuận: 15 model turn, 60 giây/lượt chạy, 8.000 input + output token. SDK áp giới hạn turn; timer gọi `abort()` sau 60 giây kể từ khi bắt đầu gửi yêu cầu. Usage được nhận **sau mỗi model call**, rồi dừng khi chạm ngưỡng hoặc khi không có số đo: một call có thể vượt 8.000 trước khi usage được báo về. Do đó **chưa có hard token cap**; thời gian cũng chưa được kiểm thử trên model thật ở trường hợp timeout. Các nhánh `no_progress`, `human_escalation`, `runtime_error` và thiếu usage chưa có trace model thật tương ứng.

## Đối chiếu

- A01 và DoD 1: có code, log dừng tại step cap và xử lý nhiều stop reason; chưa chứng minh hard token cap và toàn bộ stop reason end-to-end.
- DoD 8: khai báo L1 và lý do chọn agent; chưa có phép so sánh định lượng với workflow.
- DoD 9: có natural finish và step cap thật; token là ngưỡng mềm, timeout/no-progress/escalation chưa có trace thật.

Không coi các mục còn thiếu là mentor đã xác nhận hay bài hoàn thành đầy đủ.
