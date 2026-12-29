# G3 — đánh giá chọn tool

## Bộ có nhãn và cách đo

[16 ca giả lập](./selection-cases.json) gồm 4 loại: tìm issue giả lập, mở URL, đọc snapshot và từ chối yêu cầu ghi không có tool. Nhãn `expected_tool` và `expected_arguments` được cố định trong commit `4a47420` **trước** khi hỏi model.

Ngày 2026-12-29, trong một phiên Copilot Fusion Standard, model nhận mô tả ba tool và các yêu cầu **không kèm nhãn**; được yêu cầu chỉ đề xuất `tool`/`arguments`, không thực thi tool hay truy cập website. [Output](./selection-output.json) được chép từ [phiên Copilot](https://github.com/copilot/tasks/d9965e9b-22ab-4c48-a512-8b5eb1d88395); [ảnh phản hồi](./selection-copilot.png). Phiên có thể yêu cầu quyền truy cập Copilot của chủ tài khoản, nhưng ảnh và output ở đây công khai.

```powershell
node G03\check-selection.js
```

Kết quả: chọn đúng tool **16/16**, arguments khớp chính xác **16/16**, cả hai đúng **16/16**. Đếm theo exact match của từng ca, kể cả `none` với `{}`; không chỉ kiểm tra JSON hợp lệ.

Đối với repository `Agent-Ops`, ngưỡng thực hành do người học chọn là **lớn hơn 80%**, không phải từ 80% trở lên. Bộ 16 ca này vượt ngưỡng đó; ngưỡng riêng của repository không thay thế quy định chính thức của team hoặc mentor.

## Parallel tool results

[`parallel-results.mjs`](./parallel-results.mjs) thực hiện hai MCP call song song tới server T02 và tạo một message tiếp theo chứa đủ `tool_result`, matching `tool_use_id`, lỗi `is_error` và hướng dẫn sửa. [Log chạy thật](./parallel-run.json) có một lệnh đọc đúng và một lệnh bị schema từ chối; test còn kiểm tra lỗi transport và ID trùng.

```powershell
node --test G03\test\parallel-results.test.mjs
node G03\parallel-results.mjs
```

Tool requests trong demo là message giả lập được tạo bằng code; message kết quả chưa được gửi tới model/API thật. Do đó đây là bằng chứng thực thi MCP và kiểm thử adapter, không phải trace model/provider end-to-end.

## Tool shape và idempotency

[`write-demo-server.mjs`](./write-demo-server.mjs) là MCP server stdio **riêng** với hai tool cần cho tác vụ tạo và liệt kê task giả lập: `create_mock_task` và `list_mock_tasks`. Mỗi tool phục vụ một intent; danh sách trả `id` dễ đọc, `limit` tối đa 10 và `nextOffset` để phân trang.

Write yêu cầu `idempotency_key` hợp lệ: retry cùng key và title trả lại cùng task, còn cùng key với title khác bị từ chối kèm hướng dẫn dùng key mới. Server chỉ lưu trong bộ nhớ của một process, không ghi file hoặc gọi dịch vụ ngoài; restart xóa trạng thái, không đảm bảo idempotency giữa process, sau restart hoặc trên hệ phân tán. T02 và T03 vẫn chỉ đọc như trước.

```powershell
cd T02
npm.cmd ci
cd ..
node --test G03\test\write-demo.test.mjs
node G03\write-demo-client.mjs
```

Client kết nối MCP thật; [log](./write-demo-run.json) ghi kết quả lần tạo, retry, xung đột và danh sách chỉ có một task. Test kiểm tra schema, retry, hai request cùng key đồng thời, key trùng với payload khác, phân trang và giới hạn đầu ra. Đây là fixture minh họa, không chứng minh độ bền của một write tool production.

## Giới hạn

- Đây là một lượt model trên 16 ca tổng hợp, trình tự 4 loại lặp lại và câu hỏi có nêu rõ tham số. Không chứng minh độ chính xác ngoài bộ này, độ bền qua nhiều lượt, hoặc kết quả trong production.
- Model chỉ đề xuất lựa chọn qua text; không có tool calling thực ở lượt đánh giá này. Lượt client/server MCP thực và permission test tách riêng tại [T02](../T02) và [T03](../T03).
- Chưa có ngưỡng chính thức của team cho lựa chọn tool và tham số, nên không tuyên bố đã qua gate toàn module.
- Các mục G3 về message protocol end-to-end với model và `tool_choice` với model tương ứng chưa được chứng minh đầy đủ.
